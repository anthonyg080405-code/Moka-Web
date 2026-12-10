package com.mylong.moka.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.util.List;

public record OrderRequest(
        @NotEmpty(message = "El carrito no puede estar vacío") @Valid List<OrderItemRequest> items,
        @Size(max = 255, message = "Las notas no deben superar 255 caracteres") String notes) {
}