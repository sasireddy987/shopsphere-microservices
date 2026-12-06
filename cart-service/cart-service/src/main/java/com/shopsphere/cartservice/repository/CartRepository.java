
package com.shopsphere.cartservice.repository;

import com.shopsphere.cartservice.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CartRepository extends JpaRepository<CartItem, UUID> {

    List<CartItem> findByCustomerId(UUID customerId);

    Optional<CartItem> findByCustomerIdAndProductId(
        UUID customerId,
        UUID productId
    );

    void deleteByCustomerId(UUID customerId);

    void deleteByCustomerIdAndProductId(
        UUID customerId,
        UUID productId
    );
}

