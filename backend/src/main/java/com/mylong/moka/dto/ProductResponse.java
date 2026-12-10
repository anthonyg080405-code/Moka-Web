package com.mylong.moka.dto;
import java.math.BigDecimal;

public record ProductResponse(
    Long id,
    String name,
    BigDecimal price,
    String image,
    String alt,
    CategoryResponse category
) {}