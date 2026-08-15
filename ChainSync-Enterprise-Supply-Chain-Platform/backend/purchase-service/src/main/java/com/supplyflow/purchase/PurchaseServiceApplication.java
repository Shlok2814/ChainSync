package com.supplyflow.purchase;

import com.supplyflow.purchase.entity.PurchaseOrder;
import com.supplyflow.purchase.entity.PurchaseOrderItem;
import com.supplyflow.purchase.repository.PurchaseOrderRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.context.annotation.Bean;

import java.math.BigDecimal;
import java.util.List;

/**
 * Purchase microservice manages procurement, Purchase Orders, approval limits,
 * invoicing, tax distributions, and replenishments.
 */
@SpringBootApplication
@EnableFeignClients
public class PurchaseServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(PurchaseServiceApplication.class, args);
    }

    @Bean
    public CommandLineRunner seedPurchaseOrders(PurchaseOrderRepository purchaseOrderRepository) {
        return args -> {
            if (purchaseOrderRepository.count() > 0) {
                System.out.println("SEEDER: Purchase orders already seeded — skipping.");
                return;
            }

            System.out.println("--------------------------------------------------");
            System.out.println("PURCHASE SEEDER: Seeding purchase orders...");
            System.out.println("--------------------------------------------------");

            // PO-2025-001: Samsung (supplierId=1) → Delhi Warehouse (warehouseId=1) — RECEIVED
            PurchaseOrder po1 = PurchaseOrder.builder()
                .supplierId(1L).warehouseId(1L).status("RECEIVED")
                .subTotal(new BigDecimal("29100000"))
                .taxAmount(new BigDecimal("5238000"))
                .totalAmount(new BigDecimal("34338000"))
                .approvedBy("superadmin@supplyflow.com")
                .items(List.of(
                    PurchaseOrderItem.builder().productId(1L).quantity(200).unitPrice(new BigDecimal("98000")).build(),
                    PurchaseOrderItem.builder().productId(7L).quantity(100).unitPrice(new BigDecimal("95000")).build()
                )).build();

            // PO-2025-002: Apple (supplierId=2) → Mumbai Warehouse (warehouseId=2) — APPROVED
            PurchaseOrder po2 = PurchaseOrder.builder()
                .supplierId(2L).warehouseId(2L).status("APPROVED")
                .subTotal(new BigDecimal("23480000"))
                .taxAmount(new BigDecimal("4226400"))
                .totalAmount(new BigDecimal("27706400"))
                .approvedBy("superadmin@supplyflow.com")
                .items(List.of(
                    PurchaseOrderItem.builder().productId(3L).quantity(100).unitPrice(new BigDecimal("140000")).build(),
                    PurchaseOrderItem.builder().productId(4L).quantity(60).unitPrice(new BigDecimal("158000")).build()
                )).build();

            // PO-2026-001: Sony (supplierId=5) → Mumbai Warehouse (warehouseId=2) — PENDING
            PurchaseOrder po3 = PurchaseOrder.builder()
                .supplierId(5L).warehouseId(2L).status("PENDING")
                .subTotal(new BigDecimal("6000000"))
                .taxAmount(new BigDecimal("1080000"))
                .totalAmount(new BigDecimal("7080000"))
                .items(List.of(
                    PurchaseOrderItem.builder().productId(5L).quantity(300).unitPrice(new BigDecimal("20000")).build()
                )).build();

            // PO-2026-002: Logitech (supplierId=4) → Bangalore Warehouse (warehouseId=3) — PENDING
            PurchaseOrder po4 = PurchaseOrder.builder()
                .supplierId(4L).warehouseId(3L).status("PENDING")
                .subTotal(new BigDecimal("3250000"))
                .taxAmount(new BigDecimal("585000"))
                .totalAmount(new BigDecimal("3835000"))
                .items(List.of(
                    PurchaseOrderItem.builder().productId(6L).quantity(500).unitPrice(new BigDecimal("6500")).build()
                )).build();

            purchaseOrderRepository.saveAll(List.of(po1, po2, po3, po4));
            System.out.println("PURCHASE SEEDER: Successfully seeded 4 purchase orders.");
            System.out.println("--------------------------------------------------");
        };
    }
}
