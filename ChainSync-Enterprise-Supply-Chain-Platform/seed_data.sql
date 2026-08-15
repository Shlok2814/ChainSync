-- ============================================================
-- SupplyFlow Connected Production Dataset (Exactly 4 Warehouses)
-- ============================================================

-- Clean up existing data first to avoid duplicate primary keys or conflicts
TRUNCATE TABLE shipment_status_logs CASCADE;
TRUNCATE TABLE shipments CASCADE;
TRUNCATE TABLE sales_order_items CASCADE;
TRUNCATE TABLE sales_orders CASCADE;
TRUNCATE TABLE purchase_order_items CASCADE;
TRUNCATE TABLE purchase_orders CASCADE;
TRUNCATE TABLE inventories CASCADE;
TRUNCATE TABLE racks CASCADE;
TRUNCATE TABLE shelves CASCADE;
TRUNCATE TABLE bins CASCADE;
TRUNCATE TABLE products CASCADE;
TRUNCATE TABLE brands CASCADE;
TRUNCATE TABLE categories CASCADE;
TRUNCATE TABLE suppliers CASCADE;
TRUNCATE TABLE warehouses CASCADE;

-- Restart sequences
ALTER SEQUENCE warehouses_id_seq RESTART WITH 1;
ALTER SEQUENCE suppliers_id_seq RESTART WITH 1;
ALTER SEQUENCE categories_id_seq RESTART WITH 1;
ALTER SEQUENCE brands_id_seq RESTART WITH 1;
ALTER SEQUENCE products_id_seq RESTART WITH 1;
ALTER SEQUENCE inventories_id_seq RESTART WITH 1;
ALTER SEQUENCE purchase_orders_id_seq RESTART WITH 1;
ALTER SEQUENCE purchase_order_items_id_seq RESTART WITH 1;
ALTER SEQUENCE sales_orders_id_seq RESTART WITH 1;
ALTER SEQUENCE sales_order_items_id_seq RESTART WITH 1;
ALTER SEQUENCE shipments_id_seq RESTART WITH 1;
ALTER SEQUENCE racks_id_seq RESTART WITH 1;
ALTER SEQUENCE shelves_id_seq RESTART WITH 1;
ALTER SEQUENCE bins_id_seq RESTART WITH 1;

-- ─── WAREHOUSES (Exactly 4) ──────────────────────────────────
INSERT INTO warehouses (name, location, max_capacity, current_capacity, deleted, created_at, updated_at) VALUES
('Delhi Central Warehouse',  'Connaught Place, New Delhi',      5000, 3240, false, NOW(), NOW()),
('Mumbai Distribution Hub',  'Andheri East, Mumbai',            8000, 5120, false, NOW(), NOW()),
('Bangalore Tech Park',      'Whitefield, Bangalore',           3000, 1870, false, NOW(), NOW()),
('Chennai Logistics Center', 'Ambattur Industrial Estate, Chennai', 4000, 2650, false, NOW(), NOW());

-- ─── SUPPLIERS ──────────────────────────────────────────────
INSERT INTO suppliers (name, email, phone, address, rating, trust_score, created_at, updated_at) VALUES
('Samsung India Electronics',  'procurement@samsung-india.com', '+91-9800001111', 'DLF Centre, Sansad Marg, New Delhi', 4.8, 96, NOW(), NOW()),
('Apple India',        'b2b@apple-india.com',           '+91-9800002222', 'Bandra Kurla Complex, Mumbai',      4.9, 98, NOW(), NOW()),
('Dell Technologies India',    'enterprise@dell-india.com',      '+91-9800003333', 'EOIZ Industrial Area, Bangalore',     4.5, 88, NOW(), NOW()),
('Logitech International',  'sales@logitech-in.com',          '+91-9800004444', 'DLF Cyber City, Gurugram',    4.3, 82, NOW(), NOW()),
('Sony India',                 'sales@sony-in.com',              '+91-9800005555', 'World Trade Center, Mumbai',         4.7, 94, NOW(), NOW());

-- ─── CATEGORIES ─────────────────────────────────────────────
INSERT INTO categories (name, description, created_at, updated_at) VALUES
('Smartphones',      'Mobile phones and flagship devices',                    NOW(), NOW()),
('Tablets',          'iPad, Android tablets and e-readers',                   NOW(), NOW()),
('Laptops',          'Personal and professional portable computers',           NOW(), NOW()),
('Peripherals',      'Keyboards, mice, monitors and input devices',           NOW(), NOW());

