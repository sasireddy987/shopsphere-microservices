
package com.shopsphere.order.repository;

import com.shopsphere.order.entity.CustomerOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CustomerOrderRepository
        extends JpaRepository<CustomerOrder, UUID> {

    List<CustomerOrder> findByCustomerIdOrderByCreatedAtDesc(UUID customerId);

    Optional<CustomerOrder> findByIdAndCustomerId(
            UUID orderId,
            UUID customerId
    );
}
