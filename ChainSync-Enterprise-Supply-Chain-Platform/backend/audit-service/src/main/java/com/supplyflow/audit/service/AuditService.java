package com.supplyflow.audit.service;

import com.supplyflow.audit.entity.AuditLog;

import java.util.List;

public interface AuditService {
    AuditLog logAction(AuditLog log);
    List<AuditLog> getLogsByUser(String email);
    List<AuditLog> getLogsByResource(String resource);
    List<AuditLog> getAllLogs();
}
