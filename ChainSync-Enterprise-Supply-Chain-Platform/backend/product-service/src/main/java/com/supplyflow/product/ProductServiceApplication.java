package com.supplyflow.product;

import com.supplyflow.product.entity.Brand;
import com.supplyflow.product.entity.Category;
import com.supplyflow.product.entity.Product;
import com.supplyflow.product.repository.BrandRepository;
import com.supplyflow.product.repository.CategoryRepository;
import com.supplyflow.product.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.math.BigDecimal;
import java.util.List;

/**
 * Product catalog microservice manages product data, categories, brands,
 * barcodes, batch numbers, and expiry trackers.
 */
@SpringBootApplication
public class ProductServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(ProductServiceApplication.class, args);
    }

    @Bean
    public CommandLineRunner seedProductCatalog(
            CategoryRepository categoryRepository,
            BrandRepository brandRepository,
            ProductRepository productRepository) {
        return args -> {
            // Only seed full catalog if empty, otherwise check and seed demo products
            if (categoryRepository.count() > 0) {
                if (productRepository.findBySku("APL-IPDPR-256-SLV").isEmpty()) {
                    System.out.println("PRODUCT SEEDER: Seeding additional demo products...");
                    Category smartphones = categoryRepository.findByName("Smartphones")
                        .orElseGet(() -> categoryRepository.save(Category.builder().name("Smartphones").build()));
                    Category audio = categoryRepository.findByName("Audio & Headphones")
                        .orElseGet(() -> categoryRepository.findByName("Peripherals")
                        .orElseGet(() -> categoryRepository.save(Category.builder().name("Audio & Headphones").build())));
                    Brand apple = brandRepository.findByName("Apple")
                        .orElseGet(() -> brandRepository.save(Brand.builder().name("Apple").build()));
                    Brand sony = brandRepository.findByName("Sony")
                        .orElseGet(() -> brandRepository.save(Brand.builder().name("Sony").build()));

                    productRepository.save(Product.builder()
                        .sku("APL-IPDPR-256-SLV").name("Apple iPad Pro 11\"")
                        .description("M4 Chip, 256GB Storage, Liquid Retina Display, Silver")
                        .price(new java.math.BigDecimal("99900")).unit("PCS")
                        .category(smartphones).brand(apple).active(true).build());

                    productRepository.save(Product.builder()
                        .sku("SNY-HTS20R-BLK").name("Sony HT-S20R Soundbar")
                        .description("5.1 Channel Home Theatre System, Dolby Digital, Bluetooth")
                        .price(new java.math.BigDecimal("19990")).unit("PCS")
                        .category(audio).brand(sony).active(true).build());
                }

                // Check and seed Smart TV and Cordless Drill
                if (productRepository.findBySku("TV-SMART-55").isEmpty()) {
                    System.out.println("PRODUCT SEEDER: Seeding Smart TV & Cordless Drill...");
                    Category television = categoryRepository.findByName("Television")
                        .orElseGet(() -> categoryRepository.save(Category.builder().name("Television").description("Television Category").build()));
                    Category powerTools = categoryRepository.findByName("Power Tools")
                        .orElseGet(() -> categoryRepository.save(Category.builder().name("Power Tools").description("Power Tools Category").build()));

                    Brand samsung = brandRepository.findByName("Samsung")
                        .orElseGet(() -> brandRepository.save(Brand.builder().name("Samsung").build()));
                    Brand dewalt = brandRepository.findByName("DeWalt")
                        .orElseGet(() -> brandRepository.save(Brand.builder().name("DeWalt").description("Power Tools Brand").build()));

                    productRepository.save(Product.builder()
                        .sku("TV-SMART-55")
                        .name("Samsung Smart TV 55\" UHD")
                        .description("55-inch Ultra HD Smart LED TV with HDR and Tizen OS")
                        .price(new java.math.BigDecimal("49999"))
                        .unit("PCS")
                        .category(television)
                        .brand(samsung)
                        .active(true)
                        .build());

                    productRepository.save(Product.builder()
                        .sku("TLS-CDRL-18V")
                        .name("DeWalt Cordless Drill 18V")
                        .description("Heavy duty compact cordless driver drill with 2.0Ah batteries")
                        .price(new java.math.BigDecimal("12500"))
                        .unit("PCS")
                        .category(powerTools)
                        .brand(dewalt)
                        .active(true)
                        .build());
                }
                return;
            }

            System.out.println("--------------------------------------------------");
            System.out.println("PRODUCT SEEDER: Seeding categories, brands, and products...");
            System.out.println("--------------------------------------------------");

            // Seed Categories
            Category smartphones  = categoryRepository.save(Category.builder().name("Smartphones").build());
            Category laptops      = categoryRepository.save(Category.builder().name("Laptops & Computers").build());
            Category audio        = categoryRepository.save(Category.builder().name("Audio & Headphones").build());
            Category accessories  = categoryRepository.save(Category.builder().name("Accessories").build());
            Category television   = categoryRepository.save(Category.builder().name("Television").build());

            // Seed Brands
            Brand samsung  = brandRepository.save(Brand.builder().name("Samsung").build());
            Brand apple    = brandRepository.save(Brand.builder().name("Apple").build());
            Brand dell     = brandRepository.save(Brand.builder().name("Dell").build());
            Brand logitech = brandRepository.save(Brand.builder().name("Logitech").build());
            Brand sony     = brandRepository.save(Brand.builder().name("Sony").build());

            // Seed Products
            List<Product> products = List.of(
                Product.builder()
                    .sku("SAM-S24U-256-BLK").name("Samsung Galaxy S24 Ultra")
                    .description("12GB RAM, 256GB, 200MP Camera, Titanium Black")
                    .price(new BigDecimal("134999")).unit("PCS")
                    .category(smartphones).brand(samsung).active(true).build(),

                Product.builder()
                    .sku("APL-I15PM-256-BLK").name("Apple iPhone 15 Pro Max")
                    .description("8GB RAM, 256GB, A17 Pro Chip, Titanium Design")
                    .price(new BigDecimal("159900")).unit("PCS")
                    .category(smartphones).brand(apple).active(true).build(),

                Product.builder()
                    .sku("DL-XPS15-512-SLV").name("Dell XPS 15 Laptop")
                    .description("Intel i9, 32GB RAM, 512GB SSD, OLED Display")
                    .price(new BigDecimal("189990")).unit("PCS")
                    .category(laptops).brand(dell).active(true).build(),

                Product.builder()
                    .sku("APL-MBP14-512-SPC").name("Apple MacBook Pro 14\"")
                    .description("M3 Pro Chip, 18GB RAM, 512GB SSD, Space Black")
                    .price(new BigDecimal("214900")).unit("PCS")
                    .category(laptops).brand(apple).active(true).build(),

                Product.builder()
                    .sku("SNY-WH1000XM5-BLK").name("Sony WH-1000XM5 Headphones")
                    .description("30hr Battery, LDAC Audio, Multipoint Connection")
                    .price(new BigDecimal("29990")).unit("PCS")
                    .category(audio).brand(sony).active(true).build(),

                Product.builder()
                    .sku("LGT-MXM3S-GRY").name("Logitech MX Master 3S Mouse")
                    .description("8K DPI Sensor, Quiet Clicks, USB-C Charging")
                    .price(new BigDecimal("9995")).unit("PCS")
                    .category(accessories).brand(logitech).active(true).build(),

                Product.builder()
                    .sku("SAM-65Q80C-BLK").name("Samsung 65\" QLED Smart TV")
                    .description("4K QLED, 120Hz, Tizen OS, Quantum Processor")
                    .price(new BigDecimal("134990")).unit("PCS")
                    .category(television).brand(samsung).active(true).build(),

                Product.builder()
                    .sku("APL-IPDPR-256-SLV").name("Apple iPad Pro 11\"")
                    .description("M4 Chip, 256GB Storage, Liquid Retina Display, Silver")
                    .price(new BigDecimal("99900")).unit("PCS")
                    .category(smartphones).brand(apple).active(true).build(),

                Product.builder()
                    .sku("SNY-HTS20R-BLK").name("Sony HT-S20R Soundbar")
                    .description("5.1 Channel Home Theatre System, Dolby Digital, Bluetooth")
                    .price(new BigDecimal("19990")).unit("PCS")
                    .category(audio).brand(sony).active(true).build()
            );

            productRepository.saveAll(products);
            System.out.println("PRODUCT SEEDER: Successfully seeded " + products.size() + " products.");
            System.out.println("--------------------------------------------------");
        };
    }
}
