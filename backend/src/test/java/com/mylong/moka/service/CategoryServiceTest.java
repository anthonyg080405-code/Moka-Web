package com.mylong.moka.service;

import com.mylong.moka.dto.CategoryRequest;
import com.mylong.moka.dto.CategoryResponse;
import com.mylong.moka.exception.BusinessException;
import com.mylong.moka.exception.ResourceNotFoundException;
import com.mylong.moka.model.Category;
import com.mylong.moka.repository.CategoryRepository;
import com.mylong.moka.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CategoryServiceTest {

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private CategoryService categoryService;

    @Test
    void shouldCreateCategoryWhenTitleIsUnique() {
        when(categoryRepository.existsByTitleIgnoreCase("Bebidas Frías")).thenReturn(false);
        when(categoryRepository.save(any(Category.class))).thenAnswer(inv -> {
            Category c = inv.getArgument(0);
            c.setId(1L);
            return c;
        });

        CategoryResponse response = categoryService.create(
                new CategoryRequest(" Bebidas Frías ", "bi-snow", "icono-frio"));

        assertEquals(1L, response.id());
        assertEquals("Bebidas Frías", response.title());
    }

    @Test
    void shouldThrowConflictWhenCreatingDuplicateCategory() {
        when(categoryRepository.existsByTitleIgnoreCase("Cafés")).thenReturn(true);

        BusinessException ex = assertThrows(BusinessException.class,
                () -> categoryService.create(new CategoryRequest("Cafés", "bi-cup", "color")));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        verify(categoryRepository, never()).save(any());
    }

    @Test
    void shouldThrowConflictWhenDeletingCategoryWithProducts() {
        Category cat = new Category("Cafés", "bi-cup", "color");
        cat.setId(1L);

        when(categoryRepository.findById(1L)).thenReturn(Optional.of(cat));
        when(productRepository.existsByCategoryId(1L)).thenReturn(true);

        BusinessException ex = assertThrows(BusinessException.class, () -> categoryService.delete(1L));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        verify(categoryRepository, never()).delete(any());
    }

    @Test
    void shouldThrowNotFoundWhenCategoryDoesNotExist() {
        when(categoryRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> categoryService.findById(99L));
    }
}