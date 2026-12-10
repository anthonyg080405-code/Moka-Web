package com.mylong.moka.service;

import com.mylong.moka.dto.ProductRequest;
import com.mylong.moka.dto.ProductResponse;
import com.mylong.moka.exception.BusinessException;
import com.mylong.moka.exception.ResourceNotFoundException;
import com.mylong.moka.model.Category;
import com.mylong.moka.model.Product;
import com.mylong.moka.repository.OrderItemRepository;
import com.mylong.moka.repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryService categoryService;
    private final OrderItemRepository orderItemRepository;

    public ProductService(
            ProductRepository productRepository,
            CategoryService categoryService,
            OrderItemRepository orderItemRepository) {
        this.productRepository = productRepository;
        this.categoryService = categoryService;
        this.orderItemRepository = orderItemRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> findAll() {
        return productRepository.findAllWithCategory().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> findByCategoryId(Long categoryId) {
        categoryService.getEntity(categoryId);
        return productRepository.findByCategoryIdWithCategory(categoryId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse findById(Long id) {
        Product product = productRepository.findByIdWithCategory(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado con ID: " + id));
        return toResponse(product);
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> searchByKeyword(String keyword) {
        String clean = keyword == null ? "" : keyword.trim();
        return productRepository.searchByKeywordJPQL(clean).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public ProductResponse create(ProductRequest req) {
        Category category = categoryService.getEntity(req.categoryId());
        Product product = new Product(
                req.name().trim(),
                req.price(),
                req.image().trim(),
                req.alt().trim(),
                category
        );
        return toResponse(productRepository.save(product));
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest req) {
        Product product = getEntity(id);
        Category category = categoryService.getEntity(req.categoryId());

        product.setName(req.name().trim());
        product.setPrice(req.price());
        product.setImage(req.image().trim());
        product.setAlt(req.alt().trim());
        product.setCategory(category);

        return toResponse(productRepository.save(product));
    }

    @Transactional
    public void delete(Long id) {
        Product product = getEntity(id);
        if (orderItemRepository.existsByProductId(id)) {
            throw new BusinessException(
                    "No puedes eliminar un producto que tiene pedidos asociados",
                    HttpStatus.CONFLICT
            );
        }
        productRepository.delete(product);
    }

    @Transactional(readOnly = true)
    public Product getEntity(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Producto no encontrado con ID: " + id));
    }

    public ProductResponse toResponse(Product p) {
        return new ProductResponse(
                p.getId(),
                p.getName(),
                p.getPrice(),
                p.getImage(),
                p.getAlt(),
                categoryService.toResponse(p.getCategory())
        );
    }
}