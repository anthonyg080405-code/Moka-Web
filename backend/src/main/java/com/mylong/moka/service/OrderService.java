package com.mylong.moka.service;

import com.mylong.moka.dto.OrderItemRequest;
import com.mylong.moka.dto.OrderItemResponse;
import com.mylong.moka.dto.OrderRequest;
import com.mylong.moka.dto.OrderResponse;
import com.mylong.moka.exception.BusinessException;
import com.mylong.moka.exception.ResourceNotFoundException;
import com.mylong.moka.model.Order;
import com.mylong.moka.model.OrderItem;
import com.mylong.moka.model.OrderStatus;
import com.mylong.moka.model.Product;
import com.mylong.moka.model.User;
import com.mylong.moka.repository.OrderRepository;
import com.mylong.moka.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class OrderService {

    private static final int MAX_QUANTITY_PER_PRODUCT = 100;

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ProductService productService;

    public OrderService(
            OrderRepository orderRepository,
            UserRepository userRepository,
            ProductService productService) {
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.productService = productService;
    }

    @Transactional(rollbackFor = Exception.class)
    public OrderResponse createOrder(String username, OrderRequest request) {
        User user = userRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        Map<Long, Integer> mergedItems = new LinkedHashMap<>();
        for (OrderItemRequest itemReq : request.items()) {
            mergedItems.merge(itemReq.productId(), itemReq.quantity(), (existing, added) -> {
                int sum = existing + added;
                if (sum > MAX_QUANTITY_PER_PRODUCT) {
                    throw new BusinessException(
                            "La cantidad total por producto no puede superar " + MAX_QUANTITY_PER_PRODUCT + " unidades",
                            HttpStatus.BAD_REQUEST
                    );
                }
                return sum;
            });
        }

        Order order = new Order();
        order.setUser(user);
        order.setNotes(request.notes() != null ? request.notes().trim() : "");

        BigDecimal total = BigDecimal.ZERO;
        for (Map.Entry<Long, Integer> entry : mergedItems.entrySet()) {
            Product product = productService.getEntity(entry.getKey());
            Integer quantity = entry.getValue();
            BigDecimal subtotal = product.getPrice().multiply(BigDecimal.valueOf(quantity));

            OrderItem item = new OrderItem();
            item.setProduct(product);
            item.setProductName(product.getName());
            item.setUnitPrice(product.getPrice());
            item.setQuantity(quantity);
            item.setSubtotal(subtotal);

            order.addItem(item);
            total = total.add(subtotal);
        }

        order.setTotal(total);
        return toResponse(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> findMyOrders(String username) {
        return orderRepository.findByUserUsernameOrderByCreatedAtDesc(username)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse findByIdForUser(Long id, String username, boolean isAdmin) {
        Order order = orderRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido no encontrado con ID: " + id));

        if (!isAdmin && !order.getUser().getUsername().equalsIgnoreCase(username)) {
            throw new AccessDeniedException("No tienes permiso para consultar un pedido de otro usuario");
        }
        return toResponse(order);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> findAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public OrderResponse updateStatus(Long id, OrderStatus status) {
        Order order = orderRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pedido no encontrado con ID: " + id));
        order.setStatus(status);
        return toResponse(orderRepository.save(order));
    }

    private OrderResponse toResponse(Order o) {
        List<OrderItemResponse> itemResponses = o.getItems().stream()
                .map(i -> new OrderItemResponse(
                        i.getProduct().getId(),
                        i.getProductName(),
                        i.getUnitPrice(),
                        i.getQuantity(),
                        i.getSubtotal()
                ))
                .toList();

        return new OrderResponse(
                o.getId(),
                o.getUser().getUsername(),
                o.getTotal(),
                o.getStatus(),
                o.getNotes(),
                o.getCreatedAt(),
                itemResponses
        );
    }
}