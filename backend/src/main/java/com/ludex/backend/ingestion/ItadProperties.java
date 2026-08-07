package com.ludex.backend.ingestion;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "itad")
public record ItadProperties(String apiKey, String baseUrl, String country, String syncCron) {
}
