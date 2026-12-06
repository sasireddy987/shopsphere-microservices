
package com.shopsphere.cartservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record ProductClientResponse(
    UUID id,
    String name,
    String description,
    BigDecimal price,
    String sku,
    String category,
    Integer stockQuantity,
    Boolean active,
    LocalDateTime createdAt
) {}

