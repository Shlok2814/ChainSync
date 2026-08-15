import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { 
  Bell, 
  Menu, 
  Sun, 
  Moon, 
  User as UserIcon,
  Check
} from 'lucide-react';

interface NavbarProps {
  onToggleSidebar: () => void;
}

interface NotificationItem {
  id: string;
  message: string;
  type: string;
  isRead: boolean;
  timestamp: string;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const { user } = useAuth();
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('theme') === 'dark';
  });
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Fetch notifications initially
  useEffect(() => {
    if (user) {
      fetchNotifications();
      // Set short interval polling as a backup to WebSocket for demo reliability
      const interval = setInterval(fetchNotifications, 15000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/api/v1/notifications?onlyUnread=true');
      setNotifications(res.data);
    } catch (e) {
      console.warn("Failed to fetch alerts list");
    }
  };

  const handleMarkAsRead = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.put(`/api/v1/notifications/${id}/read`);
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const getRoleColor = (role?: string) => {
    switch (role) {
      case 'SUPER_ADMIN': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300';
      case 'INVENTORY_MANAGER':
      case 'WAREHOUSE_MANAGER':
      case 'PURCHASE_MANAGER':
      case 'SALES_MANAGER': return 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300';
      case 'EMPLOYEE': return 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300';
      default: return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300';
    }
  };

  return (
    <nav className="fixed top-0 z-50 w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      <div className="px-4 py-3 lg:px-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center justify-start">
            <button
              onClick={onToggleSidebar}
              className="p-2 mr-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg lg:hidden"
            >
              <Menu className="w-6 h-6" />
            </button>
            <a href="/dashboard" className="flex ml-2 md:mr-24 items-center">
              <span className="self-center text-xl font-bold tracking-tight text-brand-600 dark:text-brand-400">
                ChainSync
              </span>
            </a>
          </div>

          <div className="flex items-center space-x-2">
            {/* Dark Mode Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2.5 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2.5 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl relative"
              >
                <Bell className="w-5 h-5" />
                {notifications.length > 0 && (
                  <span className="absolute top-2.5 right-2.5 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                  </span>
                )}
              </button>

              {/* Notification Popover Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 glass rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden py-1 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-4 py-2.5 font-bold text-sm border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                    <span>In-App Alerts</span>
                    {notifications.length > 0 && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300">
                        {notifications.length} new
                      </span>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto custom-scrollbar">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-8 text-center text-slate-400 dark:text-slate-500 text-sm">
                        No unread notifications
                      </div>
                    ) : (
                      notifications.map(item => (
                        <div
                          key={item.id}
                          className="px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800/40 flex justify-between items-start gap-2"
                        >
                          <div>
                            <p className="text-xs font-semibold text-brand-600 dark:text-brand-400 mb-0.5">
                              {item.type}
                            </p>
                            <p className="text-xs text-slate-700 dark:text-slate-300">
                              {item.message}
                            </p>
                          </div>
                          <button
                            onClick={(e) => handleMarkAsRead(item.id, e)}
                            className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-green-500"
                            title="Mark as read"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Detail Badge */}
            {user && (
              <div className="flex items-center space-x-2 pl-2 border-l border-slate-200 dark:border-slate-800">
                <div className="hidden md:flex flex-col text-right">
                  <span className="text-xs font-bold leading-none">{user.name || user.email.split('@')[0]}</span>
                  <span className={`inline-block text-[10px] mt-1 font-semibold px-2 py-0.5 rounded-full uppercase scale-90 origin-right ${getRoleColor(user.role)}`}>
                    {user.role.replace('_', ' ')}
                  </span>
                </div>
                <div className="w-9 h-9 rounded-xl bg-brand-500 text-white flex items-center justify-center font-bold">
                  <UserIcon className="w-4 h-4" />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
