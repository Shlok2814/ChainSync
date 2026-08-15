package com.supplyflow.inventory.repository;

import com.supplyflow.inventory.entity.InventoryHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InventoryHistoryRepository extends JpaRepository<InventoryHistory, Long> {
    List<InventoryHistory> findByProductIdOrderByTimestampDesc(Long productId);
    List<InventoryHistory> findByWarehouseIdOrderByTimestampDesc(Long warehouseId);
}
