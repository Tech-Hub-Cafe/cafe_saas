'use client';

import { useState } from 'react';
import PaymentForm from '../payment/PaymentForm';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: string;
  tenantSlug: string;
  total: number;
  onPaymentSuccess: () => void;
}

export default function CheckoutModal({
  isOpen,
  onClose,
  orderId,
  tenantSlug,
  total,
  onPaymentSuccess,
}: CheckoutModalProps) {
  const [paymentError, setPaymentError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handlePaymentSuccess = (paymentIntentId: string) => {
    console.log('Payment succeeded:', paymentIntentId);
    setPaymentError(null);
    onPaymentSuccess();
    onClose();
  };

  const handlePaymentError = (error: string) => {
    setPaymentError(error);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Checkout</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="mb-6">
          <div className="flex justify-between text-lg font-semibold mb-2">
            <span>Total:</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </div>

        {paymentError && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 text-sm">{paymentError}</p>
          </div>
        )}

        <PaymentForm
          orderId={orderId}
          tenantSlug={tenantSlug}
          amount={total}
          onSuccess={handlePaymentSuccess}
          onError={handlePaymentError}
        />
      </div>
    </div>
  );
}

