package com.webresume.plugin.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "plugin")
public class PluginConfig {
    private String encryptionKey = "default-plugin-key-change-in-production-32bytes!";
    private LinkedIn linkedin = new LinkedIn();
    private BossZhipin bossZhipin = new BossZhipin();

    public String getEncryptionKey() { return encryptionKey; }
    public void setEncryptionKey(String encryptionKey) { this.encryptionKey = encryptionKey; }
    public LinkedIn getLinkedin() { return linkedin; }
    public void setLinkedin(LinkedIn linkedin) { this.linkedin = linkedin; }
    public BossZhipin getBossZhipin() { return bossZhipin; }
    public void setBossZhipin(BossZhipin bossZhipin) { this.bossZhipin = bossZhipin; }

    public static class LinkedIn {
        private String clientId = "";
        private String clientSecret = "";
        private String redirectUri = "http://localhost:8085/api/plugins/linkedin-submitter/oauth/callback";
        private int dailyRateLimit = 100;

        public String getClientId() { return clientId; }
        public void setClientId(String clientId) { this.clientId = clientId; }
        public String getClientSecret() { return clientSecret; }
        public void setClientSecret(String clientSecret) { this.clientSecret = clientSecret; }
        public String getRedirectUri() { return redirectUri; }
        public void setRedirectUri(String redirectUri) { this.redirectUri = redirectUri; }
        public int getDailyRateLimit() { return dailyRateLimit; }
        public void setDailyRateLimit(int dailyRateLimit) { this.dailyRateLimit = dailyRateLimit; }
    }

    public static class BossZhipin {
        private int hourlyRateLimit = 10;

        public int getHourlyRateLimit() { return hourlyRateLimit; }
        public void setHourlyRateLimit(int hourlyRateLimit) { this.hourlyRateLimit = hourlyRateLimit; }
    }
}
