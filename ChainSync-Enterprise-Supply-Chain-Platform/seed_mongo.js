db = db.getSiblingDB('supplyflow_db');
db.audit_logs.drop();
db.audit_logs.insertMany([
  {
    _class: "com.supplyflow.audit.entity.AuditLog",
    userEmail: "superadmin@supplyflow.com",
    action: "LOGIN_SUCCESS",
    resource: "USER",
    details: "Logged in to Executive Dashboard from Chrome / Windows 11",
    ipAddress: "192.168.1.45",
    timestamp: new Date(new Date().getTime() - 2.5 * 3600 * 1000)
  },
  {
    _class: "com.supplyflow.audit.entity.AuditLog",
    userEmail: "superadmin@supplyflow.com",
    action: "CREATE_PRODUCT",
    resource: "PRODUCT",
    details: "Created new product Samsung Galaxy S24 Ultra (SKU: SAM-S24U-256-BLK)",
    ipAddress: "192.168.1.45",
    timestamp: new Date(new Date().getTime() - 2.2 * 3600 * 1000)
  },
  {
    _class: "com.supplyflow.audit.entity.AuditLog",
    userEmail: "superadmin@supplyflow.com",
    action: "APPROVE_PURCHASE_ORDER",
    resource: "PURCHASE_ORDER",
    details: "Approved Purchase Order PO-0001 for Samsung India Electronics (Total: ₹9,097,717.40)",
    ipAddress: "192.168.1.45",
    timestamp: new Date(new Date().getTime() - 1.8 * 3600 * 1000)
  },
  {
    _class: "com.supplyflow.audit.entity.AuditLog",
    userEmail: "superadmin@supplyflow.com",
    action: "RECEIVE_PURCHASE_ORDER",
    resource: "PURCHASE_ORDER",
    details: "Marked Purchase Order PO-0001 as delivered, stocked items into Delhi Central Warehouse",
    ipAddress: "192.168.1.45",
    timestamp: new Date(new Date().getTime() - 1.5 * 3600 * 1000)
  },
  {
    _class: "com.supplyflow.audit.entity.AuditLog",
    userEmail: "superadmin@supplyflow.com",
    action: "PLACE_SALES_ORDER",
    resource: "SALES_ORDER",
    details: "Placed sales order SO-0002 for customer Amit Joshi (Total: ₹294,997.64)",
    ipAddress: "192.168.1.45",
    timestamp: new Date(new Date().getTime() - 0.8 * 3600 * 1000)
  },
  {
    _class: "com.supplyflow.audit.entity.AuditLog",
    userEmail: "superadmin@supplyflow.com",
    action: "CREATE_SHIPMENT",
    resource: "SHIPMENT",
    details: "Dispatched shipment SF-TRK-9910234002 for sales order SO-0002. Carrier: BlueDart, Driver: Anil Sharma",
    ipAddress: "192.168.1.45",
    timestamp: new Date(new Date().getTime() - 0.4 * 3600 * 1000)
  }
]);
print("Connected MongoDB audit logs seeded successfully!");
