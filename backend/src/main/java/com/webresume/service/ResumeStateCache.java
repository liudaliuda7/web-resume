package com.webresume.service;

import com.webresume.entity.Resume;
import com.webresume.repository.ResumeRepository;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
@EnableScheduling
public class ResumeStateCache {

    private final ResumeRepository resumeRepository;
    private final ResumeBlockService blockService;
    private final ConcurrentHashMap<Long, CachedState> cache = new ConcurrentHashMap<>();

    public ResumeStateCache(ResumeRepository resumeRepository, ResumeBlockService blockService) {
        this.resumeRepository = resumeRepository;
        this.blockService = blockService;
    }

    public String getState(Long resumeId) {
        CachedState cached = cache.get(resumeId);
        if (cached != null) {
            return cached.data;
        }
        Resume resume = resumeRepository.findById(resumeId)
            .orElseThrow(() -> new RuntimeException("Resume not found"));
        byte[] v2Bytes = blockService.assembleV2Json(resume);
        String v2Data = new String(v2Bytes, StandardCharsets.UTF_8);
        cache.put(resumeId, new CachedState(v2Data, false, Instant.now()));
        return v2Data;
    }

    public void updateState(Long resumeId, String newData) {
        cache.put(resumeId, new CachedState(newData, true, Instant.now()));
    }

    public void evict(Long resumeId) {
        CachedState state = cache.remove(resumeId);
        if (state != null && state.dirty) {
            flushOne(resumeId, state.data);
        }
    }

    @Scheduled(fixedRate = 30000)
    @Transactional
    public void flushDirtyStates() {
        for (Map.Entry<Long, CachedState> entry : cache.entrySet()) {
            CachedState state = entry.getValue();
            if (state.dirty) {
                flushOne(entry.getKey(), state.data);
                cache.put(entry.getKey(), new CachedState(state.data, false, state.lastModified));
            }
        }
    }

    @Transactional
    public void flushNow(Long resumeId) {
        CachedState state = cache.get(resumeId);
        if (state != null && state.dirty) {
            flushOne(resumeId, state.data);
            cache.put(resumeId, new CachedState(state.data, false, state.lastModified));
        }
    }

    private void flushOne(Long resumeId, String data) {
        resumeRepository.findById(resumeId).ifPresent(resume -> {
            byte[] dataBytes = data.getBytes(StandardCharsets.UTF_8);
            resume.setData(dataBytes);
            blockService.syncBlocksFromJson(resume, dataBytes);
            resumeRepository.save(resume);
        });
    }

    public String getCurrentData(Long resumeId) {
        CachedState state = cache.get(resumeId);
        return state != null ? state.data : getState(resumeId);
    }

    private static class CachedState {
        final String data;
        final boolean dirty;
        final Instant lastModified;

        CachedState(String data, boolean dirty, Instant lastModified) {
            this.data = data;
            this.dirty = dirty;
            this.lastModified = lastModified;
        }
    }
}
