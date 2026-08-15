package com.supplyflow.sales.service.impl;

import com.supplyflow.common.exception.BadRequestException;
import com.supplyflow.common.exception.EntityNotFoundException;
import com.supplyflow.sales.client.InventoryClient;
import com.supplyflow.sales.dto.StockAdjustmentRequest;
import com.supplyflow.sales.entity.SalesOrder;
import com.supplyflow.sales.entity.SalesOrderItem;
import com.supplyflow.sales.repository.SalesOrderRepository;
import com.supplyflow.sales.service.SalesOrderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class SalesOrderServiceImpl implements SalesOrderService {

    private final SalesOrderRepository salesOrderRepository;
    private final InventoryClient inventoryClient;

    private static final BigDecimal TAX_RATE = new BigDecimal("0.18"); // standard 18% GST

    @Override
    @Transactional
    public SalesOrder placeOrder(SalesOrder order) {
        log.info("Processing placement for new sales order from: {}", order.getCustomerName());

        if (order.getItems() == null || order.getItems().isEmpty()) {
            throw new BadRequestException("Sales order must contain at least one item");
        }

        // Calculate costs
        BigDecimal subTotal = BigDecimal.ZERO;
        for (SalesOrderItem item : order.getItems()) {
            if (item.getQuantity() <= 0) {
                throw new BadRequestException("Item quantity must be greater than zero");
            }
            if (item.getUnitPrice().compareTo(BigDecimal.ZERO) <= 0) {
                throw new BadRequestException("Item unit price must be greater than zero");
            }
            BigDecimal itemTotal = item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            subTotal = subTotal.add(itemTotal);
        }

        // Apply discount coupon (e.g., coupon SAVE10 provides 10% off subtotal)
        BigDecimal discountAmount = BigDecimal.ZERO;
        if (order.getCouponCode() != null && "SAVE10".equalsIgnoreCase(order.getCouponCode())) {
            discountAmount = subTotal.multiply(new BigDecimal("0.10"));
            log.info("Applied 10% discount coupon: SAVE10. Saved: {}", discountAmount);
        }

        BigDecimal netTotal = subTotal.subtract(discountAmount);
        BigDecimal taxAmount = netTotal.multiply(TAX_RATE);
        BigDecimal totalAmount = netTotal.add(taxAmount);

        order.setSubTotal(subTotal);
        order.setDiscountAmount(discountAmount);
        order.setTaxAmount(taxAmount);
        order.setTotalAmount(totalAmount);
        order.setStatus("PLACED");

        // Attempt stock reservations via Feign client
        for (SalesOrderItem item : order.getItems()) {
            StockAdjustmentRequest reservation = StockAdjustmentRequest.builder()
                .productId(item.getProductId())
                .warehouseId(order.getWarehouseId())
                .quantityChanged(-item.getQuantity()) // deduct quantity
                .type("STOCK_OUT")
                .notes("Stock allocation for Customer Sales Order placement")
                .build();
            try {
                inventoryClient.adjustStock(reservation);
            } catch (Exception e) {
                log.error("Failed to allocate inventory for product ID: {} - Error: {}", 
                    item.getProductId(), e.getMessage());
                throw new BadRequestException("Failed to reserve stock: Insufficient quantities on hand");
            }
        }

        log.info("Sales Order processed successfully. Total: {}", totalAmount);
        return salesOrderRepository.save(order);
    }

    @Override
    @Transactional(readOnly = true)
    public SalesOrder getOrder(Long id) {
        return salesOrderRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Sales Order not found with ID: " + id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<SalesOrder> getAllOrders() {
        return salesOrderRepository.findAll();
    }

    @Override
    @Transactional
    public SalesOrder updateOrderStatus(Long id, String status) {
        log.info("Updating status of sales order ID: {} to {}", id, status);
        SalesOrder order = getOrder(id);

        // Status validation flow guards
        if ("DELIVERED".equals(order.getStatus())) {
            throw new BadRequestException("Cannot update status of an order that has already been delivered");
        }
        if ("CANCELLED".equals(order.getStatus())) {
            throw new BadRequestException("Cannot update status of a cancelled order");
        }

        order.setStatus(status);
        return salesOrderRepository.save(order);
    }

    @Override
    @Transactional
    public SalesOrder cancelOrder(Long id) {
        log.info("Cancelling sales order ID: {}", id);
        SalesOrder order = getOrder(id);

        if ("SHIPPED".equals(order.getStatus()) || "DELIVERED".equals(order.getStatus())) {
            throw new BadRequestException("Cannot cancel an order that is already shipped or delivered");
        }
        if ("CANCELLED".equals(order.getStatus())) {
            throw new BadRequestException("Sales Order is already cancelled");
        }

        // Return stock allocation back to the warehouse
        for (SalesOrderItem item : order.getItems()) {
            StockAdjustmentRequest returnStock = StockAdjustmentRequest.builder()
                .productId(item.getProductId())
                .warehouseId(order.getWarehouseId())
                .quantityChanged(item.getQuantity()) // return quantity
                .type("STOCK_IN")
                .notes("Stock replenishment: Cancellation of Customer Sales Order #" + order.getId())
                .build();
            try {
                inventoryClient.adjustStock(returnStock);
            } catch (Exception e) {
                log.warn("Failed to release stock back to inventory on cancellation for product ID: {}", item.getProductId());
            }
        }

        order.setStatus("CANCELLED");
        return salesOrderRepository.save(order);
    }
}
