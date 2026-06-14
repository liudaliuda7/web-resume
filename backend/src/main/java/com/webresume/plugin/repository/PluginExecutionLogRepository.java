package com.webresume.plugin.repository;

import com.webresume.plugin.entity.PluginExecutionLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PluginExecutionLogRepository extends JpaRepository<PluginExecutionLog, Long> {
    List<PluginExecutionLog> findByUserIdAndPluginPluginIdOrderByExecutedAtDesc(Long userId, String pluginId);
    long countByUserIdAndPluginPluginIdAndStatusAndExecutedAtAfter(
        Long userId, String pluginId, String status, java.time.LocalDateTime after);
}
