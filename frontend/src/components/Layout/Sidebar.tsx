import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, 
  Package, 
  Boxes, 
  Warehouse, 
  Users, 
  ShoppingCart, 
  FileText, 
  Truck, 
  ShieldAlert,
  LogOut
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen }) => {
  const { user, logout } = useAuth();

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['SUPER_ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_MANAGER', 'PURCHASE_MANAGER', 'SALES_MANAGER', 'EMPLOYEE', 'VIEWER'] },
    { to: '/products', label: 'Products', icon: Package, roles: ['SUPER_ADMIN', 'INVENTORY_MANAGER', 'EMPLOYEE'] },
    { to: '/inventory', label: 'Inventory', icon: Boxes, roles: ['SUPER_ADMIN', 'INVENTORY_MANAGER', 'WAREHOUSE_MANAGER', 'PURCHASE_MANAGER', 'EMPLOYEE'] },
    { to: '/warehouses', label: 'Warehouses', icon: Warehouse, roles: ['SUPER_ADMIN', 'WAREHOUSE_MANAGER', 'INVENTORY_MANAGER'] },
    { to: '/suppliers', label: 'Suppliers', icon: Users, roles: ['SUPER_ADMIN', 'PURCHASE_MANAGER'] },
    { to: '/purchases', label: 'Purchase Orders', icon: ShoppingCart, roles: ['SUPER_ADMIN', 'PURCHASE_MANAGER'] },
    { to: '/sales', label: 'Sales Orders', icon: FileText, roles: ['SUPER_ADMIN', 'SALES_MANAGER', 'EMPLOYEE'] },
    { to: '/shipments', label: 'Shipments', icon: Truck, roles: ['SUPER_ADMIN', 'WAREHOUSE_MANAGER', 'SALES_MANAGER'] },
    { to: '/audit-logs', label: 'Audit Logs', icon: ShieldAlert, roles: ['SUPER_ADMIN'] },
  ];

  const filteredItems = navItems.filter(item => user && item.roles.includes(user.role));

  return (
    <aside className={`fixed top-0 left-0 z-40 w-64 h-screen pt-20 transition-transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 lg:translate-x-0`}>
      <div className="h-full px-4 py-4 overflow-y-auto flex flex-col justify-between custom-scrollbar">
        <ul className="space-y-2 font-medium">
          {filteredItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center p-3 rounded-xl transition-all duration-200 group ${
                      isActive
                        ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/30'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`
                  }
                >
                  <Icon className="w-5 h-5 transition duration-75" />
                  <span className="ml-3 text-sm">{item.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={logout}
            className="flex w-full items-center p-3 rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all duration-200"
          >
            <LogOut className="w-5 h-5" />
            <span className="ml-3 text-sm font-medium">Logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
