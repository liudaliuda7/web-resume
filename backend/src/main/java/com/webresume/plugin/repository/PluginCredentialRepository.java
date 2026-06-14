package com.webresume.plugin.repository;

import com.webresume.plugin.entity.PluginCredential;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PluginCredentialRepository extends JpaRepository<PluginCredential, Long> {
    Optional<PluginCredential> findByUserIdAndPluginPluginIdAndProvider(Long userId, String pluginId, String provider);
    void deleteByUserIdAndPluginPluginId(Long userId, String pluginId);
}
