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

export default function BoldTemplate({ menu, theme, tenantSlug }: TemplateProps) {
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
        className="border-b-4"
        style={{
          borderColor: colors.primary || '#FF1744',
          backgroundColor: colors.primary || '#FF1744',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <h1
              className="text-4xl font-black text-white uppercase tracking-wide"
              style={{
                fontFamily: fonts.heading || 'Montserrat, sans-serif',
              }}
            >
              {theme?.tenant_name || 'Cafe'}
            </h1>
            <button
              onClick={() => setShowCart(!showCart)}
              className="px-8 py-3 text-white font-black uppercase tracking-wide border-4 border-white"
              style={{
                backgroundColor: colors.accent || '#FFC400',
                borderColor: '#FFFFFF',
              }}
            >
              Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {menu.map((category: any) => (
              <div key={category.id} className="mb-12">
                <h2
                  className="text-4xl font-black uppercase mb-8"
                  style={{
                    color: colors.primary || '#FF1744',
                    fontFamily: fonts.heading || 'Montserrat, sans-serif',
                  }}
                >
                  {category.name}
                </h2>
                <div className="space-y-4">
                  {category.items.map((item: any) => (
                    <div
                      key={item.id}
                      className="p-6 border-4"
                      style={{
                        borderColor: colors.border || '#000000',
                        backgroundColor: colors.surface || '#FFF9C4',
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
                className="sticky top-4 p-6 border-4"
                style={{
                  backgroundColor: colors.surface || '#FFF9C4',
                  borderColor: colors.border || '#000000',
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
          margin-bottom: 0.75rem;
        }
        .menu-item-name {
          font-weight: 900;
          font-size: 1.5rem;
          font-family: ${fonts.heading || 'Montserrat, sans-serif'};
          color: ${colors.text || '#000000'};
          text-transform: uppercase;
        }
        .menu-item-price {
          color: ${colors.primary || '#FF1744'};
          font-weight: 900;
          font-size: 1.5rem;
        }
        .menu-item-description {
          color: ${colors.secondary || '#FF6D00'};
          font-size: 1rem;
          margin-bottom: 1rem;
          font-weight: 600;
        }
        .menu-item-add-btn {
          padding: 1rem 2rem;
          border: 4px solid ${colors.text || '#000000'};
          background: ${colors.primary || '#FF1744'};
          color: #FFFFFF;
          cursor: pointer;
          font-weight: 900;
          font-size: 1rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
        }
        .menu-item-add-btn:hover {
          background: ${colors.accent || '#FFC400'};
          color: ${colors.text || '#000000'};
        }
        .cart-container {
          width: 100%;
        }
        .cart-title {
          font-size: 2rem;
          font-weight: 900;
          margin-bottom: 1.5rem;
          font-family: ${fonts.heading || 'Montserrat, sans-serif'};
          text-transform: uppercase;
        }
        .cart-item {
          padding: 1rem 0;
          border-bottom: 2px solid ${colors.border || '#000000'};
        }
        .cart-item-info {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.75rem;
        }
        .cart-item-controls {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .cart-btn-decrease,
        .cart-btn-increase {
          width: 2.5rem;
          height: 2.5rem;
          border: 3px solid ${colors.border || '#000000'};
          background: ${colors.primary || '#FF1744'};
          color: #FFFFFF;
          cursor: pointer;
          font-weight: 900;
          font-size: 1.25rem;
        }
        .cart-btn-decrease:hover,
        .cart-btn-increase:hover {
          background: ${colors.accent || '#FFC400'};
          color: ${colors.text || '#000000'};
        }
        .cart-item-quantity {
          min-width: 2rem;
          text-align: center;
          font-weight: 900;
          font-size: 1.25rem;
        }
        .cart-btn-remove {
          margin-left: auto;
          padding: 0.5rem;
          border: none;
          background: transparent;
          color: ${colors.text || '#000000'};
          cursor: pointer;
          font-size: 2rem;
          font-weight: 900;
        }
        .cart-total {
          display: flex;
          justify-content: space-between;
          padding-top: 1.5rem;
          margin-top: 1.5rem;
          border-top: 4px solid ${colors.border || '#000000'};
          font-weight: 900;
          font-size: 1.75rem;
        }
        .cart-checkout-btn {
          width: 100%;
          padding: 1.25rem;
          margin-top: 1.5rem;
          border: 4px solid ${colors.text || '#000000'};
          background: ${colors.primary || '#FF1744'};
          color: #FFFFFF;
          font-weight: 900;
          font-size: 1.25rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          cursor: pointer;
        }
        .cart-checkout-btn:hover {
          background: ${colors.accent || '#FFC400'};
          color: ${colors.text || '#000000'};
        }
      `}</style>
    </div>
  );
}


