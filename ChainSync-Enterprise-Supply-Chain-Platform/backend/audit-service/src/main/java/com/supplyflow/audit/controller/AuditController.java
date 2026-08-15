package com.supplyflow.audit.controller;

import com.supplyflow.audit.entity.AuditLog;
import com.supplyflow.audit.service.AuditService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/audit")
@RequiredArgsConstructor
@Slf4j
public class AuditController {

    private final AuditService auditService;

    @PostMapping
    public ResponseEntity<AuditLog> logAction(@Valid @RequestBody AuditLog logData) {
        log.info("REST request to record action: {} on resource: {}", logData.getAction(), logData.getResource());
        AuditLog recorded = auditService.logAction(logData);
        return new ResponseEntity<>(recorded, HttpStatus.CREATED);
    }

    @GetMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<AuditLog>> getAllAuditLogs() {
        log.info("REST admin request to fetch all audit logs");
        return ResponseEntity.ok(auditService.getAllLogs());
    }

    @GetMapping("/user")
    public ResponseEntity<List<AuditLog>> getMyAuditLogs(@AuthenticationPrincipal String email) {
        log.info("REST request to fetch personal audit logs for: {}", email);
        return ResponseEntity.ok(auditService.getLogsByUser(email));
    }

    @GetMapping("/user/{email}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<AuditLog>> getUserAuditLogs(@PathVariable String email) {
        log.info("REST admin request to fetch audit logs for: {}", email);
        return ResponseEntity.ok(auditService.getLogsByUser(email));
    }

    @GetMapping("/resource/{resource}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_MANAGER', 'SALES_MANAGER', 'PURCHASE_MANAGER')")
    public ResponseEntity<List<AuditLog>> getResourceAuditLogs(@PathVariable String resource) {
        log.info("REST request to fetch audit logs for resource: {}", resource);
        return ResponseEntity.ok(auditService.getLogsByResource(resource));
    }
}
