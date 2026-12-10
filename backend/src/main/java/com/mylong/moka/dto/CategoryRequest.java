package com.mylong.moka.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CategoryRequest(
    @NotBlank(message = "El título de la categoría es obligatorio")
    @Size(min = 2, max = 60, message = "El título debe tener entre 2 y 60 caracteres")
    String title,

    @NotBlank(message = "El ícono es obligatorio")
    @Size(max = 60, message = "La clase del ícono no debe superar 60 caracteres")
    String iconClass,

    @NotBlank(message = "La clase de color es obligatoria")
    @Size(max = 60, message = "La clase de color no debe superar 60 caracteres")
    String colorClass
) {}