package com.supplyflow.warehouse.service.impl;

import com.supplyflow.common.exception.BadRequestException;
import com.supplyflow.common.exception.EntityNotFoundException;
import com.supplyflow.warehouse.client.InventoryClient;
import com.supplyflow.warehouse.dto.StockAdjustmentRequest;
import com.supplyflow.warehouse.dto.TransferStockRequest;
import com.supplyflow.warehouse.entity.Bin;
import com.supplyflow.warehouse.entity.Rack;
import com.supplyflow.warehouse.entity.Shelf;
import com.supplyflow.warehouse.entity.Warehouse;
import com.supplyflow.warehouse.repository.BinRepository;
import com.supplyflow.warehouse.repository.RackRepository;
import com.supplyflow.warehouse.repository.ShelfRepository;
import com.supplyflow.warehouse.repository.WarehouseRepository;
import com.supplyflow.warehouse.service.WarehouseService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class WarehouseServiceImpl implements WarehouseService {

    private final WarehouseRepository warehouseRepository;
    private final RackRepository rackRepository;
    private final ShelfRepository shelfRepository;
    private final BinRepository binRepository;
    private final InventoryClient inventoryClient;

    @Override
    @Transactional
    public Warehouse createWarehouse(Warehouse warehouse) {
        log.info("Creating warehouse: {}", warehouse.getName());
        if (warehouseRepository.findByName(warehouse.getName()).isPresent()) {
            throw new BadRequestException("Warehouse with name " + warehouse.getName() + " already exists");
        }
        warehouse.setCurrentCapacity(0); // initially empty
        return warehouseRepository.save(warehouse);
    }

    @Override
    @Transactional(readOnly = true)
    public Warehouse getWarehouse(Long id) {
        return warehouseRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Warehouse not found with ID: " + id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<Warehouse> getAllWarehouses() {
        return warehouseRepository.findAll();
    }

    @Override
    @Transactional
    public Rack addRack(Long warehouseId, String rackCode) {
        log.info("Adding rack {} to warehouse ID {}", rackCode, warehouseId);
        getWarehouse(warehouseId); // validate warehouse exists

        if (rackRepository.findByWarehouseIdAndCode(warehouseId, rackCode).isPresent()) {
            throw new BadRequestException("Rack code already exists in this warehouse");
        }

        Rack rack = Rack.builder()
            .warehouseId(warehouseId)
            .code(rackCode)
            .build();

        return rackRepository.save(rack);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Rack> getRacksInWarehouse(Long warehouseId) {
        return rackRepository.findByWarehouseId(warehouseId);
    }

    @Override
    @Transactional
    public Shelf addShelf(Long rackId, String shelfCode) {
        log.info("Adding shelf {} to rack ID {}", shelfCode, rackId);
        rackRepository.findById(rackId)
            .orElseThrow(() -> new EntityNotFoundException("Rack not found with ID: " + rackId));

        if (shelfRepository.findByRackIdAndCode(rackId, shelfCode).isPresent()) {
            throw new BadRequestException("Shelf code already exists in this rack");
        }

        Shelf shelf = Shelf.builder()
            .rackId(rackId)
            .code(shelfCode)
            .build();

        return shelfRepository.save(shelf);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Shelf> getShelvesInRack(Long rackId) {
        return shelfRepository.findByRackId(rackId);
    }

    @Override
    @Transactional
    public Bin addBin(Long shelfId, String binCode) {
        log.info("Adding bin {} to shelf ID {}", binCode, shelfId);
        shelfRepository.findById(shelfId)
            .orElseThrow(() -> new EntityNotFoundException("Shelf not found with ID: " + shelfId));

        if (binRepository.findByShelfIdAndCode(shelfId, binCode).isPresent()) {
            throw new BadRequestException("Bin code already exists on this shelf");
        }

        Bin bin = Bin.builder()
            .shelfId(shelfId)
            .code(binCode)
            .build();

        return binRepository.save(bin);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Bin> getBinsInShelf(Long shelfId) {
        return binRepository.findByShelfId(shelfId);
    }

    @Override
    @Transactional
    public Bin assignProductToBin(Long binId, Long productId) {
        log.info("Assigning product ID {} to bin ID {}", productId, binId);
        Bin bin = binRepository.findById(binId)
            .orElseThrow(() -> new EntityNotFoundException("Bin not found with ID: " + binId));
        
        bin.setProductId(productId);
        return binRepository.save(bin);
    }

    @Override
    @Transactional
    public void transferStock(TransferStockRequest request) {
        log.info("Orchestrating stock transfer: product ID {}, from warehouse {} to {}",
            request.getProductId(), request.getSourceWarehouseId(), request.getDestWarehouseId());

        if (request.getSourceWarehouseId().equals(request.getDestWarehouseId())) {
            throw new BadRequestException("Source and destination warehouses must be different");
        }

        Warehouse source = getWarehouse(request.getSourceWarehouseId());
        Warehouse dest = getWarehouse(request.getDestWarehouseId());

        // Capacity safeguard
        if (dest.getCurrentCapacity() + request.getQuantity() > dest.getMaxCapacity()) {
            throw new BadRequestException("Transfer aborted: Destination warehouse capacity exceeded");
        }

        // Adjust inventories via Feign client
        try {
            // Deduct from source
            StockAdjustmentRequest deductRequest = StockAdjustmentRequest.builder()
                .productId(request.getProductId())
                .warehouseId(request.getSourceWarehouseId())
                .quantityChanged(-request.getQuantity())
                .type("TRANSFER")
                .notes(request.getNotes() != null ? request.getNotes() : "Stock transfer out")
                .build();
            inventoryClient.adjustStock(deductRequest);

            // Add to destination
            StockAdjustmentRequest addRequest = StockAdjustmentRequest.builder()
                .productId(request.getProductId())
                .warehouseId(request.getDestWarehouseId())
                .quantityChanged(request.getQuantity())
                .type("TRANSFER")
                .notes(request.getNotes() != null ? request.getNotes() : "Stock transfer in")
                .build();
            inventoryClient.adjustStock(addRequest);

        } catch (Exception e) {
            log.error("Stock adjustment Feign transaction failed: {}", e.getMessage());
            throw new BadRequestException("Failed to complete stock adjustment: " + e.getMessage());
        }

        // Update local capacities
        source.setCurrentCapacity(Math.max(0, source.getCurrentCapacity() - request.getQuantity()));
        dest.setCurrentCapacity(dest.getCurrentCapacity() + request.getQuantity());

        warehouseRepository.save(source);
        warehouseRepository.save(dest);
        
        log.info("Stock transfer successfully completed");
    }

    @Override
    @Transactional(readOnly = true)
    public double getWarehouseUtilization(Long id) {
        Warehouse warehouse = getWarehouse(id);
        if (warehouse.getMaxCapacity() == 0) {
            return 0.0;
        }
        return (double) warehouse.getCurrentCapacity() / warehouse.getMaxCapacity();
    }

    @Override
    @Transactional(readOnly = true)
    public int calculatePerformanceScore(Long id) {
        double utilization = getWarehouseUtilization(id);
        
        // Dynamic scoring logic: 
        // Peak efficiency is between 60% and 85% occupancy.
        // Under-utilization (<40%) or over-congestion (>90%) degrades score.
        if (utilization >= 0.60 && utilization <= 0.85) {
            return 100;
        } else if (utilization < 0.60) {
            // scale from 40 to 100
            return (int) (40.0 + (utilization / 0.60) * 60.0);
        } else {
            // scale down from 100 to 50 as it goes from 85% to 100% occupancy
            double excess = (utilization - 0.85) / 0.15; // 0 to 1
            return (int) (100.0 - (excess * 50.0));
        }
    }
}
