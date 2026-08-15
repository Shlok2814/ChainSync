package com.supplyflow.user.service.impl;

import com.supplyflow.common.dto.UserDto;
import com.supplyflow.common.exception.EntityNotFoundException;
import com.supplyflow.user.entity.LoginHistory;
import com.supplyflow.user.entity.User;
import com.supplyflow.user.repository.LoginHistoryRepository;
import com.supplyflow.user.repository.UserRepository;
import com.supplyflow.user.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final LoginHistoryRepository loginHistoryRepository;

    @Override
    @Transactional(readOnly = true)
    public UserDto getProfile(String email) {
        log.info("Fetching profile for: {}", email);
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new EntityNotFoundException("User not found with email: " + email));
        
        return mapToDto(user);
    }

    @Override
    @Transactional
    public UserDto updateProfile(String email, UserDto updateDto) {
        log.info("Updating profile details for user: {}", email);
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new EntityNotFoundException("User not found with email: " + email));

        user.setFirstName(updateDto.getFirstName());
        user.setLastName(updateDto.getLastName());
        
        User updatedUser = userRepository.save(user);
        return mapToDto(updatedUser);
    }

    @Override
    @Transactional
    public void logLogin(String email, String ip, String userAgent, boolean success) {
        log.info("Logging login attempt for email: {} - Success: {}", email, success);
        LoginHistory history = LoginHistory.builder()
            .email(email)
            .ipAddress(ip)
            .userAgent(userAgent)
            .status(success ? "SUCCESS" : "FAILED")
            .build();
        
        loginHistoryRepository.save(history);
    }

    @Override
    @Transactional(readOnly = true)
    public List<LoginHistory> getLoginHistory(String email) {
        log.info("Fetching login history for: {}", email);
        return loginHistoryRepository.findByEmailOrderByLoginTimeDesc(email);
    }

    @Override
    @Transactional
    public void toggleUserStatus(Long userId, boolean active) {
        log.info("SuperAdmin action: setting active status of userId {} to {}", userId, active);
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new EntityNotFoundException("User not found with ID: " + userId));
        
        user.setActive(active);
        userRepository.save(user);
    }

    private UserDto mapToDto(User user) {
        return UserDto.builder()
            .id(user.getId())
            .email(user.getEmail())
            .firstName(user.getFirstName())
            .lastName(user.getLastName())
            .role(user.getRole())
            .active(user.isActive())
            .build();
    }
}
