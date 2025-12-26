'use client';

import { useState } from 'react';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface CartProps {
  items: CartItem[];
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
  onCheckout: (orderId: string) => void;
  orderId?: string;
  tenantSlug?: string;
}

export default function Cart({ 
  items, 
  onUpdateQuantity, 
  onRemove, 
  onCheckout,
  orderId,
  tenantSlug,
}: CartProps) {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = () => {
    if (orderId) {
      onCheckout(orderId);
    } else {
      // Create order first, then checkout
      onCheckout('');
    }
  };

  return (
    <div className="cart-container">
      <h2 className="cart-title">Your Order</h2>
      {items.length === 0 ? (
        <p className="cart-empty">Your cart is empty</p>
      ) : (
        <>
          <div className="cart-items">
            {items.map((item) => (
              <div key={item.id} className="cart-item">
                <div className="cart-item-info">
                  <span className="cart-item-name">{item.name}</span>
                  <span className="cart-item-price">${item.price.toFixed(2)}</span>
                </div>
                <div className="cart-item-controls">
                  <button
                    onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                    className="cart-btn-decrease"
                  >
                    -
                  </button>
                  <span className="cart-item-quantity">{item.quantity}</span>
                  <button
                    onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                    className="cart-btn-increase"
                  >
                    +
                  </button>
                  <button
                    onClick={() => onRemove(item.id)}
                    className="cart-btn-remove"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="cart-total">
            <span>Total:</span>
            <span className="cart-total-amount">${total.toFixed(2)}</span>
          </div>
          <button onClick={handleCheckout} className="cart-checkout-btn">
            {orderId ? 'Pay Now' : 'Checkout'}
          </button>
        </>
      )}
    </div>
  );
}


