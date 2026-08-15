package com.supplyflow.notification.service;

import com.supplyflow.notification.entity.Notification;

import java.util.List;

public interface NotificationService {
    Notification sendNotification(String recipient, String message, String type);
    List<Notification> getNotificationsForUser(String recipient, boolean onlyUnread);
    void markAsRead(String notificationId);
    void markAllAsRead(String recipient);
}