-- ─── BRANDS ─────────────────────────────────────────────────
INSERT INTO brands (name, description, created_at, updated_at) VALUES
('Samsung',  'South Korean multinational electronics corporation',  NOW(), NOW()),
('Apple',    'American multinational technology company',           NOW(), NOW()),
('Dell',     'American multinational computer technology company',  NOW(), NOW()),
('Logitech', 'Swiss multinational peripherals and software company',NOW(), NOW()),
('Sony',     'Japanese multinational conglomerate corporation',     NOW(), NOW());

-- ─── PRODUCTS (Exactly 7 products) ───────────────────────────
INSERT INTO products (name, sku, description, price, unit, barcode, active, deleted, brand_id, category_id, created_at, updated_at) VALUES
('Samsung Galaxy S24 Ultra',    'SAM-S24U-256-BLK', 'Flagship smartphone with S Pen, 200MP camera',          124999.00, 'PIECE', '8801643936556', true, false, 1, 1, NOW(), NOW()),
('Samsung Galaxy Tab S9',       'SAM-TABS9-128-GRY','Premium Android tablet with AMOLED display',              72999.00, 'PIECE', '8801643936558',  true, false, 1, 2, NOW(), NOW()),
('iPhone 15 Pro Max',           'APL-I15PM-256-BLK','Apple flagship with titanium design and A17 Pro chip',   159900.00, 'PIECE', '194253408697',   true, false, 2, 1, NOW(), NOW()),
('Apple iPad Pro 12.9"',        'APL-IPADP-256-GRY','Most powerful iPad with M2 chip',                        112900.00,'PIECE', '194253408699',   true, false, 2, 2, NOW(), NOW()),
('Dell XPS 15 Laptop',          'DL-XPS15-512-SLV', 'Premium 15-inch laptop with OLED display',               189990.00,'PIECE', '884116432501',   true, false, 3, 3, NOW(), NOW()),
('Logitech MX Master 3S',       'LGT-MXM3S-BLK',    'Advanced wireless mouse for productivity',               10995.00, 'PIECE', '5099206098879',  true, false, 4, 4, NOW(), NOW()),
('Sony WH-1000XM5',             'SNY-WH1000XM5-BLK','Industry-leading noise cancelling headphones',           29990.00, 'PIECE', '4548736121065',  true, false, 5, 4, NOW(), NOW());

-- ─── INVENTORIES ────────────────────────────────────────────
INSERT INTO inventories (product_id, warehouse_id, quantity, reorder_point, status, created_at, updated_at) VALUES
-- Delhi Central Warehouse
(1,  1,  80, 20, 'IN_STOCK',     NOW(), NOW()),
(2,  1,  12, 15, 'LOW_STOCK',    NOW(), NOW()),
(5,  1,   5, 10, 'LOW_STOCK',    NOW(), NOW()),
-- Mumbai Distribution Hub
(3,  2,  45, 15, 'IN_STOCK',     NOW(), NOW()),
(6,  2, 120, 30, 'IN_STOCK',     NOW(), NOW()),
-- Bangalore Tech Park
(5,  3,  25, 10, 'IN_STOCK',     NOW(), NOW()),
(6,  3,  15, 25, 'LOW_STOCK',    NOW(), NOW()),
-- Chennai Logistics Center
(4,  4,  30, 10, 'IN_STOCK',     NOW(), NOW()),
(7,  4,   4,  8, 'LOW_STOCK',    NOW(), NOW());

-- ─── PURCHASE ORDERS (Exactly 4 Purchase Orders) ──────────────
INSERT INTO purchase_orders (supplier_id, warehouse_id, status, sub_total, tax_amount, total_amount, approved_by, created_at, updated_at) VALUES
-- Samsung India Electronics -> Delhi Central Warehouse
(1, 1, 'DELIVERED',  7709930.00, 1387787.40,  9097717.40, 'superadmin@supplyflow.com', NOW() - INTERVAL '25 days', NOW() - INTERVAL '20 days'),
-- Apple India -> Mumbai Distribution Hub
(2, 2, 'DELIVERED',  6396000.00, 1151280.00,  7547280.00, 'superadmin@supplyflow.com', NOW() - INTERVAL '22 days', NOW() - INTERVAL '18 days'),
-- Dell Technologies India -> Bangalore Tech Park
(3, 3, 'APPROVED',   2849850.00,  512973.00,  3362823.00, 'superadmin@supplyflow.com', NOW() - INTERVAL '18 days', NOW() - INTERVAL '14 days'),
-- Logitech International -> Chennai Logistics Center
(4, 4, 'PENDING',    1099500.00,  197910.00,  1297410.00, NULL,                         NOW() - INTERVAL '5 days',  NOW() - INTERVAL '5 days');

