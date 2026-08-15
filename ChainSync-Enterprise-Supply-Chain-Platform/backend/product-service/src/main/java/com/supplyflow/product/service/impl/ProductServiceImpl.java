package com.supplyflow.product.service.impl;

import com.supplyflow.common.exception.BadRequestException;
import com.supplyflow.common.exception.EntityNotFoundException;
import com.supplyflow.product.entity.Brand;
import com.supplyflow.product.entity.Category;
import com.supplyflow.product.entity.Product;
import com.supplyflow.product.repository.BrandRepository;
import com.supplyflow.product.repository.CategoryRepository;
import com.supplyflow.product.repository.ProductRepository;
import com.supplyflow.product.service.ProductService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Random;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;

    private final Random random = new Random();

    @Override
    @Transactional
    public Category createCategory(Category category) {
        log.info("Creating product category: {}", category.getName());
        if (categoryRepository.findByName(category.getName()).isPresent()) {
            throw new BadRequestException("Category already exists");
        }
        return categoryRepository.save(category);
    }

    @Override
    @Transactional(readOnly = true)
    @org.springframework.cache.annotation.Cacheable(value = "categories")
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    @Override
    @Transactional
    public Brand createBrand(Brand brand) {
        log.info("Creating product brand: {}", brand.getName());
        if (brandRepository.findByName(brand.getName()).isPresent()) {
            throw new BadRequestException("Brand already exists");
        }
        return brandRepository.save(brand);
    }

    @Override
    @Transactional(readOnly = true)
    @org.springframework.cache.annotation.Cacheable(value = "brands")
    public List<Brand> getAllBrands() {
        return brandRepository.findAll();
    }

    @Override
    @Transactional
    public Product createProduct(Product product, Long categoryId, Long brandId) {
        log.info("Registering product: {}", product.getName());

        Category category = categoryRepository.findById(categoryId)
            .orElseThrow(() -> new EntityNotFoundException("Category not found with ID: " + categoryId));

        Brand brand = brandRepository.findById(brandId)
            .orElseThrow(() -> new EntityNotFoundException("Brand not found with ID: " + brandId));

        product.setCategory(category);
        product.setBrand(brand);

        // Generate SKU, Barcode, and QR Code
        String sku = generateSku(brand.getName(), category.getName());
        product.setSku(sku);

        String barcode = generateEan13Barcode();
        product.setBarcode(barcode);

        String qrCode = "supplyflow:product:" + sku;
        product.setQrCode(qrCode);

        return productRepository.save(product);
    }

    @Override
    @Transactional(readOnly = true)
    @org.springframework.cache.annotation.Cacheable(value = "products", key = "#id")
    public Product getProductById(Long id) {
        return productRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Product not found with ID: " + id));
    }

    @Override
    @Transactional(readOnly = true)
    @org.springframework.cache.annotation.Cacheable(value = "products", key = "#sku")
    public Product getProductBySku(String sku) {
        return productRepository.findBySku(sku)
            .orElseThrow(() -> new EntityNotFoundException("Product not found with SKU: " + sku));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<Product> searchProducts(String query, Long categoryId, Long brandId, Pageable pageable) {
        String cleanQuery = (query == null) ? "" : query.trim();
        log.info("Searching products: query='{}', category={}, brand={}", cleanQuery, categoryId, brandId);
        return productRepository.searchProducts(cleanQuery, categoryId, brandId, pageable);
    }

    /**
     * Generates a unique, standardized SKU for the product.
     * Format: [BRAND_3]-[CAT_3]-[5_DIGIT_RANDOM]
     */
    private String generateSku(String brand, String category) {
        String cleanBrand = cleanString(brand, 3);
        String cleanCategory = cleanString(category, 3);
        String randomSuffix = String.format("%05d", random.nextInt(100000));
        return (cleanBrand + "-" + cleanCategory + "-" + randomSuffix).toUpperCase();
    }

    /**
     * Generates a pseudo EAN-13 barcode satisfying standard EAN-13 validation math.
     */
    private String generateEan13Barcode() {
        // EAN-13 internal range starts with 200-299
        StringBuilder builder = new StringBuilder("200");
        for (int i = 0; i < 9; i++) {
            builder.append(random.nextInt(10));
        }
        
        // Compute EAN-13 check digit
        String digits = builder.toString();
        int sum = 0;
        for (int i = 0; i < digits.length(); i++) {
            int digit = Character.getNumericValue(digits.charAt(i));
            sum += (i % 2 == 0) ? digit : digit * 3;
        }
        int checkDigit = (10 - (sum % 10)) % 10;
        
        return digits + checkDigit;
    }

    private String cleanString(String val, int length) {
        if (val == null) {
            return "ZZZ";
        }
        String cleaned = val.replaceAll("[^a-zA-Z0-9]", "");
        if (cleaned.length() < length) {
            return String.format("%-" + length + "s", cleaned).replace(' ', 'X');
        }
        return cleaned.substring(0, length);
    }
}
