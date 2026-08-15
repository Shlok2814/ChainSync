package com.supplyflow.user.controller;

import com.supplyflow.common.dto.UserDto;
import com.supplyflow.user.entity.LoginHistory;
import com.supplyflow.user.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
@Slf4j
public class UserController {

    private final UserService userService;

    @GetMapping("/profile")
    public ResponseEntity<UserDto> getProfile(@AuthenticationPrincipal String email) {
        log.info("REST request to fetch profile for user: {}", email);
        UserDto profile = userService.getProfile(email);
        return ResponseEntity.ok(profile);
    }

    @PutMapping("/profile")
    public ResponseEntity<UserDto> updateProfile(
            @AuthenticationPrincipal String email,
            @RequestBody UserDto updateDto) {
        log.info("REST request to update profile for user: {}", email);
        UserDto updated = userService.updateProfile(email, updateDto);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/history")
    public ResponseEntity<List<LoginHistory>> getLoginHistory(@AuthenticationPrincipal String email) {
        log.info("REST request to fetch login history for user: {}", email);
        List<LoginHistory> history = userService.getLoginHistory(email);
        return ResponseEntity.ok(history);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<Void> toggleUserStatus(
            @PathVariable Long id,
            @RequestParam boolean active) {
        log.info("REST admin request to toggle status of user ID: {} to active={}", id, active);
        userService.toggleUserStatus(id, active);
        return ResponseEntity.ok().build();
    }
}
