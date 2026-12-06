
package com.shopsphere.cartservice.client;

import com.shopsphere.cartservice.dto.ProductClientResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.UUID;

@Component
public class ProductClient {

    private final RestClient restClient;

    public ProductClient(
            RestClient.Builder builder,
            @Value("${product.service.url}") String productServiceUrl) {

        this.restClient = builder
                .baseUrl(productServiceUrl)
                .build();
    }

    public ProductClientResponse getProduct(
            UUID productId,
            String authorizationHeader) {

        return restClient.get()
                .uri("/api/products/{id}", productId)
                .header(
                    HttpHeaders.AUTHORIZATION,
                    authorizationHeader
                )
                .retrieve()
                .body(ProductClientResponse.class);
    }
}

