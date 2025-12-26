'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import GlassBox from '@/components/common/GlassBox';
import Header from '@/components/layout/Header';

interface MenuItem {
  id: string;
  label: string;
  icon: string;
  path: string;
  color: 'light' | 'dark';
}

const menuItems: MenuItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊', path: '/dashboard', color: 'light' },
  { id: 'orders', label: 'Orders', icon: '🛒', path: '/dashboard/orders', color: 'dark' },
  { id: 'menu', label: 'Menu', icon: '📋', path: '/dashboard/menu', color: 'light' },
  { id: 'customers', label: 'Customers', icon: '👥', path: '/dashboard/customers', color: 'dark' },
  { id: 'analytics', label: 'Analytics', icon: '📈', path: '/dashboard/analytics', color: 'light' },
  { id: 'staff', label: 'Staff', icon: '👔', path: '/dashboard/staff', color: 'dark' },
  { id: 'training', label: 'Training', icon: '🎓', path: '/dashboard/training', color: 'light' },
  { id: 'billing', label: 'Billing', icon: '💳', path: '/dashboard/billing', color: 'dark' },
  { id: 'payments', label: 'Payments', icon: '💰', path: '/dashboard/payments', color: 'light' },
  { id: 'promotions', label: 'Promotions', icon: '🎁', path: '/dashboard/promotions', color: 'dark' },
  { id: 'inventory', label: 'Inventory', icon: '📦', path: '/dashboard/inventory', color: 'light' },
  { id: 'usage', label: 'Usage', icon: '📊', path: '/dashboard/usage', color: 'dark' },
  { id: 'features', label: 'Features', icon: '✨', path: '/dashboard/features', color: 'light' },
  { id: 'settings', label: 'Settings', icon: '⚙️', path: '/dashboard/settings', color: 'dark' },
  { id: 'theme', label: 'Theme', icon: '🎨', path: '/dashboard/settings/theme', color: 'light' },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const activeItem = menuItems.find(item => pathname === item.path || pathname.startsWith(item.path + '/'));

  const handleMenuClick = (path: string) => {
    router.push(path);
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#FEFAF4' }}>
      <Header />
      
      <div className="flex flex-grow pt-28 pb-2 px-0.5">
        <div className="max-w-[98%] mx-auto flex gap-2 w-full">
          {/* Sidebar */}
          <motion.aside
            initial={false}
            animate={{ 
              width: isSidebarOpen ? '280px' : '0px',
              opacity: isSidebarOpen ? 1 : 0
            }}
            transition={{ duration: 0.3 }}
            className={`flex-shrink-0 overflow-hidden ${isSidebarOpen ? '' : 'pointer-events-none'}`}
          >
            <GlassBox className="p-4 h-full sticky top-28">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-green-800">Menu</h2>
                <button
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  className="text-green-700 hover:text-green-800 p-1 rounded hover:bg-green-100 transition-colors"
                  aria-label="Toggle sidebar"
                >
                  {isSidebarOpen ? '←' : '→'}
                </button>
              </div>
              
              <nav className="space-y-2 max-h-[calc(100vh-200px)] overflow-y-auto">
                {menuItems.map((item) => {
                  const isActive = activeItem?.id === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      onClick={() => handleMenuClick(item.path)}
                      whileHover={{ scale: 1.02, x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      className={`w-full text-left p-4 rounded-lg transition-all ${
                        isActive
                          ? item.color === 'dark'
                            ? 'bg-green-800 text-white shadow-lg'
                            : 'bg-lime-400 text-green-800 shadow-lg'
                          : item.color === 'dark'
                          ? 'bg-white/10 text-green-800 hover:bg-white/20'
                          : 'bg-green-50 text-green-700 hover:bg-green-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{item.icon}</span>
                        <span className="font-semibold">{item.label}</span>
                      </div>
                    </motion.button>
                  );
                })}
              </nav>
            </GlassBox>
          </motion.aside>

          {/* Main Content */}
          <div className="flex-grow min-w-0">
            <GlassBox className="p-6 lg:p-8 min-h-full">
              {children}
            </GlassBox>
          </div>
        </div>
      </div>

      {/* Floating Sidebar Toggle Button (when sidebar is hidden) */}
      {!isSidebarOpen && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          onClick={() => setIsSidebarOpen(true)}
          className="fixed left-4 top-32 z-50 bg-lime-400 text-green-800 p-3 rounded-full shadow-lg hover:bg-lime-300 transition-colors"
          aria-label="Show sidebar"
        >
          <span className="text-2xl">☰</span>
        </motion.button>
      )}
    </div>
  );
}

