'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import GlassBox from '@/components/common/GlassBox';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  activeMenuItems: number;
  categories: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    totalRevenue: 0,
    activeMenuItems: 0,
    categories: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    // Fetch dashboard data
    const fetchData = async () => {
      try {
        // Fetch orders, menu items, categories
        const [ordersRes, menuRes] = await Promise.all([
          fetch(`${API_URL}/orders`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/menu/categories`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const orders = ordersRes.ok ? await ordersRes.json() : [];
        const categories = menuRes.ok ? await menuRes.json() : [];
        
        // Get items for each category
        const itemsRes = await fetch(`${API_URL}/menu/items`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const items = itemsRes.ok ? await itemsRes.json() : [];

        setStats({
          totalOrders: orders.length || 0,
          totalRevenue: orders.reduce((sum: number, o: any) => sum + (parseFloat(o.total_amount) || 0), 0),
          activeMenuItems: items.filter((i: any) => i.is_available).length || 0,
          categories: categories.length || 0,
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#FEFAF4' }}>
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-lime-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-green-800">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-green-800 mb-2">Dashboard</h1>
        <p className="text-green-700">Manage your cafe operations</p>
      </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <GlassBox 
                variant="subtle" 
                className="p-6"
                style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
              >
                <div className="text-3xl font-bold text-green-800 mb-1">{stats.totalOrders}</div>
                <div className="text-green-700">Total Orders</div>
              </GlassBox>
              <GlassBox 
                variant="subtle" 
                className="p-6"
                style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
              >
                <div className="text-3xl font-bold text-green-800 mb-1">${stats.totalRevenue.toFixed(2)}</div>
                <div className="text-green-700">Total Revenue</div>
              </GlassBox>
              <GlassBox 
                variant="subtle" 
                className="p-6"
                style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
              >
                <div className="text-3xl font-bold text-green-800 mb-1">{stats.activeMenuItems}</div>
                <div className="text-green-700">Menu Items</div>
              </GlassBox>
              <GlassBox 
                variant="subtle" 
                className="p-6"
                style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
              >
                <div className="text-3xl font-bold text-green-800 mb-1">{stats.categories}</div>
                <div className="text-green-700">Categories</div>
              </GlassBox>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Link href="/dashboard/menu">
                <GlassBox 
                  hoverScale={true}
                  className="p-6 cursor-pointer h-full"
                  style={{ backgroundColor: 'rgb(7, 26, 23)', '--glass-bg-opacity': '1', color: 'white' } as React.CSSProperties}
                >
                  <div className="text-4xl mb-4">📋</div>
                  <h3 className="text-xl font-bold text-white mb-2">Manage Menu</h3>
                  <p className="text-green-100">Create categories, add items, and set prices</p>
                </GlassBox>
              </Link>
              <Link href="/dashboard/orders">
                <GlassBox 
                  hoverScale={true}
                  className="p-6 cursor-pointer h-full"
                  style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
                >
                  <div className="text-4xl mb-4">🛒</div>
                  <h3 className="text-xl font-bold text-green-800 mb-2">View Orders</h3>
                  <p className="text-green-700">Track and manage customer orders</p>
                </GlassBox>
              </Link>
              <Link href="/dashboard/analytics">
                <GlassBox 
                  hoverScale={true}
                  className="p-6 cursor-pointer h-full"
                  style={{ backgroundColor: 'rgb(7, 26, 23)', '--glass-bg-opacity': '1', color: 'white' } as React.CSSProperties}
                >
                  <div className="text-4xl mb-4">📊</div>
                  <h3 className="text-xl font-bold text-white mb-2">Analytics</h3>
                  <p className="text-green-100">View reports and business insights</p>
                </GlassBox>
              </Link>
              <Link href="/dashboard/customers">
                <GlassBox 
                  hoverScale={true}
                  className="p-6 cursor-pointer h-full"
                  style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
                >
                  <div className="text-4xl mb-4">👥</div>
                  <h3 className="text-xl font-bold text-green-800 mb-2">Customers</h3>
                  <p className="text-green-700">Manage customer database</p>
                </GlassBox>
              </Link>
              <Link href="/dashboard/staff">
                <GlassBox 
                  hoverScale={true}
                  className="p-6 cursor-pointer h-full"
                  style={{ backgroundColor: 'rgb(7, 26, 23)', '--glass-bg-opacity': '1', color: 'white' } as React.CSSProperties}
                >
                  <div className="text-4xl mb-4">👔</div>
                  <h3 className="text-xl font-bold text-white mb-2">Staff</h3>
                  <p className="text-green-100">Manage team members and schedules</p>
                </GlassBox>
              </Link>
              <Link href="/dashboard/promotions">
                <GlassBox 
                  hoverScale={true}
                  className="p-6 cursor-pointer h-full"
                  style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
                >
                  <div className="text-4xl mb-4">🎁</div>
                  <h3 className="text-xl font-bold text-green-800 mb-2">Promotions</h3>
                  <p className="text-green-700">Create discounts and coupons</p>
                </GlassBox>
              </Link>
              <Link href="/dashboard/inventory">
                <GlassBox 
                  hoverScale={true}
                  className="p-6 cursor-pointer h-full"
                  style={{ backgroundColor: 'rgb(7, 26, 23)', '--glass-bg-opacity': '1', color: 'white' } as React.CSSProperties}
                >
                  <div className="text-4xl mb-4">📦</div>
                  <h3 className="text-xl font-bold text-white mb-2">Inventory</h3>
                  <p className="text-green-100">Track stock and supplies</p>
                </GlassBox>
              </Link>
              <Link href="/dashboard/settings">
                <GlassBox 
                  hoverScale={true}
                  className="p-6 cursor-pointer h-full"
                  style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
                >
                  <div className="text-4xl mb-4">⚙️</div>
                  <h3 className="text-xl font-bold text-green-800 mb-2">Settings</h3>
                  <p className="text-green-700">Configure your account</p>
                </GlassBox>
              </Link>
              <Link href="/dashboard/settings/theme">
                <GlassBox 
                  hoverScale={true}
                  className="p-6 cursor-pointer h-full"
                  style={{ backgroundColor: 'rgb(7, 26, 23)', '--glass-bg-opacity': '1', color: 'white' } as React.CSSProperties}
                >
                  <div className="text-4xl mb-4">🎨</div>
                  <h3 className="text-xl font-bold text-white mb-2">Theme</h3>
                  <p className="text-green-100">Customize website design</p>
                </GlassBox>
              </Link>
            </div>
    </>
  );
}

