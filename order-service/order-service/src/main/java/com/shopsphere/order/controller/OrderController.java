
package com.shopsphere.order.controller;

import com.shopsphere.order.dto.OrderResponse;
import com.shopsphere.order.service.OrderService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<OrderResponse> createOrder(
            @RequestHeader("Authorization") String authorizationHeader) {

        UUID customerId = getAuthenticatedCustomerId();

        OrderResponse response = orderService.createOrder(
                customerId,
                authorizationHeader
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<OrderResponse>> getCustomerOrders() {

        UUID customerId = getAuthenticatedCustomerId();

        return ResponseEntity.ok(
                orderService.getCustomerOrders(customerId)
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderResponse> getOrder(
            @PathVariable UUID id) {

        UUID customerId = getAuthenticatedCustomerId();

        return ResponseEntity.ok(
                orderService.getOrder(id, customerId)
        );
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<OrderResponse> cancelOrder(
            @PathVariable UUID id) {

        UUID customerId = getAuthenticatedCustomerId();

        return ResponseEntity.ok(
                orderService.cancelOrder(id, customerId)
        );
    }

    private UUID getAuthenticatedCustomerId() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                !(authentication.getPrincipal() instanceof UUID)) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Customer authentication required"
            );
        }

        return (UUID) authentication.getPrincipal();
    }
}
