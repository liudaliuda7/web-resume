'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useNetworkStore } from '@/store/useNetworkStore';
import { useSyncStore } from '@/store/useSyncStore';
import { useResumeStore } from '@/store/useResumeStore';
import * as oplogPersistence from '@/lib/persistence/oplogPersistence';
import * as resumePersistence from '@/lib/persistence/resumePersistence';
import * as syncStatePersistence from '@/lib/persistence/syncStatePersistence';
import { triggerSync } from '@/lib/sync/syncManager';
import { lamportClock } from '@/lib/lamportClock';
import {
  initDatabase,
  getStorageType,
} from '@/lib/sqlite/index';

interface LogEntry {
  time: string;
  type: 'info' | 'action' | 'success' | 'error' | 'warn';
  message: string;
}

/**
 * 离线同步测试页面
 *
 * 使用方法：
 * 1. 打开 http://localhost:3000/test/offline-sync
 * 2. 确保已登录并加载了一份简历
 * 3. 点击「模拟离线」
 * 4. 执行若干编辑操作（修改姓名、添加区块等）
 * 5. 观察本地操作日志和SQLite状态
 * 6. 点击「模拟恢复网络」
 * 7. 观察增量同步结果
 */
export default function OfflineSyncTestPage() {
  const [dbStatus, setDbStatus] = useState<'init' | 'ready' | 'error'>('init');
  const [storageType, setStorageType] = useState<string>('-');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [localOps, setLocalOps] = useState<any[]>([]);
  const [localResume, setLocalResume] = useState<any>(null);
  const [syncCursor, setSyncCursor] = useState<any>(null);
  const [isSimulatingOffline, setIsSimulatingOffline] = useState(false);
  const logsRef = useRef<HTMLDivElement>(null);

  const isOnline = useNetworkStore((s) => s.isOnline);
  const syncStatus = useResumeStore((s) => s.currentResumeId)
    ? useSyncStore((s) => s.getSync(String(useResumeStore.getState().currentResumeId)))
    : null;
  const resumeId = useResumeStore((s) => s.currentResumeId);

  const addLog = useCallback((type: LogEntry['type'], message: string) => {
    const entry: LogEntry = {
      time: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
      type,
      message,
    };
    setLogs((prev) => [...prev.slice(-49), entry]);
    console.log(`[Test-${type.toUpperCase()}] ${message}`);
  }, []);

  // 初始化数据库
  useEffect(() => {
    (async () => {
      try {
        await initDatabase();
        setStorageType(getStorageType());
        setDbStatus('ready');
        addLog('success', `SQLite 初始化成功 (${getStorageType()} 模式)`);
      } catch (e: any) {
        setDbStatus('error');
        addLog('error', `SQLite 初始化失败: ${e.message}`);
      }
    })();
  }, [addLog]);

  // 刷新本地状态
  const refreshLocalState = useCallback(() => {
    if (!resumeId) return;
    const id = String(resumeId);

    try {
      const ops = oplogPersistence.getUnsynced(id);
      setLocalOps(ops);

      const resume = resumePersistence.loadResume(id);
      setLocalResume(resume);

      const cursor = syncStatePersistence.getCursor(id);
      setSyncCursor(cursor);

      const pendingCount = oplogPersistence.getPendingCount(id);
      addLog('info', `本地状态刷新: ${pendingCount}条待同步操作, Lamport=${cursor?.lastSyncedLamport ?? 0}`);
    } catch (e: any) {
      addLog('error', `读取本地状态失败: ${e.message}`);
    }
  }, [resumeId, addLog]);

  // 模拟离线
  const simulateOffline = useCallback(() => {
    setIsSimulatingOffline(true);
    useNetworkStore.getState().setOnline(false);
    addLog('action', '=== 模拟离线：网络状态设为 OFFLINE ===');
    addLog('info', `当前在线状态: ${useNetworkStore.getState().isOnline}`);
  }, [addLog]);

  // 模拟恢复网络
  const simulateOnline = useCallback(async () => {
    setIsSimulatingOffline(false);
    useNetworkStore.getState().setOnline(true);
    addLog('action', '=== 模拟恢复网络：网络状态设为 ONLINE ===');

    // 等待一小段时间让 syncManager 的 subscribe 触发
    await new Promise((r) => setTimeout(r, 500));

    // 手动触发同步（模拟 Background Sync 或网络恢复自动触发）
    addLog('action', '手动触发 triggerSync()...');
    try {
      await triggerSync();

      // 等待同步完成后再刷新状态
      await new Promise((r) => setTimeout(r, 1000));
      refreshLocalState();

      const newStatus = useSyncStore.getState().getSync(String(resumeId));
      if (newStatus?.status === 'idle') {
        addLog('success', `同步完成！待同步数=${newStatus.pendingCount}`);
      } else if (newStatus?.status === 'error') {
        addLog('error', `同步失败: ${newStatus.errorMessage}`);
      } else {
        addLog('warn', `同步状态: ${newStatus?.status}, 待同步=${newStatus?.pendingCount}`);
      }
    } catch (e: any) {
      addLog('error', `triggerSync 异常: ${e.message}`);
      refreshLocalState();
    }
  }, [addLog, refreshLocalState, resumeId]);

  // 模拟编辑操作（离线时执行）
  const simulateEditName = useCallback(() => {
    if (!resumeId) {
      addLog('error', '请先加载一份简历');
      return;
    }

    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 1000);
    const newName = `离线测试用户_${randomSuffix}`;

    try {
      // 直接通过 store 修改，会触发 persistenceSubscriber 写入 SQLite
      useResumeStore.getState().updateBlockData('header', (data) => {
        data.fullName = newName;
      });

      addLog('action', `修改姓名 → "${newName}" (时间戳=${timestamp})`);
      addLog('info', `Lamport clock: ${lamportClock.current()}, ClientID: ${lamportClock.clientId.slice(0, 8)}...`);

      // 延迟刷新本地状态以看到写入结果
      setTimeout(refreshLocalState, 600);
    } catch (e: any) {
      addLog('error', `编辑失败: ${e.message}`);
    }
  }, [resumeId, addLog, refreshLocalState]);

  const simulateAddBlock = useCallback(() => {
    if (!resumeId) {
      addLog('error', '请先加载一份简历');
      return;
    }

    try {
      const newId = useResumeStore.getState().addBlock('text');
      addLog('action', `添加 text 区块 → id="${newId.slice(0, 8)}..."`);
      setTimeout(refreshLocalState, 600);
    } catch (e: any) {
      addLog('error', `添加区块失败: ${e.message}`);
    }
  }, [resumeId, addLog, refreshLocalState]);

  const clearLogs = useCallback(() => {
    setLogs([]);
    addLog('info', '日志已清空');
  }, [addLog]);

  // 自动滚动到底部
  useEffect(() => {
    if (logsRef.current) {
      logsRef.current.scrollTop = logsRef.current.scrollHeight;
    }
  }, [logs]);

  const logColor: Record<LogEntry['type'], string> = {
    info: '#666',
    action: '#1976d2',
    success: '#2e7d32',
    error: '#c62828',
    warn: '#ed6c02',
  };

  return (
    <div style={{ padding: 24, maxWidth: 960, margin: '0 auto', fontFamily: 'monospace', fontSize: 13 }}>
      <h2 style={{ marginBottom: 4 }}>离线同步测试工具</h2>
      <p style={{ color: '#666', marginTop: 0, marginBottom: 20 }}>
        模拟离线→编辑→恢复网络→增量同步全流程
      </p>

      {/* 状态面板 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 20 }}>
        <div style={{ background: '#f5f5f5', borderRadius: 8, padding: 12 }}>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>环境状态</div>
          <div>DB: <span style={{ color: dbStatus === 'ready' ? '#2e7d32' : dbStatus === 'error' ? '#c62828' : '#666' }}>{dbStatus}</span></div>
          <div>存储: {storageType}</div>
          <div>网络: <span style={{ color: isOnline ? '#2e7d32' : '#c62828', fontWeight: 700 }}>{isOnline ? 'ONLINE' : 'OFFLINE'}</span></div>
          <div>简历ID: {resumeId ?? '-'}</div>
        </div>

        <div style={{ background: '#f5f5f5', borderRadius: 8, padding: 12 }}>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>同步状态</div>
          <div>状态: <span style={{
            color: syncStatus?.status === 'idle' ? '#2e7d32'
              : syncStatus?.status === 'syncing' ? '#1976d2'
              : syncStatus?.status === 'error' ? '#c62828'
              : '#666',
            fontWeight: 700,
          }}>{syncStatus?.status ?? '-'}</span></div>
          <div>待同步: {syncStatus?.pendingCount ?? 0} 条</div>
          <div>上次同步: {syncStatus?.lastSyncedAt ? new Date(syncStatus.lastSyncedAt).toLocaleTimeString('zh-CN', { hour12: false }) : '-'}</div>
          <div>错误: {syncStatus?.errorMessage ?? '-'}</div>
        </div>

        <div style={{ background: '#f5f5f5', borderRadius: 8, padding: 12 }}>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>本地数据</div>
          <div>Lamport游标: {syncCursor?.lastSyncedLamport ?? 0}</div>
          <div>Server版本: {syncCursor?.serverVersion ?? 0}</div>
          <div>本地简历dirty: {localResume?.isDirty ? '是' : '否'}</div>
          <div>未同步OP数: {localOps.length}</div>
        </div>
      </div>

      {/* 操作按钮 */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        <button
          onClick={simulateOffline}
          disabled={isSimulatingOffline || !isOnline}
          style={{
            padding: '8px 16px',
            background: isSimulatingOffline ? '#ccc' : '#c62828',
            color: '#fff',
            border: 'none',
            borderRadius: 6,
            cursor: isSimulatingOffline ? 'not-allowed' : 'pointer',
            fontWeight: 600,
          }}
        >
          1. 模拟离线
        </button>

        <button
          onClick={simulateEditName}
          disabled={!isSimulatingOffline || !resumeId}
          style={{
            padding: '8px 16px',
            background: !isSimulatingOffline ? '#eee' : '#1976d2',
            color: !isSimulatingOffline ? '#999' : '#fff',
            border: 'none',
            borderRadius: 6,
            cursor: !isSimulatingOffline ? 'not-allowed' : 'pointer',
          }}
        >
          2. 离线修改姓名
        </button>

        <button
          onClick={simulateAddBlock}
          disabled={!isSimulatingOffline || !resumeId}
          style={{
            padding: '8px 16px',
            background: !isSimulatingOffline ? '#eee' : '#1976d2',
            color: !isSimulatingOffline ? '#999' : '#fff',
            border: 'none',
            borderRadius: 6,
            cursor: !isSimulatingOffline ? 'not-allowed' : 'pointer',
          }}
        >
          3. 离线添加区块
        </button>

        <button
          onClick={simulateOnline}
          disabled={!isSimulatingOffline}
          style={{
            padding: '8px 16px',
            background: !isSimulatingOffline ? '#eee' : '#2e7d32',
            color: !isSimulatingOffline ? '#999' : '#fff',
            border: 'none',
            borderRadius: 6,
            cursor: !isSimulatingOffline ? 'not-allowed' : 'pointer',
            fontWeight: 600,
          }}
        >
          4. 恢复网络 & 同步
        </button>

        <button
          onClick={refreshLocalState}
          style={{ padding: '8px 16px', background: '#eee', border: 'none', borderRadius: 6, cursor: 'pointer' }}
        >
          刷新本地状态
        </button>

        <button
          onClick={clearLogs}
          style={{ padding: '8px 16px', background: '#eee', border: 'none', borderRadius: 6, cursor: 'pointer' }}
        >
          清空日志
        </button>
      </div>

      {/* 未同步的操作列表 */}
      {localOps.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>未同步操作日志 ({localOps.length})</div>
          <div style={{ background: '#fffbe6', borderRadius: 8, padding: 12, maxHeight: 200, overflow: 'auto', fontSize: 12 }}>
            {localOps.map((op, i) => (
              <div key={op.operation_id || i} style={{ padding: '4px 0', borderBottom: i < localOps.length - 1 ? '1px solid #ffe082' : 'none' }}>
                <span style={{ color: '#888' }}>[{i + 1}]</span>{' '}
                <span style={{ color: '#1976d2', fontWeight: 600 }}>{op.type}</span>{' '}
                section=<strong>{op.section || '-'}</strong>{' '}
                field=<strong>{op.field || '-'}</strong>{' '}
                lamport=<strong>{op.lamport_timestamp}</strong>{' '}
                synced=<strong>{op.synced}</strong>
                {op.value_json && <span style={{ color: '#666', fontSize: 11 }}> val={op.value_json.slice(0, 60)}{op.value_json.length > 60 ? '...' : ''}</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 日志 */}
      <div style={{ fontWeight: 600, marginBottom: 8 }}>操作日志</div>
      <div
        ref={logsRef}
        style={{
          background: '#1e1e1e',
          color: '#d4d4d4',
          borderRadius: 8,
          padding: 12,
          minHeight: 200,
          maxHeight: 400,
          overflow: 'auto',
          fontSize: 12,
          lineHeight: 1.8,
        }}
      >
        {logs.length === 0 ? (
          <div style={{ color: '#555' }}>等待操作...</div>
        ) : (
          logs.map((log, i) => (
            <div key={i} style={{ color: logColor[log.type] }}>
              <span style={{ color: '#555' }}>[{log.time}]</span>{' '}
              <span style={{
                fontWeight: log.type === 'action' ? 600 : 400,
                textTransform: log.type === 'action' ? 'uppercase' : 'none',
              }}>
                [{log.type}]
              </span>{' '}
              {log.message}
            </div>
          ))
        )}
      </div>

      {/* 使用说明 */}
      <div style={{ marginTop: 20, padding: 16, background: '#e3f2fd', borderRadius: 8, fontSize: 12, lineHeight: 1.8 }}>
        <div style={{ fontWeight: 600, marginBottom: 4 }}>测试步骤</div>
        <ol style={{ margin: 0, paddingLeft: 20 }}>
          <li>确保已登录并在 /editor 页面加载了简历（或在此页面上方显示有简历ID）</li>
          <li>点击 <strong>模拟离线</strong> — 将 useNetworkStore 设为 offline</li>
          <li>点击 <strong>离线修改姓名</strong> / <strong>离线添加区块</strong> — 操作写入 SQLite operation_log</li>
          <li>观察「未同步操作日志」区域确认操作被持久化到本地</li>
          <li>点击 <strong>恢复网络 & 同步</strong> — 触发 triggerSync 推送增量变更到后端</li>
          <li>观察日志确认 accepted/rejected 结果和 Lamport 时钟推进</li>
        </ol>
        <div style={{ marginTop: 8, color: '#1565c0' }}>
          注意：实际离线测试可在 Chrome DevTools → Network 面板中选择 Offline 模式配合使用。
        </div>
      </div>
    </div>
  );
}
