'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import GlassBox from '@/components/common/GlassBox';

export default function InventoryPage() {
  const router = useRouter();
  const [inventory, setInventory] = useState([
    { id: '1', name: 'Coffee Beans', quantity: 50, unit: 'kg', low_stock_threshold: 10 },
    { id: '2', name: 'Milk', quantity: 20, unit: 'liters', low_stock_threshold: 5 },
    { id: '3', name: 'Sugar', quantity: 15, unit: 'kg', low_stock_threshold: 3 },
  ]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    quantity: '',
    unit: 'kg',
    low_stock_threshold: '',
  });

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    setInventory([
      ...inventory,
      {
        id: Date.now().toString(),
        ...formData,
        quantity: parseFloat(formData.quantity),
        low_stock_threshold: parseFloat(formData.low_stock_threshold),
      },
    ]);
    setFormData({ name: '', quantity: '', unit: 'kg', low_stock_threshold: '' });
    setShowForm(false);
  };

  return (
    <>
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold text-green-800 mb-2">Inventory</h1>
          <p className="text-green-700">Track stock and supplies</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-lime-400 text-green-800 px-6 py-2 rounded-lg font-semibold hover:bg-lime-300 transition-colors"
        >
          + Add Item
        </button>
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
                <th className="text-left py-3 px-4 text-green-100">Item</th>
                <th className="text-right py-3 px-4 text-green-100">Quantity</th>
                <th className="text-right py-3 px-4 text-green-100">Low Stock Alert</th>
                <th className="text-center py-3 px-4 text-green-100">Status</th>
                <th className="text-center py-3 px-4 text-green-100">Actions</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item) => {
                const isLowStock = item.quantity <= item.low_stock_threshold;
                return (
                  <tr key={item.id} className="border-b border-green-700/20 hover:bg-white/5">
                    <td className="py-3 px-4 text-white font-semibold">{item.name}</td>
                    <td className="py-3 px-4 text-right text-lime-400">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="py-3 px-4 text-right text-green-100">
                      {item.low_stock_threshold} {item.unit}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          isLowStock
                            ? 'bg-red-500/30 text-red-200'
                            : 'bg-green-500/30 text-green-100'
                        }`}
                      >
                        {isLowStock ? 'Low Stock' : 'In Stock'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button className="text-lime-400 hover:text-lime-300 text-sm font-semibold">
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </GlassBox>

      {/* Add Item Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-md">
            <GlassBox className="p-6">
              <h2 className="text-2xl font-bold text-green-800 mb-4">Add Inventory Item</h2>
              <form onSubmit={handleAddItem} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-green-800 mb-1">Item Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-green-800 mb-1">Quantity *</label>
                    <input
                      type="number"
                      required
                      step="0.01"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      className="w-full px-4 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-green-800 mb-1">Unit *</label>
                    <select
                      value={formData.unit}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                      className="w-full px-4 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <option value="kg">kg</option>
                      <option value="liters">liters</option>
                      <option value="pieces">pieces</option>
                      <option value="boxes">boxes</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-green-800 mb-1">Low Stock Threshold *</label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    value={formData.low_stock_threshold}
                    onChange={(e) => setFormData({ ...formData, low_stock_threshold: e.target.value })}
                    className="w-full px-4 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-lime-400 text-green-800 px-4 py-2 rounded-lg font-semibold hover:bg-lime-300"
                  >
                    Add Item
                  </button>
                </div>
              </form>
            </GlassBox>
          </div>
        </div>
      )}
    </>
  );
}

