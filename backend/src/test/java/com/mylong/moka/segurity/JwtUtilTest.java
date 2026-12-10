package com.mylong.moka.segurity;

import org.junit.jupiter.api.Test;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import com.mylong.moka.security.JwtUtil;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;

class JwtUtilTest {

    private static final String SECRET = "bW9rYS1qdWd1ZXJpYS1jYWZlLXNlY3JldC1rZXktMjAyNi11dHAtcHJveWVjdG8=";

    @Test
    void shouldGenerateAndValidateToken() {
        JwtUtil jwtUtil = new JwtUtil(SECRET, 3_600_000L);
        UserDetails user = new User("cliente", "hash", List.of(new SimpleGrantedAuthority("ROLE_USER")));

        String token = jwtUtil.generateToken(user, "USER");

        assertEquals("cliente", jwtUtil.extractUsername(token));
        assertEquals("USER", jwtUtil.extractRole(token));
        assertTrue(jwtUtil.isTokenValid(token, user));
    }

    @Test
    void shouldRejectExpiredToken() {
        JwtUtil jwtUtil = new JwtUtil(SECRET, -1000L);
        UserDetails user = new User("cliente", "hash", List.of(new SimpleGrantedAuthority("ROLE_USER")));

        String token = jwtUtil.generateToken(user, "USER");

        assertFalse(jwtUtil.isTokenValid(token, user));
    }

    @Test
    void shouldRejectTamperedToken() {
        JwtUtil jwtUtil = new JwtUtil(SECRET, 3_600_000L);
        UserDetails user = new User("cliente", "hash", List.of(new SimpleGrantedAuthority("ROLE_USER")));

        String token = jwtUtil.generateToken(user, "USER");
        String tampered = token.substring(0, token.length() - 4) + "XXXX";

        assertFalse(jwtUtil.isTokenValid(tampered, user));
    }
}