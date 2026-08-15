package com.supplyflow.warehouse;

import com.supplyflow.warehouse.entity.Warehouse;
import com.supplyflow.warehouse.repository.WarehouseRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.context.annotation.Bean;

import java.util.List;

/**
 * Warehouse microservice manages physical warehouse profiles, rack/shelf/bin arrangements,
 * capacity safeguards, and stock movement transfer triggers.
 */
@SpringBootApplication
@EnableFeignClients
public class WarehouseServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(WarehouseServiceApplication.class, args);
    }

    @Bean
    public CommandLineRunner seedWarehouses(WarehouseRepository warehouseRepository) {
        return args -> {
            System.out.println("--------------------------------------------------");
            System.out.println("WAREHOUSE SEEDER: Seeding warehouse facilities...");
            System.out.println("--------------------------------------------------");

            List<Warehouse> warehouses = List.of(
                Warehouse.builder()
                    .name("Delhi Central Warehouse")
                    .location("Connaught Place, New Delhi - 110001")
                    .maxCapacity(5000).currentCapacity(3420).build(),

                Warehouse.builder()
                    .name("Mumbai Distribution Hub")
                    .location("Andheri East, Mumbai - 400069")
                    .maxCapacity(8000).currentCapacity(6150).build(),

                Warehouse.builder()
                    .name("Bangalore Tech Park Store")
                    .location("Whitefield, Bengaluru - 560066")
                    .maxCapacity(4000).currentCapacity(1200).build(),

                Warehouse.builder()
                    .name("Chennai Logistics Center")
                    .location("Ambattur Industrial Estate, Chennai - 600058")
                    .maxCapacity(6000).currentCapacity(4880).build(),

                Warehouse.builder()
                    .name("Kolkata Fulfilment Center")
                    .location("Salt Lake Sector V, Kolkata - 700091")
                    .maxCapacity(7000).currentCapacity(4850).build(),

                Warehouse.builder()
                    .name("Hyderabad Logistics Hub")
                    .location("Gachibowli, Hyderabad - 500032")
                    .maxCapacity(9000).currentCapacity(5400).build()
            );

            int seededCount = 0;
            for (Warehouse wh : warehouses) {
                if (warehouseRepository.findByName(wh.getName()).isEmpty()) {
                    warehouseRepository.save(wh);
                    seededCount++;
                    System.out.println("WAREHOUSE SEEDER: Seeded " + wh.getName());
                }
            }
            System.out.println("WAREHOUSE SEEDER: Successfully seeded " + seededCount + " new warehouses.");
            System.out.println("--------------------------------------------------");
        };
    }
}
