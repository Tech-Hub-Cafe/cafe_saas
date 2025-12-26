'use client';

import { useState } from 'react';
import { useTheme } from '../../order/[slug]/theme-context';
import Cart from '@/components/order/Cart';
import MenuItem from '@/components/order/MenuItem';

interface TemplateProps {
  menu: any;
  theme: any;
  tenantSlug: string;
}

export default function MonochromeTemplate({ menu, theme, tenantSlug }: TemplateProps) {
  const [cart, setCart] = useState<Array<{ id: string; name: string; price: number; quantity: number }>>([]);
  const [showCart, setShowCart] = useState(false);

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

  const handleCheckout = () => {
    alert('Checkout functionality coming soon');
  };

  const colors = theme?.colors || {};
  const fonts = theme?.fonts || {};

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: colors.background || '#FFFFFF',
        color: colors.text || '#000000',
        fontFamily: fonts.body || 'Roboto, sans-serif',
      }}
    >
      <header
        className="border-b"
        style={{
          borderColor: colors.border || '#CCCCCC',
          backgroundColor: colors.background || '#FFFFFF',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex justify-between items-center">
            <h1
              className="text-4xl font-light tracking-wider uppercase"
              style={{
                color: colors.text || '#000000',
                fontFamily: fonts.heading || 'Roboto, sans-serif',
                letterSpacing: '0.2em',
              }}
            >
              {theme?.tenant_name || 'Cafe'}
            </h1>
            <button
              onClick={() => setShowCart(!showCart)}
              className="px-6 py-3 border-2 uppercase tracking-widest text-sm font-light"
              style={{
                borderColor: colors.text || '#000000',
                color: colors.text || '#000000',
                backgroundColor: 'transparent',
              }}
            >
              Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          <div className="lg:col-span-2">
            {menu.map((category: any) => (
              <div key={category.id} className="mb-20">
                <h2
                  className="text-2xl font-light uppercase tracking-widest mb-10 pb-4 border-b"
                  style={{
                    color: colors.text || '#000000',
                    borderColor: colors.border || '#CCCCCC',
                    fontFamily: fonts.heading || 'Roboto, sans-serif',
                    letterSpacing: '0.15em',
                  }}
                >
                  {category.name}
                </h2>
                <div className="space-y-8">
                  {category.items.map((item: any) => (
                    <div
                      key={item.id}
                      className="p-8 border-l-2"
                      style={{
                        borderLeftColor: colors.text || '#000000',
                        backgroundColor: colors.surface || '#F5F5F5',
                      }}
                    >
                      <MenuItem {...item} onAddToCart={addToCart} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-1">
            {showCart && (
              <div
                className="sticky top-4 p-8 border-2"
                style={{
                  backgroundColor: colors.surface || '#F5F5F5',
                  borderColor: colors.border || '#CCCCCC',
                }}
              >
                <Cart
                  items={cart}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeFromCart}
                  onCheckout={handleCheckout}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .menu-item {
          padding: 0;
        }
        .menu-item-header {
          display: flex;
          justify-content: space-between;
          align-items: start;
          margin-bottom: 1rem;
        }
        .menu-item-name {
          font-weight: 300;
          font-size: 1.375rem;
          font-family: ${fonts.heading || 'Roboto, sans-serif'};
          color: ${colors.text || '#000000'};
          letter-spacing: 0.05em;
        }
        .menu-item-price {
          color: ${colors.text || '#000000'};
          font-weight: 300;
          font-size: 1.125rem;
        }
        .menu-item-description {
          color: ${colors.secondary || '#4A4A4A'};
          font-size: 0.9375rem;
          margin-bottom: 1.25rem;
          line-height: 1.6;
          font-weight: 300;
        }
        .menu-item-add-btn {
          padding: 0.75rem 1.5rem;
          border: 1px solid ${colors.text || '#000000'};
          background: transparent;
          color: ${colors.text || '#000000'};
          cursor: pointer;
          font-weight: 300;
          font-size: 0.875rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          transition: all 0.2s;
        }
        .menu-item-add-btn:hover {
          background: ${colors.text || '#000000'};
          color: ${colors.background || '#FFFFFF'};
        }
        .cart-container {
          width: 100%;
        }
        .cart-title {
          font-size: 1.5rem;
          font-weight: 300;
          margin-bottom: 2rem;
          font-family: ${fonts.heading || 'Roboto, sans-serif'};
          text-transform: uppercase;
          letter-spacing: 0.1em;
        }
        .cart-item {
          padding: 1.25rem 0;
          border-bottom: 1px solid ${colors.border || '#CCCCCC'};
        }
        .cart-item-info {
          display: flex;
          justify-content: space-between;
          margin-bottom: 1rem;
        }
        .cart-item-controls {
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        .cart-btn-decrease,
        .cart-btn-increase {
          width: 2rem;
          height: 2rem;
          border: 1px solid ${colors.border || '#CCCCCC'};
          background: transparent;
          cursor: pointer;
          font-weight: 300;
        }
        .cart-btn-decrease:hover,
        .cart-btn-increase:hover {
          background: ${colors.text || '#000000'};
          color: ${colors.background || '#FFFFFF'};
          border-color: ${colors.text || '#000000'};
        }
        .cart-item-quantity {
          min-width: 2rem;
          text-align: center;
          font-weight: 300;
        }
        .cart-btn-remove {
          margin-left: auto;
          padding: 0.25rem 0.5rem;
          border: none;
          background: transparent;
          color: ${colors.secondary || '#4A4A4A'};
          cursor: pointer;
        }
        .cart-total {
          display: flex;
          justify-content: space-between;
          padding-top: 2rem;
          margin-top: 2rem;
          border-top: 1px solid ${colors.text || '#000000'};
          font-weight: 300;
          font-size: 1.375rem;
        }
        .cart-checkout-btn {
          width: 100%;
          padding: 1rem;
          margin-top: 2rem;
          border: 1px solid ${colors.text || '#000000'};
          background: ${colors.text || '#000000'};
          color: ${colors.background || '#FFFFFF'};
          font-weight: 300;
          font-size: 0.875rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          cursor: pointer;
          transition: all 0.2s;
        }
        .cart-checkout-btn:hover {
          background: transparent;
          color: ${colors.text || '#000000'};
        }
      `}</style>
    </div>
  );
}

