package com.supplyflow.auth.service.impl;

import com.supplyflow.auth.dto.*;
import com.supplyflow.auth.entity.User;
import com.supplyflow.auth.repository.UserRepository;
import com.supplyflow.auth.service.AuthService;
import com.supplyflow.auth.util.JwtUtils;
import com.supplyflow.common.exception.BadRequestException;
import com.supplyflow.common.exception.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Random;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;
    private final StringRedisTemplate redisTemplate;

    @Value("${jwt.refresh-expiration}")
    private long refreshExpiration;

    private static final String REDIS_REFRESH_PREFIX = "refresh_token:";
    private final Random random = new Random();

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        log.info("Registering new user with email: {}", request.getEmail());
        
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new BadRequestException("Email is already registered");
        }

        User user = User.builder()
            .email(request.getEmail())
            .password(passwordEncoder.encode(request.getPassword()))
            .firstName(request.getFirstName())
            .lastName(request.getLastName())
            .role(request.getRole())
            .active(true)
            .build();

        userRepository.save(user);

        String accessToken = jwtUtils.generateToken(user.getEmail(), user.getRole().name());
        String refreshToken = jwtUtils.generateRefreshToken(user.getEmail());

        // Cache refresh token in Redis
        cacheRefreshToken(refreshToken, user.getEmail());

        return AuthResponse.builder()
            .accessToken(accessToken)
            .refreshToken(refreshToken)
            .email(user.getEmail())
            .role(user.getRole())
            .build();
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        log.info("User login attempt: {}", request.getEmail());

        User user = userRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new BadRequestException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new BadRequestException("Invalid email or password");
        }

        if (!user.isActive()) {
            throw new BadRequestException("User account is deactivated");
        }

        String accessToken = jwtUtils.generateToken(user.getEmail(), user.getRole().name());
        String refreshToken = jwtUtils.generateRefreshToken(user.getEmail());

        cacheRefreshToken(refreshToken, user.getEmail());

        return AuthResponse.builder()
            .accessToken(accessToken)
            .refreshToken(refreshToken)
            .email(user.getEmail())
            .role(user.getRole())
            .build();
    }

    @Override
    @Transactional
    public AuthResponse refresh(RefreshTokenRequest request) {
        String oldRefreshToken = request.getRefreshToken();
        log.info("Request to refresh tokens");

        String email = redisTemplate.opsForValue().get(REDIS_REFRESH_PREFIX + oldRefreshToken);
        if (email == null) {
            throw new BadRequestException("Invalid or expired refresh token");
        }

        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new EntityNotFoundException("User not found"));

        if (!user.isActive()) {
            throw new BadRequestException("User account is deactivated");
        }

        // Token Rotation: Generate new access & refresh tokens
        String newAccessToken = jwtUtils.generateToken(user.getEmail(), user.getRole().name());
        String newRefreshToken = jwtUtils.generateRefreshToken(user.getEmail());

        // Evict old token and cache new one
        redisTemplate.delete(REDIS_REFRESH_PREFIX + oldRefreshToken);
        cacheRefreshToken(newRefreshToken, user.getEmail());

        return AuthResponse.builder()
            .accessToken(newAccessToken)
            .refreshToken(newRefreshToken)
            .email(user.getEmail())
            .role(user.getRole())
            .build();
    }

    @Override
    @Transactional
    public void requestPasswordReset(String email) {
        log.info("Password reset request received for: {}", email);
        
        // Prevent email enumeration: return silently if user does not exist
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            log.warn("Password reset requested for non-existent email: {}", email);
            return;
        }

        // Generate 6-digit OTP
        String otp = String.format("%06d", random.nextInt(999999));
        user.setOtp(otp);
        user.setOtpExpiry(LocalDateTime.now().plusMinutes(10)); // wait, addMinutes is not a method on LocalDateTime, it is plusMinutes(10)
        
        userRepository.save(user);

        // In a real system, send email. For interview/mock demo purposes, log to standard console.
        log.info("--------------------------------------------------");
        log.info("EMAIL OTP FOR RESET: [ {} ] Sent to: {}", otp, email);
        log.info("--------------------------------------------------");
    }

    @Override
    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        log.info("Attempting password reset for: {}", request.getEmail());

        User user = userRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new BadRequestException("Invalid request"));

        if (user.getOtp() == null || !user.getOtp().equals(request.getOtp())) {
            throw new BadRequestException("Invalid OTP code");
        }

        if (user.getOtpExpiry() == null || user.getOtpExpiry().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("OTP code has expired");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setOtp(null);
        user.setOtpExpiry(null);

        userRepository.save(user);
        log.info("Password reset successful for user: {}", request.getEmail());
    }

    private void cacheRefreshToken(String token, String email) {
        redisTemplate.opsForValue().set(
            REDIS_REFRESH_PREFIX + token,
            email,
            refreshExpiration,
            TimeUnit.MILLISECONDS
        );
    }
}
