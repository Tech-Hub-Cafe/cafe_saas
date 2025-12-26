'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { OrderStatus } from '@/types/orders';
import GlassBox from '@/components/common/GlassBox';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

interface Order {
  id: string;
  order_number: string;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  order_type: string;
  status: OrderStatus;
  total_amount: number;
  payment_status: string;
  special_instructions?: string;
  created_at: string;
  completed_at?: string;
  items: Array<{
    id: string;
    item_name: string;
    item_price: number;
    quantity: number;
    special_instructions?: string;
  }>;
}

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  accepted: 'bg-blue-100 text-blue-800',
  preparing: 'bg-purple-100 text-purple-800',
  ready: 'bg-green-100 text-green-800',
  completed: 'bg-gray-100 text-gray-800',
  cancelled: 'bg-red-100 text-red-800',
};

const PAYMENT_STATUS_COLORS: Record<string, string> = {
  unpaid: 'bg-red-100 text-red-800',
  pending: 'bg-yellow-100 text-yellow-800',
  paid: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
  refunded: 'bg-gray-100 text-gray-800',
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    try {
      setError(null);
      const token = localStorage.getItem('token');
      if (!token) {
        window.location.href = '/login';
        return;
      }

      const response = await fetch(`${API_URL}/orders`, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = 'Failed to load orders';
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch {
          errorMessage = errorText || `HTTP ${response.status}: ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      // Handle both array and object responses
      const ordersArray = Array.isArray(data) ? data : (data.orders || data.data || []);
      setOrders(ordersArray);
    } catch (err: any) {
      console.error('Error loading orders:', err);
      setError(err.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  }

  async function updateOrderStatus(orderId: string, newStatus: OrderStatus) {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${API_URL}/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = 'Failed to update order status';
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch {
          errorMessage = errorText || `HTTP ${response.status}: ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }

      const updated = await response.json();
      await loadOrders();
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(updated);
      }
    } catch (err: any) {
      alert('Failed to update order status: ' + err.message);
    }
  }

  const filteredOrders = filterStatus === 'all'
    ? orders
    : orders.filter(order => order.status === filterStatus);

  const statusOptions: Array<{ value: string; label: string }> = [
    { value: 'all', label: 'All Orders' },
    { value: 'pending', label: 'Pending' },
    { value: 'accepted', label: 'Accepted' },
    { value: 'preparing', label: 'Preparing' },
    { value: 'ready', label: 'Ready' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
  ];

  const getNextStatus = (currentStatus: OrderStatus): OrderStatus | null => {
    const statusFlow: Record<OrderStatus, OrderStatus | null> = {
      pending: 'accepted',
      accepted: 'preparing',
      preparing: 'ready',
      ready: 'completed',
      completed: null,
      cancelled: null,
    };
    return statusFlow[currentStatus] || null;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-lime-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-green-800">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mb-8 flex justify-between items-center">
              <div>
                <h1 className="text-4xl font-bold text-green-800 mb-2">Orders</h1>
                <p className="text-green-700">Manage and track customer orders</p>
              </div>
              <div className="flex items-center gap-4">
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-4 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  {statusOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <button
                  onClick={loadOrders}
                  className="bg-lime-400 text-green-800 px-6 py-2 rounded-lg font-semibold hover:bg-lime-300 transition-colors"
                >
                  Refresh
                </button>
              </div>
            </div>

            {error && (
              <GlassBox
                variant="subtle"
                className="p-4 mb-6"
                style={{ backgroundColor: 'rgb(254, 240, 240)', '--glass-bg-opacity': '1', borderColor: '#ef4444' } as React.CSSProperties}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-red-800 mb-1">Error loading orders</p>
                    <p className="text-red-700 text-sm">{error}</p>
                  </div>
                  <button
                    onClick={loadOrders}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700 transition-colors"
                  >
                    Retry
                  </button>
                </div>
              </GlassBox>
            )}

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <GlassBox 
                variant="subtle"
                className="p-6"
                style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
              >
                <div className="text-3xl font-bold text-green-800 mb-1">{orders.length}</div>
                <div className="text-green-700">Total Orders</div>
              </GlassBox>
              <GlassBox 
                variant="subtle"
                className="p-6"
                style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
              >
                <div className="text-3xl font-bold text-yellow-600 mb-1">
                  {orders.filter(o => o.status === 'pending').length}
                </div>
                <div className="text-green-700">Pending</div>
              </GlassBox>
              <GlassBox 
                variant="subtle"
                className="p-6"
                style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
              >
                <div className="text-3xl font-bold text-blue-600 mb-1">
                  {orders.filter(o => ['accepted', 'preparing', 'ready'].includes(o.status)).length}
                </div>
                <div className="text-green-700">In Progress</div>
              </GlassBox>
              <GlassBox 
                variant="subtle"
                className="p-6"
                style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
              >
                <div className="text-3xl font-bold text-green-600 mb-1">
                  {orders.filter(o => {
                    if (o.status !== 'completed') return false;
                    const orderDate = new Date(o.completed_at || o.created_at);
                    const today = new Date();
                    return orderDate.toDateString() === today.toDateString();
                  }).length}
                </div>
                <div className="text-green-700">Completed Today</div>
              </GlassBox>
            </div>

            {/* Orders Table */}
            <GlassBox
              variant="subtle"
              className="p-6 overflow-x-auto"
              style={{ backgroundColor: 'rgb(7, 26, 23)', '--glass-bg-opacity': '1', color: 'white' } as React.CSSProperties}
            >
              <table className="w-full">
                <thead>
                  <tr className="border-b border-green-700/30">
                    <th className="text-left py-3 px-4 text-green-100">Order #</th>
                    <th className="text-left py-3 px-4 text-green-100">Customer</th>
                    <th className="text-left py-3 px-4 text-green-100">Type</th>
                    <th className="text-left py-3 px-4 text-green-100">Amount</th>
                    <th className="text-left py-3 px-4 text-green-100">Payment</th>
                    <th className="text-left py-3 px-4 text-green-100">Status</th>
                    <th className="text-left py-3 px-4 text-green-100">Created</th>
                    <th className="text-left py-3 px-4 text-green-100">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center text-green-100">
                        No orders found
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => (
                      <motion.tr
                        key={order.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="border-b border-green-700/20 hover:bg-white/5 cursor-pointer"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <td className="py-3 px-4 font-medium text-white">{order.order_number}</td>
                        <td className="py-3 px-4">
                          <div className="text-white font-medium">{order.customer_name || 'N/A'}</div>
                          {order.customer_email && (
                            <div className="text-sm text-green-100">{order.customer_email}</div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-green-100 capitalize">
                          {order.order_type.replace('_', ' ')}
                        </td>
                        <td className="py-3 px-4 font-bold text-lime-400">
                          ${Number(order.total_amount).toFixed(2)}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            PAYMENT_STATUS_COLORS[order.payment_status || 'unpaid'] || 'bg-gray-500/30 text-gray-300'
                          }`}>
                            {(order.payment_status || 'unpaid').toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            STATUS_COLORS[order.status]
                          }`}>
                            {order.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm text-green-100">
                          {new Date(order.created_at).toLocaleString()}
                        </td>
                        <td className="py-3 px-4">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedOrder(order);
                            }}
                            className="text-lime-400 hover:text-lime-300 font-semibold"
                          >
                            View
                          </button>
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </GlassBox>

      {/* Order Detail Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedOrder(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl"
            >
              <GlassBox className="p-6 max-h-[90vh] overflow-y-auto">
                <div className="mb-6 flex justify-between items-start">
                  <div>
                    <h2 className="text-3xl font-bold text-green-800">Order #{selectedOrder.order_number}</h2>
                    <p className="text-green-700 mt-1">
                      {new Date(selectedOrder.created_at).toLocaleString()}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="text-gray-500 hover:text-gray-700 text-2xl"
                  >
                    ×
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Customer Info */}
                  <GlassBox
                    variant="subtle"
                    className="p-4"
                    style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
                  >
                    <h3 className="font-bold text-green-800 mb-3">Customer Information</h3>
                    <div className="space-y-2 text-green-700">
                      <div><strong>Name:</strong> {selectedOrder.customer_name || 'N/A'}</div>
                      <div><strong>Email:</strong> {selectedOrder.customer_email || 'N/A'}</div>
                      <div><strong>Phone:</strong> {selectedOrder.customer_phone || 'N/A'}</div>
                      <div><strong>Type:</strong> <span className="capitalize">{selectedOrder.order_type.replace('_', ' ')}</span></div>
                    </div>
                  </GlassBox>

                  {/* Order Items */}
                  <GlassBox
                    variant="subtle"
                    className="p-4"
                    style={{ backgroundColor: 'rgb(7, 26, 23)', '--glass-bg-opacity': '1', color: 'white' } as React.CSSProperties}
                  >
                    <h3 className="font-bold text-white mb-3">Order Items</h3>
                    <div className="space-y-3">
                      {selectedOrder.items.map((item) => (
                        <div key={item.id} className="bg-white/10 p-3 rounded-lg flex justify-between">
                          <div>
                            <div className="font-medium text-white">{item.item_name}</div>
                            {item.special_instructions && (
                              <div className="text-sm text-green-100 mt-1">
                                Note: {item.special_instructions}
                              </div>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="text-green-100">Qty: {item.quantity}</div>
                            <div className="font-bold text-lime-400">
                              ${(Number(item.item_price) * item.quantity).toFixed(2)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 pt-4 border-t border-green-700/30 flex justify-between text-lg font-bold text-white">
                      <span>Total:</span>
                      <span className="text-lime-400">${Number(selectedOrder.total_amount).toFixed(2)}</span>
                    </div>
                  </GlassBox>

                  {/* Special Instructions */}
                  {selectedOrder.special_instructions && (
                    <GlassBox
                      variant="subtle"
                      className="p-4"
                      style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
                    >
                      <h3 className="font-bold text-green-800 mb-2">Special Instructions</h3>
                      <p className="text-green-700">{selectedOrder.special_instructions}</p>
                    </GlassBox>
                  )}

                  {/* Status Update */}
                  <div>
                    <h3 className="font-bold text-green-800 mb-3">Update Status</h3>
                    <div className="flex gap-3 flex-wrap">
                      {getNextStatus(selectedOrder.status) && (
                        <button
                          onClick={() => updateOrderStatus(selectedOrder.id, getNextStatus(selectedOrder.status)!)}
                          className="bg-lime-400 text-green-800 px-6 py-2 rounded-lg font-semibold hover:bg-lime-300 transition-colors"
                        >
                          Mark as {getNextStatus(selectedOrder.status)!.toUpperCase()}
                        </button>
                      )}
                      {selectedOrder.status !== 'cancelled' && (
                        <button
                          onClick={() => updateOrderStatus(selectedOrder.id, 'cancelled')}
                          className="bg-red-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-red-700 transition-colors"
                        >
                          Cancel Order
                        </button>
                      )}
                    </div>
                    {selectedOrder.status === 'completed' && selectedOrder.completed_at && (
                      <div className="text-sm text-green-700 mt-3">
                        Completed: {new Date(selectedOrder.completed_at).toLocaleString()}
                      </div>
                    )}
                  </div>
                </div>
              </GlassBox>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
