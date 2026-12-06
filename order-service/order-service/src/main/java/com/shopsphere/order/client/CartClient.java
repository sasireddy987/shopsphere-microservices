
package com.shopsphere.order.client;

import com.shopsphere.order.dto.CartItemResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.List;

@Component
public class CartClient {

    private final RestClient restClient;

    public CartClient(
            RestClient.Builder builder,
            @Value("${cart.service.url}") String cartServiceUrl) {

        this.restClient = builder
                .baseUrl(cartServiceUrl)
                .build();
    }

    public List<CartItemResponse> getCart(String authorizationHeader) {

        List<CartItemResponse> items = restClient.get()
                .uri("/api/cart")
                .header(HttpHeaders.AUTHORIZATION, authorizationHeader)
                .retrieve()
                .body(new org.springframework.core.ParameterizedTypeReference<
                        List<CartItemResponse>>() {});

        return items == null ? List.of() : items;
    }
}
