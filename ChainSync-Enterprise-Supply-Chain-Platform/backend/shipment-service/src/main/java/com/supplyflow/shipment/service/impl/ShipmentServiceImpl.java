package com.supplyflow.shipment.service.impl;

import com.supplyflow.common.exception.BadRequestException;
import com.supplyflow.common.exception.EntityNotFoundException;
import com.supplyflow.shipment.client.SalesOrderClient;
import com.supplyflow.shipment.dto.ShipmentStatusUpdateRequest;
import com.supplyflow.shipment.entity.Shipment;
import com.supplyflow.shipment.entity.ShipmentStatusLog;
import com.supplyflow.shipment.repository.ShipmentRepository;
import com.supplyflow.shipment.service.ShipmentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Random;

@Service
@RequiredArgsConstructor
@Slf4j
public class ShipmentServiceImpl implements ShipmentService {

    private final ShipmentRepository shipmentRepository;
    private final SalesOrderClient salesOrderClient;
    
    private final Random random = new Random();

    @Override
    @Transactional
    public Shipment createShipment(Shipment shipment) {
        log.info("Scheduling shipment for sales order ID: {}", shipment.getSalesOrderId());

        if (shipmentRepository.findBySalesOrderId(shipment.getSalesOrderId()).isPresent()) {
            throw new BadRequestException("Shipment already exists for sales order ID: " + shipment.getSalesOrderId());
        }

        // Generate unique tracking number
        String trackingNumber = "SF-TRK-" + String.format("%010d", Math.abs(random.nextLong() % 10000000000L));
        shipment.setTrackingNumber(trackingNumber);
        shipment.setStatus("PROCESSING");

        // Set initial status timeline log
        ShipmentStatusLog initialLog = ShipmentStatusLog.builder()
            .status("PROCESSING")
            .remarks("Shipment created and scheduled for dispatch.")
            .build();
        shipment.getStatusLogs().add(initialLog);

        return shipmentRepository.save(shipment);
    }

    @Override
    @Transactional(readOnly = true)
    public java.util.List<Shipment> getAllShipments() {
        return shipmentRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public Shipment getShipment(Long id) {
        return shipmentRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Shipment details not found with ID: " + id));
    }

    @Override
    @Transactional(readOnly = true)
    public Shipment getShipmentByTrackingNumber(String trackingNumber) {
        return shipmentRepository.findByTrackingNumber(trackingNumber)
            .orElseThrow(() -> new EntityNotFoundException("Shipment not found with tracking number: " + trackingNumber));
    }

    @Override
    @Transactional
    public Shipment updateShipmentStatus(Long id, ShipmentStatusUpdateRequest request) {
        log.info("Updating shipment status for ID: {} to {}", id, request.getStatus());
        Shipment shipment = getShipment(id);

        String currentStatus = shipment.getStatus();
        if ("DELIVERED".equals(currentStatus) || "RETURNED".equals(currentStatus)) {
            throw new BadRequestException("Cannot update status of a finalized shipment");
        }

        shipment.setStatus(request.getStatus());
        
        if (request.getProofOfDelivery() != null) {
            shipment.setProofOfDelivery(request.getProofOfDelivery());
        }

        // Add status log to timeline
        ShipmentStatusLog statusLog = ShipmentStatusLog.builder()
            .status(request.getStatus())
            .remarks(request.getRemarks())
            .build();
        shipment.getStatusLogs().add(statusLog);

        // Propagate status change back to sales-order-service via Feign:
        // Transition to SHIPPED when dispatched or in transit.
        // Transition to DELIVERED when delivery is complete.
        try {
            if ("DISPATCHED".equals(request.getStatus()) || "IN_TRANSIT".equals(request.getStatus())) {
                salesOrderClient.updateOrderStatus(shipment.getSalesOrderId(), "SHIPPED");
                log.info("Propagated status SHIPPED to Sales Order ID: {}", shipment.getSalesOrderId());
            } else if ("DELIVERED".equals(request.getStatus())) {
                salesOrderClient.updateOrderStatus(shipment.getSalesOrderId(), "DELIVERED");
                log.info("Propagated status DELIVERED to Sales Order ID: {}", shipment.getSalesOrderId());
            }
        } catch (Exception e) {
            log.error("Failed to propagate status change to Sales Order microservice: {}", e.getMessage());
            // In a production-level enterprise layout, we could fall back, throw, or retry, 
            // but we propagate the warning or handle exceptions. Here, warning is logged.
        }

        return shipmentRepository.save(shipment);
    }
}
