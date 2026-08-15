package com.supplyflow.common.dto;

/**
 * Enterprise user roles authorizing access to specific resources and endpoints.
 */
public enum UserRole {
    SUPER_ADMIN,
    INVENTORY_MANAGER,
    WAREHOUSE_MANAGER,
    PURCHASE_MANAGER,
    SALES_MANAGER,
    SUPPLIER,
    EMPLOYEE,
    VIEWER
}
