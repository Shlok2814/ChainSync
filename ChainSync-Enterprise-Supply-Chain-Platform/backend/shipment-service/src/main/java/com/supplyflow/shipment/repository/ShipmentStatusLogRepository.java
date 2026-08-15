package com.supplyflow.shipment.repository;

import com.supplyflow.shipment.entity.ShipmentStatusLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ShipmentStatusLogRepository extends JpaRepository<ShipmentStatusLog, Long> {
}
