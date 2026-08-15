package com.supplyflow.notification.service.impl;

import com.supplyflow.common.exception.EntityNotFoundException;
import com.supplyflow.notification.entity.Notification;
import com.supplyflow.notification.repository.NotificationRepository;
import com.supplyflow.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Override
    public Notification sendNotification(String recipient, String message, String type) {
        log.info("Sending alert (type={}) to user: {}", type, recipient);

        Notification notification = Notification.builder()
            .recipient(recipient)
            .message(message)
            .type(type)
            .isRead(false)
            .timestamp(LocalDateTime.now())
            .build();

        Notification saved = notificationRepository.save(notification);

        // Broadcast Live STOMP WebSocket notification
        try {
            String destination = "/topic/notifications/" + recipient;
            messagingTemplate.convertAndSend(destination, saved);
            log.info("WebSocket alert broadcast successfully to: {}", destination);
        } catch (Exception e) {
            log.warn("WebSocket broadcast failed for recipient: {} - Error: {}", recipient, e.getMessage());
        }

        // Simulate Email notification logging
        log.info("--------------------------------------------------");
        log.info("MOCK EMAIL TRANSIT SIMULATION to: {}", recipient);
        log.info("ALERT TYPE: [ {} ]", type);
        log.info("ALERT BODY: {}", message);
        log.info("--------------------------------------------------");

        return saved;
    }

    @Override
    public List<Notification> getNotificationsForUser(String recipient, boolean onlyUnread) {
        log.info("Retrieving notifications for user: {} (onlyUnread={})", recipient, onlyUnread);
        if (onlyUnread) {
            return notificationRepository.findByRecipientAndIsReadOrderByTimestampDesc(recipient, false);
        }
        return notificationRepository.findByRecipientOrderByTimestampDesc(recipient);
    }

    @Override
    public void markAsRead(String notificationId) {
        log.info("Marking notification ID: {} as read", notificationId);
        Notification notification = notificationRepository.findById(notificationId)
            .orElseThrow(() -> new EntityNotFoundException("Notification details not found with ID: " + notificationId));
        
        notification.setRead(true);
        notificationRepository.save(notification);
    }

    @Override
    public void markAllAsRead(String recipient) {
        log.info("Marking all notifications as read for: {}", recipient);
        List<Notification> unread = notificationRepository.findByRecipientAndIsReadOrderByTimestampDesc(recipient, false);
        for (Notification notif : unread) {
            notif.setRead(true);
        }
        notificationRepository.saveAll(unread);
    }
}
