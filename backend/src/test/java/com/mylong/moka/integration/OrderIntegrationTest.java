package com.mylong.moka.integration;

import com.mylong.moka.dto.AuthResponse;
import com.mylong.moka.dto.LoginRequest;
import com.mylong.moka.dto.OrderItemRequest;
import com.mylong.moka.dto.OrderRequest;
import com.mylong.moka.dto.OrderResponse;
import com.mylong.moka.dto.OrderStatusUpdateRequest;
import com.mylong.moka.model.Category;
import com.mylong.moka.model.OrderStatus;
import com.mylong.moka.model.Product;
import com.mylong.moka.model.Role;
import com.mylong.moka.model.User;
import com.mylong.moka.repository.CategoryRepository;
import com.mylong.moka.repository.OrderRepository;
import com.mylong.moka.repository.ProductRepository;
import com.mylong.moka.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.json.JsonMapper;
import java.math.BigDecimal;
import java.util.List;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class OrderIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JsonMapper jsonMapper;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private UserRepository userRepository;

    private String adminToken;
    private String cliente1Token;
    private String cliente2Token;
    private Product savedProduct;

    @BeforeEach
    void setUp() throws Exception {
        orderRepository.deleteAll();
        productRepository.deleteAll();
        categoryRepository.deleteAll();
        userRepository.deleteAll();

        userRepository.save(new User("admin", passwordEncoder.encode("Admin1234!"), Role.ADMIN));
        userRepository.save(new User("cliente1", passwordEncoder.encode("Cliente1234!"), Role.USER));
        userRepository.save(new User("cliente2", passwordEncoder.encode("Cliente1234!"), Role.USER));

        Category cat = categoryRepository.save(new Category("Cafés", "bi-cup-hot", "icono-cafes"));
        savedProduct = productRepository.save(
                new Product("Café Moka", new BigDecimal("12.50"), "/images/Coffe.png", "Café Moka", cat));

        adminToken = obtainToken("admin", "Admin1234!");
        cliente1Token = obtainToken("cliente1", "Cliente1234!");
        cliente2Token = obtainToken("cliente2", "Cliente1234!");
    }

    @Test
    void shouldHandleFullOrderFlowWithRoleAndOwnershipSecurity() throws Exception {
        OrderRequest orderRequest = new OrderRequest(
                List.of(new OrderItemRequest(savedProduct.getId(), 3)),
                "Para llevar"
        );

        // Anónimo -> 401
        mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(orderRequest)))
                .andExpect(status().isUnauthorized());

        // Cliente 1 crea pedido -> 201
        MvcResult createResult = mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + cliente1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(orderRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.username").value("cliente1"))
                .andExpect(jsonPath("$.total").value(37.50))
                .andExpect(jsonPath("$.status").value("PENDIENTE"))
                .andReturn();

        OrderResponse created = jsonMapper.readValue(
                createResult.getResponse().getContentAsString(), OrderResponse.class);

        // Cliente 1 consulta sus pedidos -> 200
        mockMvc.perform(get("/api/orders/my-orders")
                        .header("Authorization", "Bearer " + cliente1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(created.id()));

        // Cliente 2 intenta ver pedido ajeno -> 403
        mockMvc.perform(get("/api/orders/" + created.id())
                        .header("Authorization", "Bearer " + cliente2Token))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));

        // Cliente 1 intenta listar todos los pedidos -> 403
        mockMvc.perform(get("/api/orders")
                        .header("Authorization", "Bearer " + cliente1Token))
                .andExpect(status().isForbidden());

        // Cliente 1 intenta cambiar estado -> 403
        OrderStatusUpdateRequest statusReq = new OrderStatusUpdateRequest(OrderStatus.EN_PREPARACION);
        mockMvc.perform(patch("/api/orders/" + created.id() + "/status")
                        .header("Authorization", "Bearer " + cliente1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(statusReq)))
                .andExpect(status().isForbidden());

        // Admin lista todos los pedidos -> 200
        mockMvc.perform(get("/api/orders")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(created.id()));

        // Admin actualiza estado -> 200
        mockMvc.perform(patch("/api/orders/" + created.id() + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(statusReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("EN_PREPARACION"));

        // Admin intenta borrar un producto con pedidos asociados -> 409 Conflict
        mockMvc.perform(delete("/api/products/" + savedProduct.getId())
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));
    }

    private String obtainToken(String username, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(new LoginRequest(username, password))))
                .andExpect(status().isOk())
                .andReturn();

        return jsonMapper.readValue(result.getResponse().getContentAsString(), AuthResponse.class).token();
    }
}