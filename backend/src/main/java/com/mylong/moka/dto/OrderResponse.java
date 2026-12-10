package com.mylong.moka.dto;

import com.mylong.moka.model.OrderStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
    Long id,
    String username,
    BigDecimal total,
    OrderStatus status,
    String notes,
    LocalDateTime createdAt,
    List<OrderItemResponse> items
) {}