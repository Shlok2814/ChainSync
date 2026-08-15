import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout/Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Products } from './pages/Products';
import { Inventory } from './pages/Inventory';
import { Warehouses } from './pages/Warehouses';
import { Suppliers } from './pages/Suppliers';
import { Purchases } from './pages/Purchases';
import { Sales } from './pages/Sales';
import { Shipments } from './pages/Shipments';
import { AuditLogs } from './pages/AuditLogs';

import './App.css';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public authentication route */}
          <Route path="/login" element={<Login />} />

          {/* Secure workspace layout routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              
              {/* Products area - accessible to SuperAdmin, InventoryManager, and Employee */}
              <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'INVENTORY_MANAGER', 'EMPLOYEE']} />}>
                <Route path="/products" element={<Products />} />
              </Route>

              {/* Inventory area - accessible to roles dealing with stocks */}
              <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_MANAGER', 'PURCHASE_MANAGER', 'EMPLOYEE']} />}>
                <Route path="/inventory" element={<Inventory />} />
              </Route>

              {/* Warehouses area */}
              <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'WAREHOUSE_MANAGER', 'INVENTORY_MANAGER']} />}>
                <Route path="/warehouses" element={<Warehouses />} />
              </Route>

              {/* Suppliers area */}
              <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'PURCHASE_MANAGER']} />}>
                <Route path="/suppliers" element={<Suppliers />} />
              </Route>

              {/* Purchases area */}
              <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'PURCHASE_MANAGER']} />}>
                <Route path="/purchases" element={<Purchases />} />
              </Route>

              {/* Sales area */}
              <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'SALES_MANAGER', 'EMPLOYEE']} />}>
                <Route path="/sales" element={<Sales />} />
              </Route>

              {/* Shipments area */}
              <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN', 'WAREHOUSE_MANAGER', 'SALES_MANAGER']} />}>
                <Route path="/shipments" element={<Shipments />} />
              </Route>

              {/* Audit Logs - restricted to SuperAdmin */}
              <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']} />}>
                <Route path="/audit-logs" element={<AuditLogs />} />
              </Route>
            </Route>
          </Route>

          {/* Wildcard redirect */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};
export default App;
