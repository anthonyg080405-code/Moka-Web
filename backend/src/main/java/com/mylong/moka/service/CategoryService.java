package com.mylong.moka.service;

import com.mylong.moka.dto.CategoryRequest;
import com.mylong.moka.dto.CategoryResponse;
import com.mylong.moka.exception.BusinessException;
import com.mylong.moka.exception.ResourceNotFoundException;
import com.mylong.moka.model.Category;
import com.mylong.moka.repository.CategoryRepository;
import com.mylong.moka.repository.ProductRepository;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    public CategoryService(CategoryRepository categoryRepository, ProductRepository productRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> findAll() {
        return categoryRepository.findAll(Sort.by(Sort.Direction.ASC, "id")).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public CategoryResponse findById(Long id) {
        return toResponse(getEntity(id));
    }

    @Transactional
    public CategoryResponse create(CategoryRequest req) {
        String title = req.title().trim();
        if (categoryRepository.existsByTitleIgnoreCase(title)) {
            throw new BusinessException("Ya existe una categoría con ese título", HttpStatus.CONFLICT);
        }
        Category saved = categoryRepository.save(
                new Category(title, req.iconClass().trim(), req.colorClass().trim())
        );
        return toResponse(saved);
    }

    @Transactional
    public CategoryResponse update(Long id, CategoryRequest req) {
        Category category = getEntity(id);
        String title = req.title().trim();

        if (!category.getTitle().equalsIgnoreCase(title) && categoryRepository.existsByTitleIgnoreCase(title)) {
            throw new BusinessException("Ya existe una categoría con ese título", HttpStatus.CONFLICT);
        }

        category.setTitle(title);
        category.setIconClass(req.iconClass().trim());
        category.setColorClass(req.colorClass().trim());
        return toResponse(categoryRepository.save(category));
    }

    @Transactional
    public void delete(Long id) {
        Category category = getEntity(id);
        if (productRepository.existsByCategoryId(id)) {
            throw new BusinessException(
                    "No puedes eliminar una categoría que tiene productos asociados",
                    HttpStatus.CONFLICT
            );
        }
        categoryRepository.delete(category);
    }

    @Transactional(readOnly = true)
    public Category getEntity(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoría no encontrada con ID: " + id));
    }

    public CategoryResponse toResponse(Category c) {
        return new CategoryResponse(c.getId(), c.getTitle(), c.getIconClass(), c.getColorClass());
    }
}