
package com.shopsphere.productservice.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public record ProductResponse(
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

