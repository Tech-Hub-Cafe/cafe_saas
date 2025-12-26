'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import GlassBox from '@/components/common/GlassBox';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  total_orders: number;
  total_spent: number;
  last_order_date?: string;
}

export default function CustomersPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    fetchCustomers(token);
  }, [router]);

  const fetchCustomers = async (token: string) => {
    try {
      // Fetch orders and extract customer data
      const ordersRes = await fetch(`${API_URL}/orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const orders = ordersRes.ok ? await ordersRes.json() : [];

      // Group orders by customer
      const customerMap: Record<string, Customer> = {};
      orders.forEach((order: any) => {
        const email = order.customer_email || 'unknown@email.com';
        const name = order.customer_name || 'Unknown Customer';
        
        if (!customerMap[email]) {
          customerMap[email] = {
            id: email,
            name,
            email,
            phone: order.customer_phone,
            total_orders: 0,
            total_spent: 0,
            last_order_date: order.created_at,
          };
        }
        
        customerMap[email].total_orders += 1;
        customerMap[email].total_spent += parseFloat(order.total_amount) || 0;
        if (new Date(order.created_at) > new Date(customerMap[email].last_order_date || '')) {
          customerMap[email].last_order_date = order.created_at;
        }
      });

      setCustomers(Object.values(customerMap).sort((a, b) => b.total_spent - a.total_spent));
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCustomers = customers.filter(
    (customer) =>
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
    <>
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-lime-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-green-800">Loading customers...</p>
        </div>
      </div>
    );
  }

  return (
    <>
    <>
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-green-800 mb-2">Customers</h1>
              <p className="text-green-700">Manage your customer database</p>
            </div>

            <div className="mb-6">
              <input
                type="text"
                placeholder="Search customers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full max-w-md px-4 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            <GlassBox 
              variant="subtle"
              className="p-6"
              style={{ backgroundColor: 'rgb(7, 26, 23)', '--glass-bg-opacity': '1', color: 'white' } as React.CSSProperties}
            >
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-green-700/30">
                      <th className="text-left py-3 px-4 text-green-100">Name</th>
                      <th className="text-left py-3 px-4 text-green-100">Email</th>
                      <th className="text-left py-3 px-4 text-green-100">Phone</th>
                      <th className="text-right py-3 px-4 text-green-100">Orders</th>
                      <th className="text-right py-3 px-4 text-green-100">Total Spent</th>
                      <th className="text-left py-3 px-4 text-green-100">Last Order</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCustomers.length > 0 ? (
                      filteredCustomers.map((customer) => (
                        <tr key={customer.id} className="border-b border-green-700/20 hover:bg-white/5">
                          <td className="py-3 px-4 text-white">{customer.name}</td>
                          <td className="py-3 px-4 text-green-100">{customer.email}</td>
                          <td className="py-3 px-4 text-green-100">{customer.phone || '-'}</td>
                          <td className="py-3 px-4 text-right text-lime-400 font-bold">{customer.total_orders}</td>
                          <td className="py-3 px-4 text-right text-lime-400 font-bold">${customer.total_spent.toFixed(2)}</td>
                          <td className="py-3 px-4 text-green-100">
                            {customer.last_order_date
                              ? new Date(customer.last_order_date).toLocaleDateString()
                              : '-'}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-green-100">
                          No customers found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </GlassBox>
          </>
  );
}

