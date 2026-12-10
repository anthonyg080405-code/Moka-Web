package com.mylong.moka.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record ProductRequest(
    @NotBlank(message = "El nombre del producto es obligatorio")
    @Size(min = 2, max = 100, message = "El nombre debe tener entre 2 y 100 caracteres")
    String name,

    @NotNull(message = "El precio es obligatorio")
    @DecimalMin(value = "0.01", message = "El precio debe ser mayor o igual a 0.01")
    @Digits(integer = 8, fraction = 2, message = "El precio debe tener máximo 8 dígitos enteros y 2 decimales")
    BigDecimal price,

    @NotBlank(message = "La URL de la imagen es obligatoria")
    @Size(max = 255, message = "La ruta de la imagen no debe superar 255 caracteres")
    String image,

    @NotBlank(message = "El texto alternativo es obligatorio")
    @Size(max = 150, message = "El texto alternativo no debe superar 150 caracteres")
    String alt,

    @NotNull(message = "La categoría es obligatoria")
    @Positive(message = "El ID de categoría debe ser positivo")
    Long categoryId
) {}