// ─── CHAINSYNC UNIFIED STATIC DATASET ───────────────────────────────────────
// Single source of truth used by every page. All entries are interconnected.

export const WAREHOUSES = [
  { id: 1, name: 'Delhi Central Warehouse',     location: 'Connaught Place, New Delhi',       maxCapacity: 5000, currentCapacity: 3420, status: 'ACTIVE',   manager: 'Rajiv Mehta',   phone: '+91-11-4567-8901', racks: 48, performanceScore: 91 },
  { id: 2, name: 'Mumbai Distribution Hub',     location: 'Andheri East, Mumbai',             maxCapacity: 8000, currentCapacity: 6150, status: 'ACTIVE',   manager: 'Sunita Patel',  phone: '+91-22-6789-0123', racks: 72, performanceScore: 87 },
  { id: 3, name: 'Bangalore Tech Park Store',   location: 'Whitefield, Bengaluru',            maxCapacity: 4000, currentCapacity: 1200, status: 'ACTIVE',   manager: 'Kiran Reddy',   phone: '+91-80-3456-7890', racks: 36, performanceScore: 94 },
  { id: 4, name: 'Chennai Logistics Center',    location: 'Ambattur Industrial Estate, Chennai', maxCapacity: 6000, currentCapacity: 4880, status: 'ACTIVE', manager: 'Pradeep Kumar', phone: '+91-44-5678-9012', racks: 60, performanceScore: 89 },
];

export const CATEGORIES = [
  { id: 1, name: 'Smartphones' },
  { id: 2, name: 'Laptops & Computers' },
  { id: 3, name: 'Audio & Headphones' },
  { id: 4, name: 'Accessories' },
  { id: 5, name: 'Television' },
];

export const BRANDS = [
  { id: 1, name: 'Samsung' },
  { id: 2, name: 'Apple' },
  { id: 3, name: 'Dell' },
  { id: 4, name: 'Logitech' },
  { id: 5, name: 'Sony' },
];

export const SUPPLIERS = [
  { id: 1, name: 'Samsung India Electronics Pvt Ltd', contactPerson: 'Arun Sharma',    email: 'arun.sharma@samsung.in',    phone: '+91-98765-43210', city: 'Gurugram',   rating: 4.8, trustScore: 96, totalOrders: 24, onTimeDelivery: 98, brandId: 1 },
  { id: 2, name: 'Apple India Pvt Ltd',                contactPerson: 'Neha Singh',     email: 'neha.singh@apple.in',       phone: '+91-87654-32109', city: 'Bangalore',  rating: 4.9, trustScore: 99, totalOrders: 18, onTimeDelivery: 99, brandId: 2 },
  { id: 3, name: 'Dell Technologies India',            contactPerson: 'Vikram Joshi',   email: 'vikram.joshi@dell.com',     phone: '+91-76543-21098', city: 'Hyderabad',  rating: 4.6, trustScore: 92, totalOrders: 31, onTimeDelivery: 95, brandId: 3 },
  { id: 4, name: 'Logitech India Distribution',        contactPerson: 'Meera Pillai',   email: 'meera.pillai@logitech.com', phone: '+91-65432-10987', city: 'Pune',       rating: 4.5, trustScore: 88, totalOrders: 15, onTimeDelivery: 93, brandId: 4 },
  { id: 5, name: 'Sony India Pvt Ltd',                 contactPerson: 'Suresh Nair',    email: 'suresh.nair@sony.in',       phone: '+91-54321-09876', city: 'Mumbai',     rating: 4.7, trustScore: 94, totalOrders: 22, onTimeDelivery: 97, brandId: 5 },
];

