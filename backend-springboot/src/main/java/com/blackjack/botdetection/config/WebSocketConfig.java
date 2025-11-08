package com.blackjack.botdetection.config;

import org.springframework.context.annotation.Configuration;

/**
 * WebSocket configuration for real-time updates
 * TEMPORARILY DISABLED - Enable after Maven dependency resolution
 */
@Configuration
public class WebSocketConfig {
    // WebSocket configuration temporarily disabled
    // Uncomment after verifying spring-boot-starter-websocket dependency is loaded
    
    /*
    @EnableWebSocketMessageBroker
    public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

        @Override
        public void configureMessageBroker(MessageBrokerRegistry config) {
            config.enableSimpleBroker("/topic");
            config.setApplicationDestinationPrefixes("/app");
        }

        @Override
        public void registerStompEndpoints(StompEndpointRegistry registry) {
            registry.addEndpoint("/ws")
                    .setAllowedOriginPatterns("*")
                    .withSockJS();
        }
    }
    */
}