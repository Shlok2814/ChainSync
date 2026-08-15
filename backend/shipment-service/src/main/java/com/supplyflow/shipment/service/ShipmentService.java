package com.supplyflow.shipment.service;

import com.supplyflow.shipment.dto.ShipmentStatusUpdateRequest;
import com.supplyflow.shipment.entity.Shipment;

import java.util.List;

public interface ShipmentService {
    Shipment createShipment(Shipment shipment);
    Shipment getShipment(Long id);
    List<Shipment> getAllShipments();
    Shipment getShipmentByTrackingNumber(String trackingNumber);
    Shipment updateShipmentStatus(Long id, ShipmentStatusUpdateRequest request);
}
