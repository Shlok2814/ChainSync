package com.supplyflow.supplier;

import com.supplyflow.supplier.entity.Supplier;
import com.supplyflow.supplier.repository.SupplierRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.util.List;

/**
 * Supplier microservice registry manages partner vendor data, performance reviews,
 * and tracks dynamically calculated Trust Scores.
 */
@SpringBootApplication
public class SupplierServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(SupplierServiceApplication.class, args);
    }

    @Bean
    public CommandLineRunner seedSuppliers(SupplierRepository supplierRepository) {
        return args -> {
            if (supplierRepository.count() > 0) {
                System.out.println("SEEDER: Suppliers already seeded — skipping.");
                return;
            }

            System.out.println("--------------------------------------------------");
            System.out.println("SUPPLIER SEEDER: Seeding supplier directory...");
            System.out.println("--------------------------------------------------");

            List<Supplier> suppliers = List.of(
                Supplier.builder()
                    .name("Samsung India Electronics Pvt Ltd")
                    .email("arun.sharma@samsung.in")
                    .phone("+91-98765-43210")
                    .address("DLF Cyber City, Phase II, Gurugram, Haryana - 122002")
                    .rating(4.8).trustScore(96).build(),

                Supplier.builder()
                    .name("Apple India Pvt Ltd")
                    .email("neha.singh@apple.in")
                    .phone("+91-87654-32109")
                    .address("Prestige Shantiniketan, Whitefield, Bangalore - 560048")
                    .rating(4.9).trustScore(99).build(),

                Supplier.builder()
                    .name("Dell Technologies India")
                    .email("vikram.joshi@dell.com")
                    .phone("+91-76543-21098")
                    .address("Divyasree Chambers, HITEC City, Hyderabad - 500081")
                    .rating(4.6).trustScore(92).build(),

                Supplier.builder()
                    .name("Logitech India Distribution")
                    .email("meera.pillai@logitech.com")
                    .phone("+91-65432-10987")
                    .address("ICC Trade Tower, Model Colony, Pune - 411016")
                    .rating(4.5).trustScore(88).build(),

                Supplier.builder()
                    .name("Sony India Pvt Ltd")
                    .email("suresh.nair@sony.in")
                    .phone("+91-54321-09876")
                    .address("A-31, SEEPZ-SEZ, Andheri East, Mumbai - 400096")
                    .rating(4.7).trustScore(94).build()
            );

            supplierRepository.saveAll(suppliers);
            System.out.println("SUPPLIER SEEDER: Successfully seeded " + suppliers.size() + " suppliers.");
            System.out.println("--------------------------------------------------");
        };
    }
}
