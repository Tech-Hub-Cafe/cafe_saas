'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import GlassBox from '@/components/common/GlassBox';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export default function AnalyticsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7d');
  const [analytics, setAnalytics] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    averageOrderValue: 0,
    topItems: [] as any[],
    salesByDay: [] as any[],
    orderTypes: { pickup: 0, delivery: 0 },
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    fetchAnalytics(token);
  }, [router, timeRange]);

  const fetchAnalytics = async (token: string) => {
    try {
      // Fetch usage statistics
      const usageRes = await fetch(`${API_URL}/usage`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const usage = usageRes.ok ? await usageRes.json() : null;

      const ordersRes = await fetch(`${API_URL}/orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const orders = ordersRes.ok ? await ordersRes.json() : [];

      // Calculate analytics
      const totalRevenue = orders.reduce((sum: number, o: any) => sum + (parseFloat(o.total_amount) || 0), 0);
      const totalOrders = orders.length;
      const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

      // Group by item (simplified)
      const itemCounts: Record<string, number> = {};
      orders.forEach((order: any) => {
        order.items?.forEach((item: any) => {
          itemCounts[item.item_name] = (itemCounts[item.item_name] || 0) + item.quantity;
        });
      });

      const topItems = Object.entries(itemCounts)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      setAnalytics({
        totalRevenue,
        totalOrders,
        averageOrderValue,
        topItems,
        salesByDay: [],
        orderTypes: {
          pickup: orders.filter((o: any) => o.order_type === 'pickup').length,
          delivery: orders.filter((o: any) => o.order_type === 'delivery').length,
        },
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#FEFAF4' }}>
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-lime-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-green-800">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <>
            <div className="mb-8 flex justify-between items-center">
              <div>
                <h1 className="text-4xl font-bold text-green-800 mb-2">Analytics & Reports</h1>
                <p className="text-green-700">Track your business performance</p>
              </div>
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="px-4 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
                <option value="all">All time</option>
              </select>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <GlassBox 
                variant="subtle"
                className="p-6"
                style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
              >
                <div className="text-3xl font-bold text-green-800 mb-1">${analytics.totalRevenue.toFixed(2)}</div>
                <div className="text-green-700">Total Revenue</div>
              </GlassBox>
              <GlassBox 
                variant="subtle"
                className="p-6"
                style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
              >
                <div className="text-3xl font-bold text-green-800 mb-1">{analytics.totalOrders}</div>
                <div className="text-green-700">Total Orders</div>
              </GlassBox>
              <GlassBox 
                variant="subtle"
                className="p-6"
                style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
              >
                <div className="text-3xl font-bold text-green-800 mb-1">${analytics.averageOrderValue.toFixed(2)}</div>
                <div className="text-green-700">Avg Order Value</div>
              </GlassBox>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top Items */}
              <GlassBox 
                variant="subtle"
                className="p-6"
                style={{ backgroundColor: 'rgb(7, 26, 23)', '--glass-bg-opacity': '1', color: 'white' } as React.CSSProperties}
              >
                <h2 className="text-2xl font-bold text-white mb-4">Top Selling Items</h2>
                {analytics.topItems.length > 0 ? (
                  <div className="space-y-3">
                    {analytics.topItems.map((item, index) => (
                      <div key={index} className="flex justify-between items-center">
                        <span className="text-green-100">{item.name}</span>
                        <span className="text-lime-400 font-bold">{item.count} sold</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-green-100">No sales data yet</p>
                )}
              </GlassBox>

              {/* Order Types */}
              <GlassBox 
                variant="subtle"
                className="p-6"
                style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
              >
                <h2 className="text-2xl font-bold text-green-800 mb-4">Order Types</h2>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-green-700">Pickup</span>
                      <span className="text-green-800 font-bold">{analytics.orderTypes.pickup}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-lime-400 h-2 rounded-full"
                        style={{
                          width: `${analytics.totalOrders > 0 ? (analytics.orderTypes.pickup / analytics.totalOrders) * 100 : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-green-700">Delivery</span>
                      <span className="text-green-800 font-bold">{analytics.orderTypes.delivery}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-800 h-2 rounded-full"
                        style={{
                          width: `${analytics.totalOrders > 0 ? (analytics.orderTypes.delivery / analytics.totalOrders) * 100 : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </GlassBox>
            </div>
    </>
  );
}

