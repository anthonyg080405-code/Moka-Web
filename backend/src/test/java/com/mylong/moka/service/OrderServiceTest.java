package com.mylong.moka.service;

import com.mylong.moka.dto.OrderItemRequest;
import com.mylong.moka.dto.OrderRequest;
import com.mylong.moka.dto.OrderResponse;
import com.mylong.moka.exception.BusinessException;
import com.mylong.moka.model.*;
import com.mylong.moka.repository.OrderRepository;
import com.mylong.moka.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private ProductService productService;

    @InjectMocks
    private OrderService orderService;

    @Test
    void shouldMergeDuplicateProductsAndComputeTotalFromDatabase() {
        User user = new User("cliente", "hash", Role.USER);
        Category cat = new Category("Cafés", "bi-cup", "icono");
        Product moka = new Product("Café Moka", new BigDecimal("12.50"), "/images/Coffe.png", "Moka", cat);
        moka.setId(1L);

        when(userRepository.findByUsernameIgnoreCase("cliente")).thenReturn(Optional.of(user));
        when(productService.getEntity(1L)).thenReturn(moka);
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        OrderRequest request = new OrderRequest(
                List.of(new OrderItemRequest(1L, 2), new OrderItemRequest(1L, 3)),
                "Sin azúcar"
        );

        OrderResponse response = orderService.createOrder("cliente", request);

        assertEquals(1, response.items().size());
        assertEquals(5, response.items().get(0).quantity());
        assertEquals(new BigDecimal("62.50"), response.total());
        assertEquals("Sin azúcar", response.notes());
        assertEquals(OrderStatus.PENDIENTE, response.status());
    }

    @Test
    void shouldRejectOrderWhenMergedQuantityExceedsLimit() {
        User user = new User("cliente", "hash", Role.USER);
        when(userRepository.findByUsernameIgnoreCase("cliente")).thenReturn(Optional.of(user));

        OrderRequest request = new OrderRequest(
                List.of(new OrderItemRequest(1L, 60), new OrderItemRequest(1L, 50)),
                ""
        );

        assertThrows(BusinessException.class, () -> orderService.createOrder("cliente", request));
    }

    @Test
    void shouldDenyAccessToAnotherUsersOrder() {
        User owner = new User("juan", "hash", Role.USER);
        Order order = new Order();
        order.setUser(owner);
        order.setTotal(new BigDecimal("20.00"));

        when(orderRepository.findWithDetailsById(5L)).thenReturn(Optional.of(order));

        assertThrows(AccessDeniedException.class,
                () -> orderService.findByIdForUser(5L, "pedro", false));

        OrderResponse adminView = orderService.findByIdForUser(5L, "admin", true);
        assertEquals("juan", adminView.username());
    }
}