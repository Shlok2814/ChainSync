package com.supplyflow.purchase.service;

import com.supplyflow.purchase.entity.PurchaseOrder;

import java.util.List;

public interface PurchaseService {
    PurchaseOrder createPurchaseOrder(PurchaseOrder order);
    PurchaseOrder getPurchaseOrder(Long id);
    List<PurchaseOrder> getAllPurchaseOrders();
    PurchaseOrder updatePurchaseOrder(Long id, PurchaseOrder order);
    PurchaseOrder approvePurchaseOrder(Long id, String approvedBy);
    PurchaseOrder receivePurchaseOrder(Long id);
    PurchaseOrder cancelPurchaseOrder(Long id);
}
