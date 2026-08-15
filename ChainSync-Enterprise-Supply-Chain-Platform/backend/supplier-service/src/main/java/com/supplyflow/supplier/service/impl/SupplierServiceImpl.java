package com.supplyflow.supplier.service.impl;

import com.supplyflow.common.exception.BadRequestException;
import com.supplyflow.common.exception.EntityNotFoundException;
import com.supplyflow.supplier.entity.Supplier;
import com.supplyflow.supplier.repository.SupplierRepository;
import com.supplyflow.supplier.service.SupplierService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class SupplierServiceImpl implements SupplierService {

    private final SupplierRepository supplierRepository;

    @Override
    @Transactional
    public Supplier createSupplier(Supplier supplier) {
        log.info("Registering vendor supplier: {}", supplier.getName());
        if (supplierRepository.findByName(supplier.getName()).isPresent()) {
            throw new BadRequestException("Supplier with name " + supplier.getName() + " already exists");
        }
        supplier.setRating(5.0); // default top rating
        supplier.setTrustScore(100); // default perfect trust
        return supplierRepository.save(supplier);
    }

    @Override
    @Transactional(readOnly = true)
    public Supplier getSupplier(Long id) {
        return supplierRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Supplier not found with ID: " + id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<Supplier> getAllSuppliers() {
        return supplierRepository.findAll();
    }

    @Override
    @Transactional
    public void updateSupplierRating(Long id, double rating) {
        log.info("Updating rating for supplier ID: {} to {}", id, rating);
        if (rating < 1.0 || rating > 5.0) {
            throw new BadRequestException("Rating must be between 1.0 and 5.0");
        }

        Supplier supplier = getSupplier(id);
        supplier.setRating(rating);

        // Adjust Trust Score dynamically based on rating updates:
        // A rating below 3.0 degrades trust by 15 points.
        // A perfect 5.0 rating recovers 5 points of trust.
        int trustAdjustment = 0;
        if (rating < 3.0) {
            trustAdjustment = -15;
        } else if (rating >= 4.5) {
            trustAdjustment = 5;
        }

        int newTrustScore = Math.max(0, Math.min(100, supplier.getTrustScore() + trustAdjustment));
        supplier.setTrustScore(newTrustScore);

        supplierRepository.save(supplier);
    }

    @Override
    @Transactional
    public void adjustTrustScore(Long id, int delta) {
        log.info("Adjusting trust score for supplier ID: {} by delta: {}", id, delta);
        Supplier supplier = getSupplier(id);
        
        int newScore = Math.max(0, Math.min(100, supplier.getTrustScore() + delta));
        supplier.setTrustScore(newScore);
        
        supplierRepository.save(supplier);
    }
}
