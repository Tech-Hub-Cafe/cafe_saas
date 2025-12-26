'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import GlassBox from '@/components/common/GlassBox';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export default function SettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [tenantData, setTenantData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    opening_hours: '',
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    fetchTenantData(token);
  }, [router]);

  const fetchTenantData = async (token: string) => {
    try {
      const response = await fetch(`${API_URL}/tenants/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setTenantData({
          name: data.name || '',
          email: data.owner_email || '',
          phone: data.phone || '',
          address: data.address || '',
          opening_hours: data.opening_hours || '',
        });
      }
    } catch (error) {
      console.error('Error fetching tenant data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      // Update tenant data
      const response = await fetch(`${API_URL}/tenants/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(tenantData),
      });

      if (response.ok) {
        alert('Settings saved successfully!');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };

  if (loading) {
    return (
    <>
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-lime-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-green-800">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <>
    <>
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-green-800 mb-2">Settings</h1>
              <p className="text-green-700">Configure your business settings</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Settings Navigation */}
              <div className="lg:col-span-1">
                <GlassBox
                  variant="subtle"
                  className="p-4"
                  style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
                >
                  <nav className="space-y-2">
                    <Link
                      href="/dashboard/settings"
                      className="block px-4 py-2 bg-lime-400 text-green-800 rounded-lg font-semibold"
                    >
                      General
                    </Link>
                    <Link
                      href="/dashboard/settings/theme"
                      className="block px-4 py-2 text-green-700 hover:bg-gray-100 rounded-lg"
                    >
                      Theme
                    </Link>
                    <Link
                      href="/dashboard/settings/payments"
                      className="block px-4 py-2 text-green-700 hover:bg-gray-100 rounded-lg"
                    >
                      Payments
                    </Link>
                    <Link
                      href="/dashboard/settings/shipping"
                      className="block px-4 py-2 text-green-700 hover:bg-gray-100 rounded-lg"
                    >
                      Shipping
                    </Link>
                    <Link
                      href="/dashboard/settings/notifications"
                      className="block px-4 py-2 text-green-700 hover:bg-gray-100 rounded-lg"
                    >
                      Notifications
                    </Link>
                  </nav>
                </GlassBox>
              </div>

              {/* Settings Form */}
              <div className="lg:col-span-2">
                <GlassBox
                  variant="subtle"
                  className="p-6"
                  style={{ backgroundColor: 'rgb(7, 26, 23)', '--glass-bg-opacity': '1', color: 'white' } as React.CSSProperties}
                >
                  <h2 className="text-2xl font-bold text-white mb-6">General Settings</h2>
                  <form onSubmit={handleSave} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-green-100 mb-1">
                        Business Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={tenantData.name}
                        onChange={(e) => setTenantData({ ...tenantData, name: e.target.value })}
                        className="w-full px-4 py-2 border border-green-300/30 rounded-lg bg-white/10 text-white focus:outline-none focus:ring-2 focus:ring-lime-400"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-green-100 mb-1">
                        Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={tenantData.email}
                        onChange={(e) => setTenantData({ ...tenantData, email: e.target.value })}
                        className="w-full px-4 py-2 border border-green-300/30 rounded-lg bg-white/10 text-white focus:outline-none focus:ring-2 focus:ring-lime-400"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-green-100 mb-1">
                        Phone
                      </label>
                      <input
                        type="tel"
                        value={tenantData.phone}
                        onChange={(e) => setTenantData({ ...tenantData, phone: e.target.value })}
                        className="w-full px-4 py-2 border border-green-300/30 rounded-lg bg-white/10 text-white focus:outline-none focus:ring-2 focus:ring-lime-400"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-green-100 mb-1">
                        Address
                      </label>
                      <textarea
                        value={tenantData.address}
                        onChange={(e) => setTenantData({ ...tenantData, address: e.target.value })}
                        className="w-full px-4 py-2 border border-green-300/30 rounded-lg bg-white/10 text-white focus:outline-none focus:ring-2 focus:ring-lime-400"
                        rows={3}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-green-100 mb-1">
                        Opening Hours
                      </label>
                      <input
                        type="text"
                        value={tenantData.opening_hours}
                        onChange={(e) => setTenantData({ ...tenantData, opening_hours: e.target.value })}
                        placeholder="Mon-Fri: 8am-6pm, Sat-Sun: 9am-5pm"
                        className="w-full px-4 py-2 border border-green-300/30 rounded-lg bg-white/10 text-white focus:outline-none focus:ring-2 focus:ring-lime-400"
                      />
                    </div>
                    <button
                      type="submit"
                      className="bg-lime-400 text-green-800 px-6 py-3 rounded-lg font-semibold hover:bg-lime-300 transition-colors"
                    >
                      Save Settings
                    </button>
                  </form>
                </GlassBox>
              </div>
            </div>
          </>
  );
}

