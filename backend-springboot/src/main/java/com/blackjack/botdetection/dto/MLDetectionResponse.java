package com.blackjack.botdetection.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

/**
 * DTO for ML API detection response
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MLDetectionResponse {

    private String prediction; // "HUMAN", "GOOD_BOT", "BAD_BOT"
    private Double confidence;
    private Map<String, Double> probabilities;
    private Boolean isBot;
    private Integer botScore;
    private String method;
    private ModelResults models;
    private MetaModelResult metaModel;
    private String user;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ModelResults {
        private Map<String, Object> supervised;
        private Map<String, Object> isolationForest;
        private Map<String, Object> ruleBased;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MetaModelResult {
        private String prediction;
        private Double confidence;
        private Map<String, Double> probabilities;
        private String method;
    }
}
