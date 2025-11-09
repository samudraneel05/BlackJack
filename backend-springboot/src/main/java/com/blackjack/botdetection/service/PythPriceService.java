package com.blackjack.botdetection.service;

import com.blackjack.botdetection.dto.PriceResponse;
import com.blackjack.botdetection.model.PriceFeed;
import com.blackjack.botdetection.repository.PriceFeedRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Service for fetching Pyth Network price feeds
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class PythPriceService {

    private final PriceFeedRepository priceFeedRepository;
    private final OkHttpClient httpClient;
    private final ObjectMapper objectMapper;

    @Value("${pyth.hermes-endpoint}")
    private String hermesEndpoint;

    @Value("${pyth.price-ids.eth-usd}")
    private String ethUsdPriceId;

    @Value("${pyth.price-ids.btc-usd}")
    private String btcUsdPriceId;

    @Value("${pyth.price-ids.sol-usd}")
    private String solUsdPriceId;

    /**
     * Fetch latest prices from Pyth Network
     * Scheduled to run every 5 seconds
     */
    @Scheduled(fixedDelay = 5000)
    @Transactional
    public void fetchAndSaveLatestPrices() {
        try {
            log.debug("Fetching latest prices from Pyth Network");
            
            List<String> priceIds = Arrays.asList(ethUsdPriceId, btcUsdPriceId, solUsdPriceId);
            Map<String, PriceResponse> prices = fetchPrices(priceIds);

            // Save to database
            for (PriceResponse priceResponse : prices.values()) {
                savePriceFeed(priceResponse);
            }

            log.debug("Successfully fetched and saved {} price feeds", prices.size());
        } catch (Exception e) {
            log.error("Error fetching prices from Pyth Network", e);
        }
    }

    /**
     * Fetch prices from Pyth Hermes API
     */
    public Map<String, PriceResponse> fetchPrices(List<String> priceIds) throws Exception {
        // Build URL with separate ids[] parameter for each price ID
        StringBuilder urlBuilder = new StringBuilder(hermesEndpoint + "/v2/updates/price/latest?");
        for (int i = 0; i < priceIds.size(); i++) {
            if (i > 0) {
                urlBuilder.append("&");
            }
            urlBuilder.append("ids[]=").append(priceIds.get(i));
        }
        String url = urlBuilder.toString();

        Request request = new Request.Builder()
            .url(url)
            .get()
            .build();

        try (Response response = httpClient.newCall(request).execute()) {
            if (!response.isSuccessful()) {
                throw new RuntimeException("Failed to fetch prices: " + response.code());
            }

            String responseBody = response.body().string();
            return parsePriceResponse(responseBody);
        }
    }

    /**
     * Parse Pyth API response
     */
    private Map<String, PriceResponse> parsePriceResponse(String responseBody) throws Exception {
        Map<String, PriceResponse> priceMap = new HashMap<>();

        JsonNode root = objectMapper.readTree(responseBody);
        JsonNode parsed = root.get("parsed");

        if (parsed != null && parsed.isArray()) {
            for (JsonNode priceData : parsed) {
                JsonNode priceNode = priceData.get("price");
                String priceId = priceData.get("id").asText();

                String price = priceNode.get("price").asText();
                String conf = priceNode.get("conf").asText();
                int expo = priceNode.get("expo").asInt();
                long publishTime = priceNode.get("publish_time").asLong();

                // Calculate actual price with exponent (handle negative exponents)
                BigDecimal actualPrice = new BigDecimal(price)
                    .scaleByPowerOfTen(expo)
                    .setScale(8, RoundingMode.HALF_UP);

                BigDecimal confidence = new BigDecimal(conf)
                    .scaleByPowerOfTen(expo)
                    .setScale(8, RoundingMode.HALF_UP);

                String symbol = getSymbolForPriceId(priceId);

                PriceResponse priceResponse = PriceResponse.builder()
                    .symbol(symbol)
                    .priceId(priceId)
                    .price(actualPrice)
                    .confidence(confidence)
                    .expo(expo)
                    .publishTime(Instant.ofEpochSecond(publishTime))
                    .formattedPrice(formatPrice(actualPrice))
                    .build();

                priceMap.put(symbol, priceResponse);
            }
        }

        return priceMap;
    }

    /**
     * Save price feed to database
     */
    @Transactional
    public PriceFeed savePriceFeed(PriceResponse priceResponse) {
        PriceFeed priceFeed = PriceFeed.builder()
            .symbol(priceResponse.getSymbol())
            .priceId(priceResponse.getPriceId())
            .price(priceResponse.getPrice())
            .confidence(priceResponse.getConfidence())
            .expo(priceResponse.getExpo())
            .publishTime(priceResponse.getPublishTime())
            .build();

        return priceFeedRepository.save(priceFeed);
    }

    /**
     * Get latest price for a symbol
     */
    public Optional<PriceResponse> getLatestPrice(String symbol) {
        return priceFeedRepository.findFirstBySymbolOrderByPublishTimeDesc(symbol)
            .map(this::convertToResponse);
    }

    /**
     * Get all latest prices
     */
    public List<PriceResponse> getAllLatestPrices() {
        return priceFeedRepository.findLatestPriceFeeds().stream()
            .filter(feed -> !"UNKNOWN".equals(feed.getSymbol())) // Filter out UNKNOWN prices
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }

    /**
     * Get historical prices for a symbol
     */
    public List<PriceResponse> getHistoricalPrices(String symbol, Instant start, Instant end) {
        return priceFeedRepository.findBySymbolAndPublishTimeBetween(symbol, start, end).stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
    }

    /**
     * Map price ID to symbol
     */
    private String getSymbolForPriceId(String priceId) {
        // Remove 0x prefix if present for comparison
        String normalizedPriceId = priceId.startsWith("0x") ? priceId.substring(2) : priceId;
        String normalizedEthId = ethUsdPriceId.startsWith("0x") ? ethUsdPriceId.substring(2) : ethUsdPriceId;
        String normalizedBtcId = btcUsdPriceId.startsWith("0x") ? btcUsdPriceId.substring(2) : btcUsdPriceId;
        String normalizedSolId = solUsdPriceId.startsWith("0x") ? solUsdPriceId.substring(2) : solUsdPriceId;
        
        if (normalizedPriceId.equals(normalizedEthId)) {
            return "ETH/USD";
        } else if (normalizedPriceId.equals(normalizedBtcId)) {
            return "BTC/USD";
        } else if (normalizedPriceId.equals(normalizedSolId)) {
            return "SOL/USD";
        }
        
        log.warn("Unknown price ID: {}, ETH ID: {}, BTC ID: {}, SOL ID: {}", priceId, ethUsdPriceId, btcUsdPriceId, solUsdPriceId);
        return "UNKNOWN";
    }

    /**
     * Format price for display
     */
    private String formatPrice(BigDecimal price) {
        return "$" + price.setScale(2, RoundingMode.HALF_UP).toPlainString();
    }

    /**
     * Convert PriceFeed to response DTO
     */
    private PriceResponse convertToResponse(PriceFeed priceFeed) {
        return PriceResponse.builder()
            .symbol(priceFeed.getSymbol())
            .priceId(priceFeed.getPriceId())
            .price(priceFeed.getPrice())
            .confidence(priceFeed.getConfidence())
            .expo(priceFeed.getExpo())
            .publishTime(priceFeed.getPublishTime())
            .formattedPrice(formatPrice(priceFeed.getPrice()))
            .build();
    }
}
