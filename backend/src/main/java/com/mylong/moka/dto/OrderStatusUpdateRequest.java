package com.mylong.moka.dto;

import com.mylong.moka.model.OrderStatus;
import jakarta.validation.constraints.NotNull;

public record OrderStatusUpdateRequest(@NotNull(message = "El estado es obligatorio") OrderStatus status) {}