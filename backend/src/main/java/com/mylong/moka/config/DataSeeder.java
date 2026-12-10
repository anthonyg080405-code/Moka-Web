package com.mylong.moka.config;

import com.mylong.moka.model.Category;
import com.mylong.moka.model.Product;
import com.mylong.moka.model.Role;
import com.mylong.moka.model.User;
import com.mylong.moka.repository.CategoryRepository;
import com.mylong.moka.repository.ProductRepository;
import com.mylong.moka.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;

@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminUsername;
    private final String adminPassword;
    private final String demoUsername;
    private final String demoPassword;

    public DataSeeder(
            UserRepository userRepository,
            CategoryRepository categoryRepository,
            ProductRepository productRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.seed.admin-username:admin}") String adminUsername,
            @Value("${app.seed.admin-password:}") String adminPassword,
            @Value("${app.seed.user-username:cliente}") String demoUsername,
            @Value("${app.seed.user-password:}") String demoPassword) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminUsername = adminUsername;
        this.adminPassword = adminPassword;
        this.demoUsername = demoUsername;
        this.demoPassword = demoPassword;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedUsers();
        seedCatalog();
    }

    private void seedUsers() {
        if (adminUsername != null && !adminUsername.isBlank()
                && adminPassword != null && !adminPassword.isBlank()
                && !userRepository.existsByUsernameIgnoreCase(adminUsername)) {
            userRepository.save(new User(
                    adminUsername,
                    passwordEncoder.encode(adminPassword),
                    Role.ADMIN
            ));
            log.info("Usuario administrador inicial creado: {}", adminUsername);
        }

        if (demoUsername != null && !demoUsername.isBlank()
                && demoPassword != null && !demoPassword.isBlank()
                && !userRepository.existsByUsernameIgnoreCase(demoUsername)) {
            userRepository.save(new User(
                    demoUsername,
                    passwordEncoder.encode(demoPassword),
                    Role.USER
            ));
            log.info("Usuario cliente inicial creado: {}", demoUsername);
        }
    }

    private void seedCatalog() {
        if (categoryRepository.count() > 0 || productRepository.count() > 0) {
            return;
        }

        Category cafes = categoryRepository.save(new Category("Cafés", "bi-cup-hot-fill", "icono-cafes"));
        Category jugos = categoryRepository.save(new Category("Jugos Naturales", "bi-droplet-fill", "icono-jugos"));
        Category postres = categoryRepository.save(new Category("Postres", "bi-cake2-fill", "icono-postres"));
        Category sanguches = categoryRepository.save(new Category("Sánguches", "bi-egg-fried", "icono-sanguches"));

        productRepository.saveAll(List.of(
                new Product("Café Moka", new BigDecimal("12.00"), "/images/Coffe.png", "Taza de Café Moka artesanal", cafes),
                new Product("Cappuccino Clásico", new BigDecimal("11.00"), "/images/Coffe.png", "Cappuccino espumoso recién preparado", cafes),
                new Product("Jugo de Fresa con Leche", new BigDecimal("10.50"), "/images/Coffe.png", "Vaso de jugo de fresa con leche", jugos),
                new Product("Jugo Surtido Especial", new BigDecimal("11.50"), "/images/Coffe.png", "Jugo surtido de frutas frescas", jugos),
                new Product("Torta de Chocolate", new BigDecimal("14.00"), "/images/Coffe.png", "Porción de torta húmeda de chocolate", postres),
                new Product("Club Sándwich Moka", new BigDecimal("16.50"), "/images/Coffe.png", "Club sándwich tostado con pollo", sanguches)
        ));

        log.info("Catálogo inicial creado: 4 categorías y 6 productos");
    }
}