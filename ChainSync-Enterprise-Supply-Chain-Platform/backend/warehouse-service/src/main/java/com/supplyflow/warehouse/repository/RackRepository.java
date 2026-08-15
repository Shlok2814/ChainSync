package com.supplyflow.warehouse.repository;

import com.supplyflow.warehouse.entity.Rack;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RackRepository extends JpaRepository<Rack, Long> {
    List<Rack> findByWarehouseId(Long warehouseId);
    Optional<Rack> findByWarehouseIdAndCode(Long warehouseId, String code);
}
