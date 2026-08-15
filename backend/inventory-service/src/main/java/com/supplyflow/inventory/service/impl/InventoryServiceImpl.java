package com.supplyflow.inventory.service.impl;

import com.supplyflow.common.exception.BadRequestException;
import com.supplyflow.common.exception.EntityNotFoundException;
import com.supplyflow.inventory.client.ProductClient;
import com.supplyflow.inventory.dto.ProductDto;
import com.supplyflow.inventory.dto.ReorderSuggestionResponse;
import com.supplyflow.inventory.dto.StockAdjustmentRequest;
import com.supplyflow.inventory.entity.Inventory;
import com.supplyflow.inventory.entity.InventoryHistory;
import com.supplyflow.inventory.repository.InventoryHistoryRepository;
import com.supplyflow.inventory.repository.InventoryRepository;
import com.supplyflow.inventory.service.InventoryService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class InventoryServiceImpl implements InventoryService {

    private final InventoryRepository inventoryRepository;
    private final InventoryHistoryRepository inventoryHistoryRepository;
    private final ProductClient productClient;

    @Override
    @Transactional
    public Inventory adjustStock(StockAdjustmentRequest request) {
        log.info("Processing stock adjustment for product ID: {} in warehouse ID: {}", 
            request.getProductId(), request.getWarehouseId());

        // Validate product exists via Feign Client
        ProductDto product;
        try {
            product = productClient.getProductById(request.getProductId());
        } catch (Exception e) {
            log.error("Failed to validate product: {}", e.getMessage());
            throw new BadRequestException("Invalid product selection: Product does not exist in catalog");
        }

        Inventory inventory = inventoryRepository
            .findByProductIdAndWarehouseId(request.getProductId(), request.getWarehouseId())
            .orElse(null);

        int prevQty = 0;
        int newQty = request.getQuantityChanged();

        if (inventory == null) {
            if (newQty < 0) {
                throw new BadRequestException("Initial stock quantity cannot be negative");
            }
            
            inventory = Inventory.builder()
                .productId(request.getProductId())
                .warehouseId(request.getWarehouseId())
                .quantity(newQty)
                .reorderPoint(10) // default reorder point
                .status(determineStatus(newQty, 10))
                .build();
        } else {
            prevQty = inventory.getQuantity();
            newQty = prevQty + request.getQuantityChanged();

            if (newQty < 0) {
                throw new BadRequestException("Quantity cannot drop below zero (Current quantity: " + prevQty + ")");
            }

            inventory.setQuantity(newQty);
            inventory.setStatus(determineStatus(newQty, inventory.getReorderPoint()));
        }

        Inventory savedInventory = inventoryRepository.save(inventory);

        // Record history log
        InventoryHistory history = InventoryHistory.builder()
            .inventoryId(savedInventory.getId())
            .productId(request.getProductId())
            .warehouseId(request.getWarehouseId())
            .type(request.getType())
            .quantityChanged(request.getQuantityChanged())
            .previousQuantity(prevQty)
            .newQuantity(newQty)
            .notes(request.getNotes())
            .build();

        inventoryHistoryRepository.save(history);
        log.info("Stock successfully adjusted. Previous quantity: {}, New quantity: {}", prevQty, newQty);

        return savedInventory;
    }

    @Override
    @Transactional(readOnly = true)
    public Inventory getInventory(Long productId, Long warehouseId) {
        return inventoryRepository.findByProductIdAndWarehouseId(productId, warehouseId)
            .orElseThrow(() -> new EntityNotFoundException("No inventory entry found for product ID " + 
                productId + " in warehouse ID " + warehouseId));
    }

    @Override
    @Transactional(readOnly = true)
    public List<Inventory> getInventoryByWarehouse(Long warehouseId) {
        return inventoryRepository.findByWarehouseId(warehouseId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Inventory> getAllInventories() {
        return inventoryRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public List<InventoryHistory> getHistoryForProduct(Long productId) {
        return inventoryHistoryRepository.findByProductIdOrderByTimestampDesc(productId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReorderSuggestionResponse> getReorderSuggestions() {
        log.info("Calculating smart reorder recommendations");
        List<Inventory> allInventory = inventoryRepository.findAll();
        List<ReorderSuggestionResponse> suggestions = new ArrayList<>();

        for (Inventory inv : allInventory) {
            if (inv.getQuantity() <= inv.getReorderPoint()) {
                String productName = "Unknown Product";
                try {
                    ProductDto product = productClient.getProductById(inv.getProductId());
                    productName = product.getName();
                } catch (Exception e) {
                    log.warn("Could not retrieve product details for product ID: {}", inv.getProductId());
                }

                // Suggest refilling to 3x the reorder threshold
                int suggestedQty = (inv.getReorderPoint() * 3) - inv.getQuantity();

                suggestions.add(ReorderSuggestionResponse.builder()
                    .productId(inv.getProductId())
                    .productName(productName)
                    .currentQuantity(inv.getQuantity())
                    .reorderPoint(inv.getReorderPoint())
                    .suggestedReorderQuantity(suggestedQty)
                    .reason("Stock level (" + inv.getQuantity() + ") is at or below reorder safety limit (" + inv.getReorderPoint() + ").")
                    .build());
            }
        }
        return suggestions;
    }

    @Override
    public int calculateInventoryHealthScore(Long productId, Long warehouseId) {
        Inventory inv = inventoryRepository.findByProductIdAndWarehouseId(productId, warehouseId).orElse(null);
        if (inv == null) {
            return 0;
        }

        int qty = inv.getQuantity();
        int rop = inv.getReorderPoint();

        if (qty == 0) {
            return 0;
        }

        // Safety math: if below ROP, grade health down between 0 and 70.
        // If above ROP, grade health up to 100.
        if (qty <= rop) {
            return (int) (((double) qty / rop) * 70.0);
        } else {
            int score = 70 + (int) (((double) (qty - rop) / (double) rop) * 30.0);
            return Math.min(score, 100);
        }
    }

    private String determineStatus(int qty, int reorderPoint) {
        if (qty == 0) {
            return "OUT_OF_STOCK";
        } else if (qty <= reorderPoint) {
            return "LOW_STOCK";
        } else {
            return "IN_STOCK";
        }
    }
}
