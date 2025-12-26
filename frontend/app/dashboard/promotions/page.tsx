'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import GlassBox from '@/components/common/GlassBox';

export default function PromotionsPage() {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [promotions, setPromotions] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    code: '',
    type: 'percentage',
    value: '',
    min_order: '',
    max_uses: '',
    valid_from: '',
    valid_until: '',
    is_active: true,
  });

  const handleCreatePromotion = async (e: React.FormEvent) => {
    e.preventDefault();
    // Create promotion logic here
    setPromotions([...promotions, { id: Date.now().toString(), ...formData }]);
    setFormData({
      code: '',
      type: 'percentage',
      value: '',
      min_order: '',
      max_uses: '',
      valid_from: '',
      valid_until: '',
      is_active: true,
    });
    setShowForm(false);
  };

  return (
    <>
    <>
            <div className="mb-8 flex justify-between items-center">
              <div>
                <h1 className="text-4xl font-bold text-green-800 mb-2">Promotions & Discounts</h1>
                <p className="text-green-700">Create coupons and promotional offers</p>
              </div>
              <button
                onClick={() => setShowForm(true)}
                className="bg-lime-400 text-green-800 px-6 py-2 rounded-lg font-semibold hover:bg-lime-300 transition-colors"
              >
                + Create Promotion
              </button>
            </div>

            {promotions.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {promotions.map((promo) => (
                  <GlassBox
                    key={promo.id}
                    variant="subtle"
                    className="p-6"
                    style={{ backgroundColor: 'rgb(7, 26, 23)', '--glass-bg-opacity': '1', color: 'white' } as React.CSSProperties}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-white">{promo.code}</h3>
                        <p className="text-green-100">
                          {promo.type === 'percentage' ? `${promo.value}% off` : `$${promo.value} off`}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          promo.is_active
                            ? 'bg-green-500/30 text-green-100'
                            : 'bg-gray-500/30 text-gray-300'
                        }`}
                      >
                        {promo.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    {promo.min_order && (
                      <p className="text-sm text-green-100 mb-2">
                        Min order: ${promo.min_order}
                      </p>
                    )}
                    <p className="text-xs text-green-200">
                      Valid until: {promo.valid_until || 'No expiry'}
                    </p>
                  </GlassBox>
                ))}
              </div>
            ) : (
              <GlassBox
                variant="subtle"
                className="p-12 text-center"
                style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
              >
                <div className="text-6xl mb-4">🎁</div>
                <p className="text-green-700 text-lg mb-2">No promotions yet</p>
                <p className="text-green-600">Create your first promotion to attract customers</p>
              </GlassBox>
            )}
          </GlassBox>
        </div>
      </main>

      {/* Create Promotion Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="w-full max-w-md"
          >
            <GlassBox className="p-6">
              <h2 className="text-2xl font-bold text-green-800 mb-4">Create Promotion</h2>
              <form onSubmit={handleCreatePromotion} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-green-800 mb-1">Promo Code *</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    className="w-full px-4 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="SUMMER2024"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-green-800 mb-1">Type *</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="w-full px-4 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      <option value="percentage">Percentage</option>
                      <option value="fixed">Fixed Amount</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-green-800 mb-1">Value *</label>
                    <input
                      type="number"
                      required
                      step="0.01"
                      value={formData.value}
                      onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                      className="w-full px-4 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder={formData.type === 'percentage' ? '10' : '5.00'}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-green-800 mb-1">Minimum Order</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.min_order}
                    onChange={(e) => setFormData({ ...formData, min_order: e.target.value })}
                    className="w-full px-4 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-green-800 mb-1">Valid From</label>
                    <input
                      type="date"
                      value={formData.valid_from}
                      onChange={(e) => setFormData({ ...formData, valid_from: e.target.value })}
                      className="w-full px-4 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-green-800 mb-1">Valid Until</label>
                    <input
                      type="date"
                      value={formData.valid_until}
                      onChange={(e) => setFormData({ ...formData, valid_until: e.target.value })}
                      className="w-full px-4 py-2 border border-green-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="mr-2"
                  />
                  <label htmlFor="is_active" className="text-sm text-green-800">Active</label>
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
                    Create
                  </button>
                </div>
              </form>
            </GlassBox>
          </motion.div>
        </div>
      )}
    </div>
  );
}

