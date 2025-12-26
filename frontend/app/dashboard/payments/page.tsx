'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import GlassBox from '@/components/common/GlassBox';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

interface OrderPayment {
  id: string;
  order_id: string;
  amount: number;
  payment_method: string;
  status: 'pending' | 'completed' | 'refunded' | 'failed';
  stripe_payment_intent_id?: string;
  created_at: string;
  refunded_at?: string;
}

export default function PaymentsPage() {
  const router = useRouter();
  const [payments, setPayments] = useState<OrderPayment[]>([]);
  const [selectedPayment, setSelectedPayment] = useState<OrderPayment | null>(null);
  const [loading, setLoading] = useState(true);
  const [refundAmount, setRefundAmount] = useState<string>('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    // Note: There's no endpoint to list all payments, so we'll need to get them from orders
    setLoading(false);
  }, [router]);

  const handleRefund = async (orderId: string, amount?: number) => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/payments/order/${orderId}/refund`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(amount ? { amount } : {}),
      });
      if (res.ok) {
        alert('Refund processed successfully');
        // Reload payments
      }
    } catch (error) {
      console.error('Error processing refund:', error);
      alert('Failed to process refund');
    }
  };

  return (
    <>
    <>
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-green-800 mb-2">Payments & Refunds</h1>
              <p className="text-green-700">Manage order payments and process refunds</p>
            </div>

            <GlassBox
              variant="subtle"
              className="p-6"
              style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
            >
              <p className="text-green-700 text-center py-8">
                Payment details are available through individual orders. Use the Orders page to view and manage payments.
              </p>
            </GlassBox>
          </>
  );
}

