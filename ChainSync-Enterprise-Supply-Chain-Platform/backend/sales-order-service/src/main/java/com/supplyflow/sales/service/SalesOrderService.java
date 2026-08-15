package com.supplyflow.sales.service;

import com.supplyflow.sales.entity.SalesOrder;

import java.util.List;

public interface SalesOrderService {
    SalesOrder placeOrder(SalesOrder order);
    SalesOrder getOrder(Long id);
    List<SalesOrder> getAllOrders();
    SalesOrder updateOrderStatus(Long id, String status);
    SalesOrder cancelOrder(Long id);
}