export const PRODUCTS = [
  { id: 1, sku: 'SAM-S24U-256-BLK', name: 'Samsung Galaxy S24 Ultra',       categoryId: 1, brandId: 1, price: 134999, costPrice: 98000, description: '12GB RAM, 256GB, 200MP Camera, Titanium Black',   supplierId: 1 },
  { id: 2, sku: 'APL-I15PM-256-BLK', name: 'Apple iPhone 15 Pro Max',       categoryId: 1, brandId: 2, price: 159900, costPrice: 115000, description: '8GB RAM, 256GB, A17 Pro Chip, Titanium Design',  supplierId: 2 },
  { id: 3, sku: 'DL-XPS15-512-SLV',  name: 'Dell XPS 15 Laptop',            categoryId: 2, brandId: 3, price: 189990, costPrice: 140000, description: 'Intel i9, 32GB RAM, 512GB SSD, OLED Display',   supplierId: 3 },
  { id: 4, sku: 'APL-MBP14-512-SPC', name: 'Apple MacBook Pro 14"',         categoryId: 2, brandId: 2, price: 214900, costPrice: 158000, description: 'M3 Pro Chip, 18GB RAM, 512GB SSD, Space Black', supplierId: 2 },
  { id: 5, sku: 'SNY-WH1000XM5-BLK', name: 'Sony WH-1000XM5 Headphones',   categoryId: 3, brandId: 5, price: 29990,  costPrice: 20000,  description: '30hr Battery, LDAC Audio, Multipoint Connection', supplierId: 5 },
  { id: 6, sku: 'LGT-MXM3S-GRY',     name: 'Logitech MX Master 3S Mouse',  categoryId: 4, brandId: 4, price: 9995,   costPrice: 6500,   description: '8K DPI Sensor, Quiet Clicks, USB-C Charging',    supplierId: 4 },
  { id: 7, sku: 'SAM-65Q80C-BLK',    name: 'Samsung 65" QLED Smart TV',    categoryId: 5, brandId: 1, price: 134990, costPrice: 95000,  description: '4K QLED, 120Hz, Tizen OS, Quantum Processor',    supplierId: 1 },
];

export const INVENTORY = [
  // Delhi Warehouse
  { id: 1, productId: 1, warehouseId: 1, quantity: 145, reorderPoint: 50, status: 'IN_STOCK'    },
  { id: 2, productId: 2, warehouseId: 1, quantity: 38,  reorderPoint: 40, status: 'LOW_STOCK'   },
  { id: 3, productId: 7, warehouseId: 1, quantity: 62,  reorderPoint: 20, status: 'IN_STOCK'    },
  // Mumbai Warehouse
  { id: 4, productId: 3, warehouseId: 2, quantity: 89,  reorderPoint: 30, status: 'IN_STOCK'    },
  { id: 5, productId: 4, warehouseId: 2, quantity: 54,  reorderPoint: 25, status: 'IN_STOCK'    },
  { id: 6, productId: 5, warehouseId: 2, quantity: 210, reorderPoint: 50, status: 'IN_STOCK'    },
  // Bangalore Warehouse
  { id: 7, productId: 6, warehouseId: 3, quantity: 18,  reorderPoint: 30, status: 'LOW_STOCK'   },
  { id: 8, productId: 1, warehouseId: 3, quantity: 72,  reorderPoint: 40, status: 'IN_STOCK'    },
  // Chennai Warehouse
  { id: 9, productId: 2, warehouseId: 4, quantity: 95,  reorderPoint: 35, status: 'IN_STOCK'    },
];

export const PURCHASE_ORDERS = [
  {
    id: 1, poNumber: 'PO-2025-001', supplierId: 1, warehouseId: 1,
    status: 'DELIVERED', orderDate: '2025-12-10', expectedDate: '2025-12-20', deliveredDate: '2025-12-19',
    items: [
      { productId: 1, quantity: 200, unitPrice: 98000, totalPrice: 19600000 },
      { productId: 7, quantity: 100, unitPrice: 95000, totalPrice:  9500000 },
    ],
    totalAmount: 29100000,
  },
  {
    id: 2, poNumber: 'PO-2025-002', supplierId: 2, warehouseId: 2,
    status: 'APPROVED', orderDate: '2025-12-28', expectedDate: '2026-01-10', deliveredDate: null,
    items: [
      { productId: 3, quantity: 100, unitPrice: 140000, totalPrice: 14000000 },
      { productId: 4, quantity:  60, unitPrice: 158000, totalPrice:  9480000 },
    ],
    totalAmount: 23480000,
  },
  {
    id: 3, poNumber: 'PO-2026-001', supplierId: 5, warehouseId: 2,
    status: 'PENDING', orderDate: '2026-01-05', expectedDate: '2026-01-20', deliveredDate: null,
    items: [
      { productId: 5, quantity: 300, unitPrice: 20000, totalPrice: 6000000 },
    ],
    totalAmount: 6000000,
  },
  {
    id: 4, poNumber: 'PO-2026-002', supplierId: 4, warehouseId: 3,
    status: 'PENDING', orderDate: '2026-01-12', expectedDate: '2026-01-25', deliveredDate: null,
    items: [
      { productId: 6, quantity: 500, unitPrice: 6500, totalPrice: 3250000 },
    ],
    totalAmount: 3250000,
  },
];

