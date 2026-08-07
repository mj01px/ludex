package com.ludex.backend.ingestion.itad;

import com.ludex.backend.ingestion.ItadProperties;
import io.github.resilience4j.retry.annotation.Retry;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class ItadClient {

    private final RestClient restClient;
    private final ItadProperties properties;

    public ItadClient(ItadProperties properties) {
        this.properties = properties;
        this.restClient = RestClient.builder().baseUrl(properties.baseUrl()).build();
    }

    @Retry(name = "itad")
    public Optional<ItadGame> lookupBySteamAppId(long steamAppId) {
        ItadLookupResponse response = restClient.get()
                .uri(uriBuilder -> uriBuilder.path("/games/lookup/v1")
                        .queryParam("key", properties.apiKey())
                        .queryParam("appid", steamAppId)
                        .build())
                .retrieve()
                .body(ItadLookupResponse.class);

        if (response == null || !response.found()) {
            return Optional.empty();
        }
        return Optional.ofNullable(response.game());
    }

    @Retry(name = "itad")
    public List<ItadPriceEntry> fetchPrices(List<UUID> itadGameIds, List<Integer> shopIds) {
        if (itadGameIds.isEmpty()) {
            return List.of();
        }
        String shops = shopIds.stream().map(String::valueOf).collect(Collectors.joining(","));

        ItadPriceEntry[] response = restClient.post()
                .uri(uriBuilder -> uriBuilder.path("/games/prices/v3")
                        .queryParam("key", properties.apiKey())
                        .queryParam("country", properties.country())
                        .queryParam("shops", shops)
                        .build())
                .body(itadGameIds)
                .retrieve()
                .body(ItadPriceEntry[].class);

        return response == null ? List.of() : List.of(response);
    }

    @Retry(name = "itad")
    public List<ItadGame> searchGames(String title, int limit) {
        ItadGame[] response = restClient.get()
                .uri(uriBuilder -> uriBuilder.path("/games/search/v1")
                        .queryParam("key", properties.apiKey())
                        .queryParam("title", title)
                        .queryParam("results", limit)
                        .build())
                .retrieve()
                .body(ItadGame[].class);

        return response == null ? List.of() : List.of(response);
    }

    @Retry(name = "itad")
    public Optional<ItadGameInfo> fetchGameInfo(UUID itadGameId) {
        ItadGameInfo response = restClient.get()
                .uri(uriBuilder -> uriBuilder.path("/games/info/v2")
                        .queryParam("key", properties.apiKey())
                        .queryParam("id", itadGameId)
                        .build())
                .retrieve()
                .body(ItadGameInfo.class);

        return Optional.ofNullable(response);
    }
}
