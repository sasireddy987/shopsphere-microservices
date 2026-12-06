
package com.shopsphere.cartservice.controller;

import com.shopsphere.cartservice.client.ProductClient;
import com.shopsphere.cartservice.dto.AddToCartRequest;
import com.shopsphere.cartservice.dto.CartItemResponse;
import com.shopsphere.cartservice.dto.ProductClientResponse;
import com.shopsphere.cartservice.dto.UpdateCartQuantityRequest;
import com.shopsphere.cartservice.entity.CartItem;
import com.shopsphere.cartservice.service.CartService;

import jakarta.validation.Valid;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;
    private final ProductClient productClient;

    public CartController(
            CartService cartService,
            ProductClient productClient) {

        this.cartService = cartService;
        this.productClient = productClient;
    }

    @PostMapping("/items")
    public ResponseEntity<CartItemResponse> addItem(
            @Valid @RequestBody AddToCartRequest request,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorizationHeader,
            Authentication authentication) {

        UUID customerId = getCustomerId(authentication);

        ProductClientResponse product = productClient.getProduct(
                request.productId(),
                authorizationHeader
        );

        validateProduct(product);

        CartItem item = cartService.addItem(
                customerId,
                product.id(),
                product.name(),
                product.price(),
                request.quantity(),
                product.stockQuantity()
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(toResponse(item));
    }

    @GetMapping
    public ResponseEntity<List<CartItemResponse>> getCart(
            Authentication authentication) {

        UUID customerId = getCustomerId(authentication);

        List<CartItemResponse> items = cartService
                .getCart(customerId)
                .stream()
                .map(this::toResponse)
                .toList();

        return ResponseEntity.ok(items);
    }

    @PutMapping("/items/{productId}")
    public ResponseEntity<CartItemResponse> updateQuantity(
            @PathVariable UUID productId,
            @Valid @RequestBody UpdateCartQuantityRequest request,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorizationHeader,
            Authentication authentication) {

        UUID customerId = getCustomerId(authentication);

        ProductClientResponse product = productClient.getProduct(
                productId,
                authorizationHeader
        );

        validateProduct(product);

        CartItem item = cartService.updateQuantity(
                customerId,
                productId,
                request.quantity(),
                product.stockQuantity()
        );

        return ResponseEntity.ok(toResponse(item));
    }

    @DeleteMapping("/items/{productId}")
    public ResponseEntity<Void> removeItem(
            @PathVariable UUID productId,
            Authentication authentication) {

        UUID customerId = getCustomerId(authentication);

        cartService.removeItem(customerId, productId);

        return ResponseEntity.noContent().build();
    }

    @DeleteMapping
    public ResponseEntity<Void> clearCart(
            Authentication authentication) {

        UUID customerId = getCustomerId(authentication);

        cartService.clearCart(customerId);

        return ResponseEntity.noContent().build();
    }

    private UUID getCustomerId(Authentication authentication) {

        if (authentication == null ||
                !(authentication.getPrincipal() instanceof UUID customerId)) {

            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Customer authentication is required"
            );
        }

        return customerId;
    }

    private void validateProduct(ProductClientResponse product) {

        if (product == null ||
                product.id() == null ||
                !Boolean.TRUE.equals(product.active()) ||
                product.stockQuantity() == null ||
                product.stockQuantity() <= 0) {

            throw new org.springframework.web.server.ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Product is unavailable"
            );
        }
    }

    private CartItemResponse toResponse(CartItem item) {

        BigDecimal subtotal = item.getPrice()
                .multiply(BigDecimal.valueOf(item.getQuantity()));

        return new CartItemResponse(
                item.getId(),
                item.getProductId(),
                item.getProductName(),
                item.getPrice(),
                item.getQuantity(),
                subtotal
        );
    }
}

