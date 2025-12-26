'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import GlassBox from '@/components/common/GlassBox';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

interface UsageStats {
  orders_monthly: number;
  staff_count: number;
  total_orders: number;
  total_revenue: number;
  [key: string]: any;
}

export default function UsagePage() {
  const router = useRouter();
  const [stats, setStats] = useState<UsageStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    start_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end_date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    fetchUsage(token);
  }, [router, dateRange]);

  const fetchUsage = async (token: string) => {
    setLoading(true);
    try {
      const res = await fetch(
        `${API_URL}/usage?start_date=${dateRange.start_date}&end_date=${dateRange.end_date}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching usage:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
    <>
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-lime-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-green-800">Loading usage statistics...</p>
        </div>
      </div>
    );
  }

  return (
    <>
    <>
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-green-800 mb-2">Usage Statistics</h1>
              <p className="text-green-700">Track your platform usage and limits</p>
            </div>

            <div className="mb-6 flex gap-4">
              <input
                type="date"
                value={dateRange.start_date}
                onChange={(e) => setDateRange({ ...dateRange, start_date: e.target.value })}
                className="px-4 py-2 border border-green-200 rounded-lg"
              />
              <input
                type="date"
                value={dateRange.end_date}
                onChange={(e) => setDateRange({ ...dateRange, end_date: e.target.value })}
                className="px-4 py-2 border border-green-200 rounded-lg"
              />
            </div>

            {stats && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <GlassBox
                  variant="subtle"
                  className="p-6"
                  style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
                >
                  <div className="text-3xl font-bold text-green-800 mb-1">{stats.orders_monthly || 0}</div>
                  <div className="text-green-700">Orders This Month</div>
                </GlassBox>

                <GlassBox
                  variant="subtle"
                  className="p-6"
                  style={{ backgroundColor: 'rgb(7, 26, 23)', '--glass-bg-opacity': '1', color: 'white' } as React.CSSProperties}
                >
                  <div className="text-3xl font-bold text-white mb-1">{stats.staff_count || 0}</div>
                  <div className="text-green-100">Active Staff</div>
                </GlassBox>

                <GlassBox
                  variant="subtle"
                  className="p-6"
                  style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
                >
                  <div className="text-3xl font-bold text-green-800 mb-1">{stats.total_orders || 0}</div>
                  <div className="text-green-700">Total Orders</div>
                </GlassBox>

                <GlassBox
                  variant="subtle"
                  className="p-6"
                  style={{ backgroundColor: 'rgb(7, 26, 23)', '--glass-bg-opacity': '1', color: 'white' } as React.CSSProperties}
                >
                  <div className="text-3xl font-bold text-white mb-1">${(stats.total_revenue || 0).toFixed(2)}</div>
                  <div className="text-green-100">Total Revenue</div>
                </GlassBox>
              </div>
            )}
          </>
  );
}

