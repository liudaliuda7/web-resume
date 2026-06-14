import { ResumeData } from '@/types/resume';
import { TemplateConfig } from '@/types/template';
import {
  upsertResume,
  getResume,
  getResumeByServerId,
  getAllResumes,
  updateResumeData,
  markResumeSynced,
  deleteResume as dbDeleteResume,
  LocalResume,
} from '@/lib/sqlite/engine';

export interface PersistedResume {
  id: string;
  serverId: number | null;
  title: string;
  data: ResumeData;
  templateConfig: TemplateConfig | null;
  isDirty: boolean;
  createdAt: string;
  updatedAt: string;
  lastSyncedAt: string | null;
  lamportClock: number;
}

function toPersistedResume(row: LocalResume): PersistedResume {
  return {
    id: row.id,
    serverId: row.server_id,
    title: row.title,
    data: JSON.parse(row.data_json),
    templateConfig: row.template_config_json ? JSON.parse(row.template_config_json) : null,
    isDirty: row.is_dirty === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastSyncedAt: row.last_synced_at,
    lamportClock: row.lamport_clock,
  };
}

export function saveResume(
  id: string,
  serverId: number | null,
  title: string,
  data: ResumeData,
  templateConfig: TemplateConfig | null,
  isDirty: boolean = true
): void {
  const now = new Date().toISOString();
  upsertResume({
    id,
    server_id: serverId,
    title,
    data_json: JSON.stringify(data),
    template_config_json: templateConfig ? JSON.stringify(templateConfig) : null,
    is_dirty: isDirty ? 1 : 0,
    updated_at: now,
    last_synced_at: null,
    lamport_clock: 0,
  });
}

export function loadResume(id: string): PersistedResume | null {
  const row = getResume(id);
  return row ? toPersistedResume(row) : null;
}

export function loadResumeByServerId(serverId: number): PersistedResume | null {
  const row = getResumeByServerId(serverId);
  return row ? toPersistedResume(row) : null;
}

export function loadAllResumes(): PersistedResume[] {
  return getAllResumes().map(toPersistedResume);
}

export function persistResumeData(id: string, data: ResumeData): void {
  const now = new Date().toISOString();
  updateResumeData(id, JSON.stringify(data), now);
}

export function markSynced(id: string): void {
  markResumeSynced(id, new Date().toISOString());
}

export function removeResume(id: string): void {
  dbDeleteResume(id);
}
