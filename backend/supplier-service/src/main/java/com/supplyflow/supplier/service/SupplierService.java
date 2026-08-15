package com.supplyflow.supplier.service;

import com.supplyflow.supplier.entity.Supplier;

import java.util.List;

public interface SupplierService {
    Supplier createSupplier(Supplier supplier);
    Supplier getSupplier(Long id);
    List<Supplier> getAllSuppliers();
    void updateSupplierRating(Long id, double rating);
    void adjustTrustScore(Long id, int delta);
}