export const SALES_ORDERS = [
  {
    id: 1, orderNumber: 'SO-2025-001',
    customer: 'Priya Sharma', email: 'priya.sharma@techcorp.in', phone: '+91-99887-76655',
    status: 'DELIVERED', orderDate: '2025-12-22', deliveryDate: '2025-12-28', warehouseId: 1,
    items: [
      { productId: 1, quantity: 5, unitPrice: 134999, totalPrice:  674995 },
      { productId: 5, quantity: 3, unitPrice:  29990, totalPrice:   89970 },
    ],
    subtotal: 764965, tax: 137693, totalAmount: 902658,
  },
  {
    id: 2, orderNumber: 'SO-2026-001',
    customer: 'Amit Joshi', email: 'amit.joshi@startupindia.com', phone: '+91-88776-65544',
    status: 'PROCESSING', orderDate: '2026-01-08', deliveryDate: null, warehouseId: 2,
    items: [
      { productId: 3, quantity: 2, unitPrice: 189990, totalPrice: 379980 },
      { productId: 6, quantity: 4, unitPrice:   9995, totalPrice:  39980 },
    ],
    subtotal: 419960, tax: 75592, totalAmount: 495552,
  },
];

export const SHIPMENTS = [
  {
    id: 1, trackingNumber: 'SF-TRK-9910234001', salesOrderId: 1,
    carrier: 'BlueDart Express',
    origin: 'Delhi Central Warehouse, Connaught Place, New Delhi',
    destination: 'Priya Sharma, 42-B Sector 18, Noida, UP - 201301',
    status: 'DELIVERED',
    dispatchDate: '2025-12-23', estimatedDelivery: '2025-12-28', actualDelivery: '2025-12-27',
    driver: 'Anil Sharma', driverPhone: '+91-98765-11223',
    vehicleNumber: 'DL-01-AB-1234', weight: '4.2 kg',
  },
  {
    id: 2, trackingNumber: 'SF-TRK-9910234002', salesOrderId: 2,
    carrier: 'Delhivery',
    origin: 'Mumbai Distribution Hub, Andheri East, Mumbai',
    destination: 'Amit Joshi, 8th Floor, DLF Cyber City, Gurugram, HR - 122002',
    status: 'IN_TRANSIT',
    dispatchDate: '2026-01-09', estimatedDelivery: '2026-01-14', actualDelivery: null,
    driver: 'Ramesh Verma', driverPhone: '+91-91234-55678',
    vehicleNumber: 'MH-01-CD-5678', weight: '6.8 kg',
  },
];

export const AUDIT_LOGS = [
  { id: 'alog-001', userEmail: 'superadmin@chainsync.in', action: 'LOGIN_SUCCESS',          resource: 'USER',           details: 'Logged in to Executive Dashboard from Chrome / Windows 11',                            timestamp: '2026-01-09T09:15:00Z' },
  { id: 'alog-002', userEmail: 'superadmin@chainsync.in', action: 'CREATE_PRODUCT',         resource: 'PRODUCT',        details: 'Registered new product: Samsung 65" QLED Smart TV (SKU: SAM-65Q80C-BLK)',               timestamp: '2026-01-09T09:32:00Z' },
  { id: 'alog-003', userEmail: 'superadmin@chainsync.in', action: 'APPROVE_PURCHASE_ORDER', resource: 'PURCHASE_ORDER', details: 'Approved PO-2025-002 from Apple India Pvt Ltd (₹2.35 Crore) → Mumbai Distribution Hub', timestamp: '2026-01-09T10:05:00Z' },
  { id: 'alog-004', userEmail: 'superadmin@chainsync.in', action: 'CREATE_SALES_ORDER',     resource: 'SALES_ORDER',    details: 'Created sales order SO-2026-001 for Amit Joshi (₹4,95,552)',                             timestamp: '2026-01-09T11:20:00Z' },
  { id: 'alog-005', userEmail: 'superadmin@chainsync.in', action: 'DISPATCH_SHIPMENT',      resource: 'SHIPMENT',       details: 'Dispatched SF-TRK-9910234002 via Delhivery, Driver: Ramesh Verma (MH-01-CD-5678)',      timestamp: '2026-01-09T13:45:00Z' },
  { id: 'alog-006', userEmail: 'superadmin@chainsync.in', action: 'UPDATE_INVENTORY',       resource: 'INVENTORY',      details: 'Flagged LOW_STOCK alert: Apple iPhone 15 Pro Max at Delhi Central Warehouse (38 units)', timestamp: '2026-01-09T14:30:00Z' },
];
