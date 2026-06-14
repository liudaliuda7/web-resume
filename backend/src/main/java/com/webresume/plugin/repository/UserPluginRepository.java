package com.webresume.plugin.repository;

import com.webresume.plugin.entity.UserPlugin;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserPluginRepository extends JpaRepository<UserPlugin, Long> {
    List<UserPlugin> findByUserId(Long userId);
    Optional<UserPlugin> findByUserIdAndPluginPluginId(Long userId, String pluginId);
    void deleteByUserIdAndPluginPluginId(Long userId, String pluginId);
}
