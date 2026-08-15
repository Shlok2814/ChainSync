package com.supplyflow.notification.controller;

import com.supplyflow.notification.entity.Notification;
import com.supplyflow.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
@Slf4j
public class NotificationController {

    private final NotificationService notificationService;

    @PostMapping
    public ResponseEntity<Notification> sendNotification(
            @RequestParam String recipient,
            @RequestParam String message,
            @RequestParam String type) {
        log.info("REST request to send alert to: {}", recipient);
        Notification sent = notificationService.sendNotification(recipient, message, type);
        return new ResponseEntity<>(sent, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<Notification>> getMyNotifications(
            @AuthenticationPrincipal String email,
            @RequestParam(defaultValue = "false") boolean onlyUnread) {
        log.info("REST request to fetch alerts list for: {}", email);
        List<Notification> alerts = notificationService.getNotificationsForUser(email, onlyUnread);
        return ResponseEntity.ok(alerts);
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Void> markAsRead(@PathVariable String id) {
        log.info("REST request to mark alert ID: {} as read", id);
        notificationService.markAsRead(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/read-all")
    public ResponseEntity<Void> markAllAsRead(@AuthenticationPrincipal String email) {
        log.info("REST request to mark all alerts as read for: {}", email);
        notificationService.markAllAsRead(email);
        return ResponseEntity.ok().build();
    }
}
