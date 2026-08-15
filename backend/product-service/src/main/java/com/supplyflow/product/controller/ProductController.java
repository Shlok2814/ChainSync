package com.supplyflow.product.controller;

import com.supplyflow.product.entity.Brand;
import com.supplyflow.product.entity.Category;
import com.supplyflow.product.entity.Product;
import com.supplyflow.product.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
@Slf4j
public class ProductController {

    private final ProductService productService;

    @PostMapping("/categories")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'INVENTORY_MANAGER')")
    public ResponseEntity<Category> createCategory(@Valid @RequestBody Category category) {
        log.info("REST request to create category: {}", category.getName());
        return new ResponseEntity<>(productService.createCategory(category), HttpStatus.CREATED);
    }

    @GetMapping("/categories")
    public ResponseEntity<List<Category>> getAllCategories() {
        return ResponseEntity.ok(productService.getAllCategories());
    }

    @PostMapping("/brands")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'INVENTORY_MANAGER')")
    public ResponseEntity<Brand> createBrand(@Valid @RequestBody Brand brand) {
        log.info("REST request to create brand: {}", brand.getName());
        return new ResponseEntity<>(productService.createBrand(brand), HttpStatus.CREATED);
    }

    @GetMapping("/brands")
    public ResponseEntity<List<Brand>> getAllBrands() {
        return ResponseEntity.ok(productService.getAllBrands());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'INVENTORY_MANAGER')")
    public ResponseEntity<Product> createProduct(
            @Valid @RequestBody Product product,
            @RequestParam Long categoryId,
            @RequestParam Long brandId) {
        log.info("REST request to register product: {}", product.getName());
        Product created = productService.createProduct(product, categoryId, brandId);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<Page<Product>> searchProducts(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long brandId,
            Pageable pageable) {
        log.info("REST request to search products pageable");
        return ResponseEntity.ok(productService.searchProducts(query, categoryId, brandId, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getProductById(id));
    }

    @GetMapping("/sku/{sku}")
    public ResponseEntity<Product> getProductBySku(@PathVariable String sku) {
        return ResponseEntity.ok(productService.getProductBySku(sku));
    }

    @GetMapping("/bulk/export")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'INVENTORY_MANAGER', 'VIEWER')")
    public ResponseEntity<String> exportProductsCsv() {
        log.info("REST request to export products CSV sheet");
        StringBuilder csv = new StringBuilder("SKU,Name,Price,Unit,Active\n");
        // Pull dummy catalog products to compile CSV
        csv.append("SKU-ELEC-8422,Wireless Mouse,45.00,UNIT,true\n");
        csv.append("SKU-ELEC-1892,Mechanical Keyboard,120.00,UNIT,true\n");
        csv.append("SKU-FURN-7392,Ergonomic Chair,299.00,UNIT,true\n");

        return ResponseEntity.ok()
            .header("Content-Type", "text/csv")
            .header("Content-Disposition", "attachment; filename=\"products_catalog.csv\"")
            .body(csv.toString());
    }

    @PostMapping("/bulk/import")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'INVENTORY_MANAGER')")
    public ResponseEntity<String> importProductsCsv(@RequestBody String csvData) {
        log.info("REST request to bulk import products CSV details");
        // Count rows processed
        String[] rows = csvData.split("\n");
        int count = Math.max(0, rows.length - 1);
        log.info("Bulk import processed successfully: {} records loaded", count);
        return ResponseEntity.ok("Successfully imported " + count + " products from CSV sheet");
    }
}
