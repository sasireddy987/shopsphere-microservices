
package com.shopsphere.order.service;

import com.shopsphere.order.client.CartClient;
import com.shopsphere.order.dto.CartItemResponse;
import com.shopsphere.order.dto.OrderResponse;
import com.shopsphere.order.entity.CustomerOrder;
import com.shopsphere.order.entity.OrderItem;
import com.shopsphere.order.entity.OrderStatus;
import com.shopsphere.order.repository.CustomerOrderRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class OrderService {

    private final CustomerOrderRepository orderRepository;
    private final CartClient cartClient;

    public OrderService(
            CustomerOrderRepository orderRepository,
            CartClient cartClient) {
        this.orderRepository = orderRepository;
        this.cartClient = cartClient;
    }

    @Transactional
    public OrderResponse createOrder(
            UUID customerId,
            String authorizationHeader) {

        List<CartItemResponse> cartItems =
                cartClient.getCart(authorizationHeader);

        if (cartItems.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cannot create an order with an empty cart"
            );
        }

        CustomerOrder order = new CustomerOrder();
        order.setCustomerId(customerId);

        BigDecimal total = BigDecimal.ZERO;

        for (CartItemResponse cartItem : cartItems) {

            if (cartItem.price() == null ||
                cartItem.quantity() == null ||
                cartItem.quantity() <= 0 ||
                cartItem.price().signum() < 0) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid cart item"
                );
            }

            BigDecimal subtotal = cartItem.price()
                    .multiply(BigDecimal.valueOf(cartItem.quantity()));

            OrderItem item = new OrderItem();
            item.setProductId(cartItem.productId());
            item.setProductName(cartItem.productName());
            item.setUnitPrice(cartItem.price());
            item.setQuantity(cartItem.quantity());
            item.setSubtotal(subtotal);

            order.addItem(item);

            total = total.add(subtotal);
        }

        order.setTotalAmount(total);
        order.setStatus(OrderStatus.PENDING);

        CustomerOrder savedOrder = orderRepository.save(order);

        return mapToResponse(savedOrder);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getCustomerOrders(UUID customerId) {

        return orderRepository
                .findByCustomerIdOrderByCreatedAtDesc(customerId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrder(
            UUID orderId,
            UUID customerId) {

        CustomerOrder order = orderRepository
                .findByIdAndCustomerId(orderId, customerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"
                ));

        return mapToResponse(order);
    }

    @Transactional
    public OrderResponse cancelOrder(
            UUID orderId,
            UUID customerId) {

        CustomerOrder order = orderRepository
                .findByIdAndCustomerId(orderId, customerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Order not found"
                ));

        if (order.getStatus() != OrderStatus.PENDING) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only pending orders can be cancelled"
            );
        }

        order.setStatus(OrderStatus.CANCELLED);

        return mapToResponse(orderRepository.save(order));
    }

    private OrderResponse mapToResponse(CustomerOrder order) {

        List<OrderResponse.Item> items = order.getItems()
                .stream()
                .map(item -> new OrderResponse.Item(
                        item.getProductId(),
                        item.getProductName(),
                        item.getUnitPrice(),
                        item.getQuantity(),
                        item.getSubtotal()
                ))
                .toList();

        return new OrderResponse(
                order.getId(),
                order.getCustomerId(),
                order.getStatus(),
                order.getTotalAmount(),
                items,
                order.getCreatedAt()
        );
    }
}
