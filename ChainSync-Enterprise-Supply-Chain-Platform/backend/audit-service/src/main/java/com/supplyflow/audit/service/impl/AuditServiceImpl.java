package com.supplyflow.audit.service.impl;

import com.supplyflow.audit.entity.AuditLog;
import com.supplyflow.audit.repository.AuditLogRepository;
import com.supplyflow.audit.service.AuditService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuditServiceImpl implements AuditService {

    private final AuditLogRepository auditLogRepository;

    @Override
    public AuditLog logAction(AuditLog auditLog) {
        log.info("Recording audit log for user: {} - Action: {}", auditLog.getUserEmail(), auditLog.getAction());
        if (auditLog.getTimestamp() == null) {
            auditLog.setTimestamp(LocalDateTime.now());
        }
        return auditLogRepository.save(auditLog);
    }

    @Override
    public List<AuditLog> getLogsByUser(String email) {
        log.info("Fetching audit logs for user email: {}", email);
        return auditLogRepository.findByUserEmailOrderByTimestampDesc(email);
    }

    @Override
    public List<AuditLog> getLogsByResource(String resource) {
        log.info("Fetching audit logs for resource type: {}", resource);
        return auditLogRepository.findByResourceOrderByTimestampDesc(resource);
    }

    @Override
    public List<AuditLog> getAllLogs() {
        log.info("Fetching all audit logs");
        // Sort manually by timestamp desc if not sorting in repository, but Jpa/Mongo Repository has Sort:
        return auditLogRepository.findAll(org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "timestamp"));
    }
}
