package com.supplyflow.analytics.controller;

import com.supplyflow.analytics.dto.DashboardReport;
import com.supplyflow.analytics.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/analytics")
@RequiredArgsConstructor
@Slf4j
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/dashboard")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_MANAGER', 'SALES_MANAGER', 'PURCHASE_MANAGER', 'VIEWER')")
    public ResponseEntity<DashboardReport> getDashboardReport() {
        log.info("REST request to compile Unified Executive Dashboard report telemetry");
        return ResponseEntity.ok(analyticsService.getDashboardReport());
    }
}
