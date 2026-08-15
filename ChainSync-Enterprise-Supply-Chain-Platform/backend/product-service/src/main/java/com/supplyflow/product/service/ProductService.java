package com.supplyflow.product.service;

import com.supplyflow.product.entity.Brand;
import com.supplyflow.product.entity.Category;
import com.supplyflow.product.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface ProductService {
    
    Category createCategory(Category category);
    List<Category> getAllCategories();

    Brand createBrand(Brand brand);
    List<Brand> getAllBrands();

    Product createProduct(Product product, Long categoryId, Long brandId);
    Product getProductById(Long id);
    Product getProductBySku(String sku);
    
    Page<Product> searchProducts(String query, Long categoryId, Long brandId, Pageable pageable);
}
