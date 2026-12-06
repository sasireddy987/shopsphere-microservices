
package com.shopsphere.cartservice.service;

import com.shopsphere.cartservice.entity.CartItem;
import com.shopsphere.cartservice.repository.CartRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class CartService {

    private final CartRepository cartRepository;

    public CartService(CartRepository cartRepository) {
        this.cartRepository = cartRepository;
    }

    @Transactional
    public CartItem addItem(
            UUID customerId,
            UUID productId,
            String productName,
            BigDecimal price,
            Integer quantity,
            Integer stockQuantity) {

        validateProduct(productName, price, quantity, stockQuantity);

        CartItem item = cartRepository
                .findByCustomerIdAndProductId(customerId, productId)
                .orElseGet(CartItem::new);

        int newQuantity = item.getId() == null
                ? quantity
                : item.getQuantity() + quantity;

        if (newQuantity > stockQuantity) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Requested quantity exceeds available stock"
            );
        }

        item.setCustomerId(customerId);
        item.setProductId(productId);
        item.setProductName(productName);
        item.setPrice(price);
        item.setQuantity(newQuantity);

        return cartRepository.save(item);
    }

    public List<CartItem> getCart(UUID customerId) {
        return cartRepository.findByCustomerId(customerId);
    }

    @Transactional
    public CartItem updateQuantity(
            UUID customerId,
            UUID productId,
            Integer quantity,
            Integer stockQuantity) {

        if (quantity == null || quantity <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Quantity must be greater than zero"
            );
        }

        if (stockQuantity == null || quantity > stockQuantity) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Requested quantity exceeds available stock"
            );
        }

        CartItem item = cartRepository
                .findByCustomerIdAndProductId(customerId, productId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found in cart"
                ));

        item.setQuantity(quantity);

        return cartRepository.save(item);
    }

    @Transactional
    public void removeItem(UUID customerId, UUID productId) {
        cartRepository.deleteByCustomerIdAndProductId(
                customerId,
                productId
        );
    }

    @Transactional
    public void clearCart(UUID customerId) {
        cartRepository.deleteByCustomerId(customerId);
    }

    private void validateProduct(
            String productName,
            BigDecimal price,
            Integer quantity,
            Integer stockQuantity) {

        if (productName == null || productName.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid product name"
            );
        }

        if (price == null || price.compareTo(BigDecimal.ZERO) <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid product price"
            );
        }

        if (quantity == null || quantity <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Quantity must be greater than zero"
            );
        }

        if (stockQuantity == null || stockQuantity < quantity) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Insufficient product stock"
            );
        }
    }
}

