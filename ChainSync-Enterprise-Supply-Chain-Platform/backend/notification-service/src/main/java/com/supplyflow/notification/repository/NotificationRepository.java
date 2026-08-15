package com.supplyflow.notification.repository;

import com.supplyflow.notification.entity.Notification;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends MongoRepository<Notification, String> {
    List<Notification> findByRecipientOrderByTimestampDesc(String recipient);
    List<Notification> findByRecipientAndIsReadOrderByTimestampDesc(String recipient, boolean isRead);
}
