'use client';

import { useState } from 'react';
import { useTheme } from '../../order/[slug]/theme-context';
import Cart from '@/components/order/Cart';
import MenuItem from '@/components/order/MenuItem';
import CheckoutModal from '@/components/order/CheckoutModal';

interface TemplateProps {
  menu: Array<{
    id: string;
    name: string;
    items: Array<{
      id: string;
      name: string;
      description?: string;
      price: number;
      image_url?: string;
      is_available: boolean;
    }>;
  }>;
  theme: any;
  tenantSlug: string;
}

export default function MinimalTemplate({ menu, theme, tenantSlug }: TemplateProps) {
  const { theme: themeContext } = useTheme();
  const [cart, setCart] = useState<Array<{ id: string; name: string; price: number; quantity: number }>>([]);
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [currentOrderId, setCurrentOrderId] = useState<string | null>(null);
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

  const addToCart = (id: string, name: string, price: number) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === id);
      if (existing) {
        return prev.map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { id, name, price, quantity: 1 }];
    });
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.id !== id));
    } else {
      setCart((prev) =>
        prev.map((item) => (item.id === id ? { ...item, quantity } : item))
      );
    }
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handleCheckout = async (orderId: string) => {
    if (!orderId) {
      // Create order first
      try {
        const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const orderResponse = await fetch(`${API_URL}/orders/public/${tenantSlug}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            order_type: 'pickup',
            items: cart.map(item => ({
              menu_item_id: item.id,
              quantity: item.quantity,
            })),
          }),
        });

        if (!orderResponse.ok) {
          throw new Error('Failed to create order');
        }

        const orderData = await orderResponse.json();
        setCurrentOrderId(orderData.order.id);
        setShowCheckout(true);
      } catch (error: any) {
        alert('Failed to create order: ' + error.message);
      }
    } else {
      setCurrentOrderId(orderId);
      setShowCheckout(true);
    }
  };

  const handlePaymentSuccess = () => {
    alert('Payment successful! Your order has been placed.');
    setCart([]);
    setShowCheckout(false);
    setCurrentOrderId(null);
  };

  const colors = theme?.colors || {};
  const fonts = theme?.fonts || {};

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: colors.background || '#FFFFFF',
        color: colors.text || '#000000',
        fontFamily: fonts.body || 'Inter, sans-serif',
      }}
    >
      {/* Header */}
      <header
        className="border-b"
        style={{
          borderColor: colors.border || '#E5E5E5',
          backgroundColor: colors.surface || colors.background,
        }}
      >
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <h1
              className="text-3xl font-bold"
              style={{
                color: colors.text || '#000000',
                fontFamily: fonts.heading || 'Inter, sans-serif',
              }}
            >
              {theme?.tenant_name || 'Cafe'}
            </h1>
            <button
              onClick={() => setShowCart(!showCart)}
              className="px-4 py-2 rounded"
              style={{
                backgroundColor: colors.primary || '#000000',
                color: '#FFFFFF',
              }}
            >
              Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Menu */}
          <div className="lg:col-span-2">
            {menu.map((category) => (
              <div key={category.id} className="mb-12">
                <h2
                  className="text-2xl font-semibold mb-6"
                  style={{
                    color: colors.text || '#000000',
                    fontFamily: fonts.heading || 'Inter, sans-serif',
                  }}
                >
                  {category.name}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {category.items.map((item) => (
                    <MenuItem
                      key={item.id}
                      {...item}
                      onAddToCart={addToCart}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Cart Sidebar */}
          <div className="lg:col-span-1">
            {showCart && (
              <div
                className="sticky top-4 p-6 rounded-lg"
                style={{
                  backgroundColor: colors.surface || colors.background,
                  border: `1px solid ${colors.border || '#E5E5E5'}`,
                }}
              >
                <Cart
                  items={cart}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeFromCart}
                  onCheckout={handleCheckout}
                  orderId={currentOrderId || undefined}
                  tenantSlug={tenantSlug}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Checkout Modal */}
      {showCheckout && currentOrderId && (
        <CheckoutModal
          isOpen={showCheckout}
          onClose={() => setShowCheckout(false)}
          orderId={currentOrderId}
          tenantSlug={tenantSlug}
          total={cart.reduce((sum, item) => sum + item.price * item.quantity, 0)}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}

      <style jsx>{`
        .menu-item {
          padding: 1rem;
          border: 1px solid ${colors.border || '#E5E5E5'};
          border-radius: 0.5rem;
          background: ${colors.surface || colors.background};
        }
        .menu-item-header {
          display: flex;
          justify-content: space-between;
          align-items: start;
          margin-bottom: 0.5rem;
        }
        .menu-item-name {
          font-weight: 600;
          font-family: ${fonts.heading || 'Inter, sans-serif'};
          color: ${colors.text || '#000000'};
        }
        .menu-item-price {
          color: ${colors.primary || '#000000'};
          font-weight: 600;
        }
        .menu-item-description {
          color: ${colors.secondary || '#666666'};
          font-size: 0.875rem;
          margin-bottom: 0.75rem;
        }
        .menu-item-add-btn {
          padding: 0.5rem 1rem;
          border: none;
          border-radius: 0.25rem;
          background: ${colors.primary || '#000000'};
          color: #FFFFFF;
          cursor: pointer;
          font-weight: 500;
        }
        .menu-item-add-btn:hover {
          opacity: 0.9;
        }
        .cart-container {
          width: 100%;
        }
        .cart-title {
          font-size: 1.5rem;
          font-weight: 600;
          margin-bottom: 1rem;
          font-family: ${fonts.heading || 'Inter, sans-serif'};
        }
        .cart-item {
          padding: 0.75rem 0;
          border-bottom: 1px solid ${colors.border || '#E5E5E5'};
        }
        .cart-item-info {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.5rem;
        }
        .cart-item-controls {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        .cart-btn-decrease,
        .cart-btn-increase {
          width: 2rem;
          height: 2rem;
          border: 1px solid ${colors.border || '#E5E5E5'};
          background: ${colors.surface || colors.background};
          border-radius: 0.25rem;
          cursor: pointer;
        }
        .cart-item-quantity {
          min-width: 2rem;
          text-align: center;
        }
        .cart-btn-remove {
          margin-left: auto;
          padding: 0.25rem 0.5rem;
          border: none;
          background: transparent;
          color: ${colors.secondary || '#666666'};
          cursor: pointer;
        }
        .cart-total {
          display: flex;
          justify-content: space-between;
          padding-top: 1rem;
          margin-top: 1rem;
          border-top: 2px solid ${colors.border || '#E5E5E5'};
          font-weight: 600;
          font-size: 1.125rem;
        }
        .cart-checkout-btn {
          width: 100%;
          padding: 0.75rem;
          margin-top: 1rem;
          border: none;
          border-radius: 0.25rem;
          background: ${colors.primary || '#000000'};
          color: #FFFFFF;
          font-weight: 600;
          cursor: pointer;
        }
        .cart-checkout-btn:hover {
          opacity: 0.9;
        }
      `}</style>
    </div>
  );
}