-- ─── PURCHASE ORDER ITEMS ────────────────────────────────────
INSERT INTO purchase_order_items (purchase_order_id, product_id, quantity, unit_price) VALUES
(1, 1, 50, 124999.00),
(1, 2, 20, 72999.00 ),
(2, 3, 40, 159900.00),
(3, 5, 15, 189990.00),
(4, 6, 100, 10995.00);

-- ─── SALES ORDERS (Exactly 2 Sales Invoices) ──────────────────
INSERT INTO sales_orders (customer_name, email, warehouse_id, status, sub_total, discount_amount, tax_amount, total_amount, coupon_code, created_at, updated_at) VALUES
('Priya Sharma',       'priya.sharma@gmail.com',       2, 'DELIVERED',  159900.00,    0.00, 28782.00,  188682.00, NULL,        NOW() - INTERVAL '20 days', NOW() - INTERVAL '18 days'),
('Amit Joshi',         'amit.joshi@gmail.com',         1, 'SHIPPED',    249998.00,    0.00, 44999.64,  294997.64, NULL,        NOW() - INTERVAL '4 days',  NOW() - INTERVAL '4 days');

-- ─── SALES ORDER ITEMS ───────────────────────────────────────
INSERT INTO sales_order_items (sales_order_id, product_id, quantity, unit_price) VALUES
(1,   3, 1, 159900.00),
(2,   1, 2, 124999.00);

-- ─── SHIPMENTS (Exactly 2 Shipments matching Sales Orders) ────
INSERT INTO shipments (sales_order_id, tracking_number, status, driver_name, driver_phone, vehicle_number, delivery_notes, created_at, updated_at) VALUES
(1,  'SF-TRK-8823719001', 'DELIVERED',  'Ramesh Yadav',    '+91-9711001111', 'MH-01-AB-1234', 'Delivered to building reception', NOW() - INTERVAL '18 days', NOW() - INTERVAL '17 days'),
(2,  'SF-TRK-9910234002', 'IN_TRANSIT', 'Anil Sharma',     '+91-9711003333', 'DL-05-ZA-9012', 'Dispatched from Delhi warehouse, currently in transit near Jaipur.',  NOW() - INTERVAL '4 days',  NOW() - INTERVAL '4 days');

-- ─── RACKS (warehouse structure) ─────────────────────────────
INSERT INTO racks (code, warehouse_id) VALUES
('RACK-A', 1), ('RACK-B', 1),
('RACK-A', 2), ('RACK-B', 2),
('RACK-A', 3),
('RACK-A', 4);

-- ─── SHELVES ─────────────────────────────────────────────────
INSERT INTO shelves (code, rack_id) VALUES
('SHELF-A1', 1), ('SHELF-A2', 1),
('SHELF-B1', 2), ('SHELF-B2', 2),
('SHELF-A1', 3), ('SHELF-A2', 3),
('SHELF-A1', 5),
('SHELF-A1', 6);

-- ─── BINS ────────────────────────────────────────────────────
INSERT INTO bins (code, shelf_id, product_id) VALUES
('BIN-A1-01', 1, 1),
('BIN-A1-02', 1, 2),
('BIN-A2-01', 2, 5),
('BIN-B1-01', 3, 3),
('BIN-B2-01', 4, 6),
('BIN-A1-01', 5, 5);

-- Verify everything inserted correctly
SELECT 'warehouses' AS tbl, COUNT(*) AS cnt FROM warehouses
UNION ALL SELECT 'suppliers',    COUNT(*) FROM suppliers
UNION ALL SELECT 'categories',   COUNT(*) FROM categories
UNION ALL SELECT 'brands',       COUNT(*) FROM brands
UNION ALL SELECT 'products',     COUNT(*) FROM products
UNION ALL SELECT 'inventories',  COUNT(*) FROM inventories
UNION ALL SELECT 'purchase_orders', COUNT(*) FROM purchase_orders
UNION ALL SELECT 'sales_orders', COUNT(*) FROM sales_orders
UNION ALL SELECT 'shipments',    COUNT(*) FROM shipments;
