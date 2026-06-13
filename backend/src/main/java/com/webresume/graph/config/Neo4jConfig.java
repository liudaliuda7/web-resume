package com.webresume.graph.config;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.neo4j.repository.config.EnableNeo4jRepositories;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import java.util.concurrent.Executor;

@Configuration
@ConditionalOnProperty(name = "graph.enabled", havingValue = "true", matchIfMissing = false)
@EnableNeo4jRepositories(basePackages = "com.webresume.graph.repository")
@EnableConfigurationProperties(GraphProperties.class)
@EnableAsync
public class Neo4jConfig {

    @Bean("graphExecutor")
    public Executor graphExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(2);
        executor.setMaxPoolSize(4);
        executor.setQueueCapacity(20);
        executor.setThreadNamePrefix("graph-");
        executor.initialize();
        return executor;
    }
}
