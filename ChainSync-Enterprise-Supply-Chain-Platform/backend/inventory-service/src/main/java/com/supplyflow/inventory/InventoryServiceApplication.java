package com.supplyflow.inventory;

import com.supplyflow.inventory.entity.Inventory;
import com.supplyflow.inventory.repository.InventoryRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.context.annotation.Bean;

import java.util.List;

/**
 * Inventory tracking microservice.
 * Manages quantities at hand, stock transfer rules, reorder configurations,
 * and maintains transaction timelines for audit logs.
 */
@SpringBootApplication
@EnableFeignClients
public class InventoryServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(InventoryServiceApplication.class, args);
    }

    @Bean
    public CommandLineRunner seedInventory(InventoryRepository inventoryRepository) {
        return args -> {
            if (inventoryRepository.count() > 0) {
                System.out.println("SEEDER: Inventory already seeded — skipping.");
                return;
            }

            System.out.println("--------------------------------------------------");
            System.out.println("INVENTORY SEEDER: Seeding inventory records...");
            System.out.println("--------------------------------------------------");

            List<Inventory> records = List.of(
                // Delhi Warehouse (warehouseId=1)
                Inventory.builder().productId(1L).warehouseId(1L).quantity(145).reorderPoint(50).status("IN_STOCK").build(),
                Inventory.builder().productId(2L).warehouseId(1L).quantity(38).reorderPoint(40).status("LOW_STOCK").build(),
                Inventory.builder().productId(7L).warehouseId(1L).quantity(62).reorderPoint(20).status("IN_STOCK").build(),

                // Mumbai Warehouse (warehouseId=2)
                Inventory.builder().productId(3L).warehouseId(2L).quantity(89).reorderPoint(30).status("IN_STOCK").build(),
                Inventory.builder().productId(4L).warehouseId(2L).quantity(54).reorderPoint(25).status("IN_STOCK").build(),
                Inventory.builder().productId(5L).warehouseId(2L).quantity(210).reorderPoint(50).status("IN_STOCK").build(),

                // Bangalore Warehouse (warehouseId=3)
                Inventory.builder().productId(6L).warehouseId(3L).quantity(18).reorderPoint(30).status("LOW_STOCK").build(),
                Inventory.builder().productId(1L).warehouseId(3L).quantity(72).reorderPoint(40).status("IN_STOCK").build(),

                // Chennai Warehouse (warehouseId=4)
                Inventory.builder().productId(2L).warehouseId(4L).quantity(95).reorderPoint(35).status("IN_STOCK").build()
            );

            inventoryRepository.saveAll(records);
            System.out.println("INVENTORY SEEDER: Successfully seeded " + records.size() + " inventory records.");
            System.out.println("--------------------------------------------------");
        };
    }
}
