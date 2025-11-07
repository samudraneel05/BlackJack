package com.blackjack.botdetection.config;

import java.util.Arrays;
import java.util.List;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

import lombok.Data;

/**
 * CORS Configuration Properties
 */
@Data
@Configuration
@ConfigurationProperties(prefix = "cors")
public class CorsProperties {
    private String allowedOrigins;
    private String allowedMethods;
    private String allowedHeaders;
    private Boolean allowCredentials;

    public List<String> getAllowedOriginsList() {
        return allowedOrigins != null ? Arrays.asList(allowedOrigins.split(",")) : List.of("*");
    }

    public List<String> getAllowedMethodsList() {
        return allowedMethods != null ? Arrays.asList(allowedMethods.split(",")) : List.of("GET", "POST", "PUT", "DELETE", "OPTIONS");
    }

    public List<String> getAllowedHeadersList() {
        return allowedHeaders != null ? Arrays.asList(allowedHeaders.split(",")) : List.of("*");
    }
}
