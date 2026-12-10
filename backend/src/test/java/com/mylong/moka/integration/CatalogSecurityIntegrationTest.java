package com.mylong.moka.integration;

import com.mylong.moka.dto.AuthResponse;
import com.mylong.moka.dto.CategoryRequest;
import com.mylong.moka.dto.CategoryResponse;
import com.mylong.moka.dto.LoginRequest;
import com.mylong.moka.dto.ProductRequest;
import com.mylong.moka.dto.ProductResponse;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class CatalogSecurityIntegrationTest {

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
    private String userToken;

    @BeforeEach
    void setUp() throws Exception {
        orderRepository.deleteAll();
        productRepository.deleteAll();
        categoryRepository.deleteAll();
        userRepository.deleteAll();

        userRepository.save(new User("admin", passwordEncoder.encode("Admin1234!"), Role.ADMIN));
        userRepository.save(new User("cliente", passwordEncoder.encode("Cliente1234!"), Role.USER));

        adminToken = obtainToken("admin", "Admin1234!");
        userToken = obtainToken("cliente", "Cliente1234!");
    }

    @Test
    void shouldEnforce401And403AndCompleteAdminCrudLifecycle() throws Exception {
        CategoryRequest catReq = new CategoryRequest("Cafés", "bi-cup-hot", "icono-cafes");

        // Sin token -> 401
        mockMvc.perform(post("/api/categories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(catReq)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));

        // Con rol USER -> 403
        mockMvc.perform(post("/api/categories")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(catReq)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));

        // Con rol ADMIN -> POST categoría (201)
        MvcResult catResult = mockMvc.perform(post("/api/categories")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(catReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Cafés"))
                .andReturn();

        CategoryResponse category = jsonMapper.readValue(
                catResult.getResponse().getContentAsString(), CategoryResponse.class);

        // Con rol ADMIN -> POST producto (201)
        ProductRequest prodReq = new ProductRequest(
                "Café Moka", new BigDecimal("12.00"), "/images/Coffe.png", "Café Moka", category.id());
        MvcResult prodResult = mockMvc.perform(post("/api/products")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(prodReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Café Moka"))
                .andReturn();

        ProductResponse product = jsonMapper.readValue(
                prodResult.getResponse().getContentAsString(), ProductResponse.class);

        // Consulta pública GET sin token -> 200
        mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Café Moka"));

        mockMvc.perform(get("/api/products").param("categoryId", category.id().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].category.id").value(category.id()));

        mockMvc.perform(get("/api/products/search").param("keyword", "moka"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(product.id()));

        // No se puede eliminar categoría con productos -> 409 Conflict
        mockMvc.perform(delete("/api/categories/" + category.id())
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));

        // PUT producto -> 200
        ProductRequest updatedReq = new ProductRequest(
                "Café Moka Doble", new BigDecimal("15.00"), "/images/Coffe.png", "Moka Doble", category.id());
        mockMvc.perform(put("/api/products/" + product.id())
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(updatedReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Café Moka Doble"))
                .andExpect(jsonPath("$.price").value(15.00));

        // DELETE producto -> 204, luego DELETE categoría -> 204
        mockMvc.perform(delete("/api/products/" + product.id())
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());

        mockMvc.perform(delete("/api/categories/" + category.id())
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());

        // GET producto borrado -> 404
        mockMvc.perform(get("/api/products/" + product.id()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void shouldHandleInvalidTypeAndMethodNotAllowedGracefully() throws Exception {
        mockMvc.perform(get("/api/products/no-es-numero"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));

        mockMvc.perform(post("/api/products/1")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(jsonPath("$.status").value(405));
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