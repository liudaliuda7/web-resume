package com.webresume.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.EnableTransactionManagement;

@Configuration
@EnableTransactionManagement
public class TransactionConfig {

    /**
     * When both JPA and Neo4j are enabled, Spring Boot registers two
     * PlatformTransactionManager beans (transactionManager + reactiveTransactionManager).
     * Mark the JPA one as @Primary so @Transactional on non-reactive services
     * picks it up unambiguously.
     */
    @Bean("transactionManager")
    @Primary
    public PlatformTransactionManager jpaTransactionManager(
            jakarta.persistence.EntityManagerFactory entityManagerFactory) {
        return new org.springframework.orm.jpa.JpaTransactionManager(entityManagerFactory);
    }
}
