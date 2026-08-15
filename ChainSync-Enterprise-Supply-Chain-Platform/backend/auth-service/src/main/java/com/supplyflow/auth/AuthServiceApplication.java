package com.supplyflow.auth;

import com.supplyflow.auth.entity.User;
import com.supplyflow.auth.repository.UserRepository;
import com.supplyflow.common.dto.UserRole;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Authentication microservice handles user registration, authentication, JWT token generation,
 * refresh tokens management, password resets, and OTP confirmations.
 */
@SpringBootApplication(exclude = {UserDetailsServiceAutoConfiguration.class})
public class AuthServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(AuthServiceApplication.class, args);
    }

    @Bean
    public CommandLineRunner databaseSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            String adminEmail = "superadmin@supplyflow.com";
            if (userRepository.findByEmail(adminEmail).isEmpty()) {
                User superAdmin = User.builder()
                    .email(adminEmail)
                    .password(passwordEncoder.encode("admin123"))
                    .firstName("Super")
                    .lastName("Admin")
                    .role(UserRole.SUPER_ADMIN)
                    .active(true)
                    .build();
                userRepository.save(superAdmin);
                System.out.println("--------------------------------------------------");
                System.out.println("DATABASE SEEDER: Created default Super Admin account: " + adminEmail);
                System.out.println("--------------------------------------------------");
            }
        };
    }
}
