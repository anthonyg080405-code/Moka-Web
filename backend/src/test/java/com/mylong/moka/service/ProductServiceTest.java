package com.mylong.moka.service;

import com.mylong.moka.dto.CategoryResponse;
import com.mylong.moka.dto.ProductRequest;
import com.mylong.moka.dto.ProductResponse;
import com.mylong.moka.exception.BusinessException;
import com.mylong.moka.exception.ResourceNotFoundException;
import com.mylong.moka.model.Category;
import com.mylong.moka.model.Product;
import com.mylong.moka.repository.OrderItemRepository;
import com.mylong.moka.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CategoryService categoryService;

    @Mock
    private OrderItemRepository orderItemRepository;

    @InjectMocks
    private ProductService productService;

    @Test
    void shouldReturnAllProductResponses() {
        Category cat = new Category("Cafés", "bi-cup-hot", "icono-cafes");
        cat.setId(1L);

        Product p = new Product("Café Moka", new BigDecimal("12.00"), "/images/Coffe.png", "Moka", cat);
        p.setId(10L);

        when(productRepository.findAllWithCategory()).thenReturn(List.of(p));
        when(categoryService.toResponse(cat))
                .thenReturn(new CategoryResponse(1L, "Cafés", "bi-cup-hot", "icono-cafes"));

        List<ProductResponse> result = productService.findAll();

        assertEquals(1, result.size());
        assertEquals("Café Moka", result.get(0).name());
        assertEquals(new BigDecimal("12.00"), result.get(0).price());
    }

    @Test
    void shouldCreateProductWithResolvedCategory() {
        Category cat = new Category("Cafés", "bi-cup-hot", "icono-cafes");
        cat.setId(1L);

        when(categoryService.getEntity(1L)).thenReturn(cat);
        when(categoryService.toResponse(cat))
                .thenReturn(new CategoryResponse(1L, "Cafés", "bi-cup-hot", "icono-cafes"));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> {
            Product saved = inv.getArgument(0);
            saved.setId(20L);
            return saved;
        });

        ProductResponse response = productService.create(
                new ProductRequest("Espresso", new BigDecimal("8.50"), "/images/Coffe.png", "Espresso", 1L));

        assertEquals(20L, response.id());
        assertEquals("Espresso", response.name());
        assertEquals("Cafés", response.category().title());
    }

    @Test
    void shouldThrowConflictWhenDeletingOrderedProduct() {
        Category cat = new Category("Cafés", "bi-cup-hot", "icono-cafes");
        cat.setId(1L);
        Product p = new Product("Café Moka", new BigDecimal("12.00"), "/images/Coffe.png", "Moka", cat);
        p.setId(10L);

        when(productRepository.findById(10L)).thenReturn(Optional.of(p));
        when(orderItemRepository.existsByProductId(10L)).thenReturn(true);

        BusinessException ex = assertThrows(BusinessException.class, () -> productService.delete(10L));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        verify(productRepository, never()).delete(any());
    }

    @Test
    void shouldThrowNotFoundWhenProductMissing() {
        when(productRepository.findByIdWithCategory(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> productService.findById(99L));
    }
}