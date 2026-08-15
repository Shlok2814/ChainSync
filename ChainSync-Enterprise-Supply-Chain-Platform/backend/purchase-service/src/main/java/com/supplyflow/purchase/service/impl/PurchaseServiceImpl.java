package com.supplyflow.purchase.service.impl;

import com.supplyflow.common.exception.BadRequestException;
import com.supplyflow.common.exception.EntityNotFoundException;
import com.supplyflow.purchase.client.InventoryClient;
import com.supplyflow.purchase.client.SupplierClient;
import com.supplyflow.purchase.dto.StockAdjustmentRequest;
import com.supplyflow.purchase.dto.SupplierDto;
import com.supplyflow.purchase.entity.PurchaseOrder;
import com.supplyflow.purchase.entity.PurchaseOrderItem;
import com.supplyflow.purchase.repository.PurchaseOrderRepository;
import com.supplyflow.purchase.service.PurchaseService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class PurchaseServiceImpl implements PurchaseService {

    private final PurchaseOrderRepository purchaseOrderRepository;
    private final SupplierClient supplierClient;
    private final InventoryClient inventoryClient;

    private static final BigDecimal GST_RATE = new BigDecimal("0.18"); // standard 18% GST

    @io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker(name = "supplierService", fallbackMethod = "fallbackSupplier")
    public SupplierDto getSupplierWithCircuitBreaker(Long id) {
        return supplierClient.getSupplier(id);
    }

    public SupplierDto fallbackSupplier(Long id, Throwable t) {
        log.warn("Supplier Service is down. Resilience4j fallback triggered for supplier ID: {} - Error: {}", id, t.getMessage());
        return SupplierDto.builder()
            .id(id)
            .name("Resilience4j Fallback Supplier")
            .email("fallback-vendor@supplyflow.com")
            .trustScore(80)
            .build();
    }

    @Override
    @Transactional
    public PurchaseOrder createPurchaseOrder(PurchaseOrder order) {
        log.info("Creating purchase order for supplier ID: {}", order.getSupplierId());

        // Validate supplier exists via Feign with Circuit Breaker
        try {
            SupplierDto supplier = getSupplierWithCircuitBreaker(order.getSupplierId());
            log.info("Supplier validated: {} - Trust Score: {}", supplier.getName(), supplier.getTrustScore());
        } catch (Exception e) {
            log.error("Supplier validation failed for ID: {}", order.getSupplierId());
            throw new BadRequestException("Invalid supplier selection: Supplier does not exist");
        }

        if (order.getItems() == null || order.getItems().isEmpty()) {
            throw new BadRequestException("Purchase order must contain at least one item");
        }

        // Calculate pricing
        BigDecimal subTotal = BigDecimal.ZERO;
        for (PurchaseOrderItem item : order.getItems()) {
            if (item.getQuantity() <= 0) {
                throw new BadRequestException("Item quantity must be greater than zero");
            }
            if (item.getUnitPrice().compareTo(BigDecimal.ZERO) <= 0) {
                throw new BadRequestException("Item unit price must be greater than zero");
            }
            BigDecimal itemTotal = item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            subTotal = subTotal.add(itemTotal);
        }

        BigDecimal taxAmount = subTotal.multiply(GST_RATE);
        BigDecimal totalAmount = subTotal.add(taxAmount);

        order.setSubTotal(subTotal);
        order.setTaxAmount(taxAmount);
        order.setTotalAmount(totalAmount);
        order.setStatus("PENDING_APPROVAL");

        return purchaseOrderRepository.save(order);
    }

    @Override
    @Transactional
    public PurchaseOrder updatePurchaseOrder(Long id, PurchaseOrder updatedOrder) {
        log.info("Updating purchase order ID: {}", id);
        PurchaseOrder existingOrder = getPurchaseOrder(id);

        if ("RECEIVED".equals(existingOrder.getStatus())) {
            throw new BadRequestException("Cannot edit a purchase order that has already been received");
        }

        // Validate supplier exists
        try {
            SupplierDto supplier = getSupplierWithCircuitBreaker(updatedOrder.getSupplierId());
            log.info("Supplier validated: {} - Trust Score: {}", supplier.getName(), supplier.getTrustScore());
        } catch (Exception e) {
            throw new BadRequestException("Invalid supplier selection: Supplier does not exist");
        }

        if (updatedOrder.getItems() == null || updatedOrder.getItems().isEmpty()) {
            throw new BadRequestException("Purchase order must contain at least one item");
        }

        // Calculate pricing
        BigDecimal subTotal = BigDecimal.ZERO;
        for (PurchaseOrderItem item : updatedOrder.getItems()) {
            if (item.getQuantity() <= 0) {
                throw new BadRequestException("Item quantity must be greater than zero");
            }
            if (item.getUnitPrice().compareTo(BigDecimal.ZERO) <= 0) {
                throw new BadRequestException("Item unit price must be greater than zero");
            }
            BigDecimal itemTotal = item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            subTotal = subTotal.add(itemTotal);
        }

        BigDecimal taxAmount = subTotal.multiply(GST_RATE);
        BigDecimal totalAmount = subTotal.add(taxAmount);

        existingOrder.setSupplierId(updatedOrder.getSupplierId());
        existingOrder.setWarehouseId(updatedOrder.getWarehouseId());
        existingOrder.setSubTotal(subTotal);
        existingOrder.setTaxAmount(taxAmount);
        existingOrder.setTotalAmount(totalAmount);
        existingOrder.setStatus("PENDING_APPROVAL"); // Reset status back to PENDING_APPROVAL upon editing
        existingOrder.setApprovedBy(null);

        // Update the items
        existingOrder.getItems().clear();
        for (PurchaseOrderItem item : updatedOrder.getItems()) {
            item.setId(null);
            existingOrder.getItems().add(item);
        }

        return purchaseOrderRepository.save(existingOrder);
    }

    @Override
    @Transactional(readOnly = true)
    public PurchaseOrder getPurchaseOrder(Long id) {
        return purchaseOrderRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Purchase Order not found with ID: " + id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<PurchaseOrder> getAllPurchaseOrders() {
        return purchaseOrderRepository.findAll();
    }

    @Override
    @Transactional
    public PurchaseOrder approvePurchaseOrder(Long id, String approvedBy) {
        log.info("Approving purchase order ID: {} by manager: {}", id, approvedBy);
        PurchaseOrder order = getPurchaseOrder(id);

        if (!"PENDING_APPROVAL".equals(order.getStatus())) {
            throw new BadRequestException("Purchase Order must be in PENDING_APPROVAL status to be approved");
        }

        order.setStatus("APPROVED");
        order.setApprovedBy(approvedBy);
        return purchaseOrderRepository.save(order);
    }

    @Override
    @Transactional
    public PurchaseOrder receivePurchaseOrder(Long id) {
        log.info("Receiving stock intake for purchase order ID: {}", id);
        PurchaseOrder order = getPurchaseOrder(id);

        if (!"APPROVED".equals(order.getStatus())) {
            throw new BadRequestException("Only APPROVED purchase orders can be checked into inventory");
        }

        // Adjust downstream inventory quantities
        for (PurchaseOrderItem item : order.getItems()) {
            StockAdjustmentRequest adjustRequest = StockAdjustmentRequest.builder()
                .productId(item.getProductId())
                .warehouseId(order.getWarehouseId())
                .quantityChanged(item.getQuantity())
                .type("STOCK_IN")
                .notes("Purchase Order check-in #" + order.getId())
                .build();
            try {
                inventoryClient.adjustStock(adjustRequest);
            } catch (Exception e) {
                log.error("Failed to update inventory for product ID: {} - Error: {}", item.getProductId(), e.getMessage());
                throw new BadRequestException("Inventory update failed: " + e.getMessage());
            }
        }

        // Complete transition and reward supplier trust score
        order.setStatus("RECEIVED");
        try {
            supplierClient.adjustTrustScore(order.getSupplierId(), 5); // +5 reward points for successful delivery
        } catch (Exception e) {
            log.warn("Failed to update trust score for supplier ID: {}", order.getSupplierId());
        }

        return purchaseOrderRepository.save(order);
    }

    @Override
    @Transactional
    public PurchaseOrder cancelPurchaseOrder(Long id) {
        log.info("Cancelling purchase order ID: {}", id);
        PurchaseOrder order = getPurchaseOrder(id);

        if ("RECEIVED".equals(order.getStatus())) {
            throw new BadRequestException("Cannot cancel a purchase order that has already been received");
        }
        if ("CANCELLED".equals(order.getStatus())) {
            throw new BadRequestException("Purchase Order is already cancelled");
        }

        order.setStatus("CANCELLED");
        return purchaseOrderRepository.save(order);
    }
}
