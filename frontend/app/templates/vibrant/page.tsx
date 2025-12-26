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

export default function VibrantTemplate({ menu, theme, tenantSlug }: TemplateProps) {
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
        color: colors.text || '#1F2937',
        fontFamily: fonts.body || 'Open Sans, sans-serif',
      }}
    >
      <header
        className="shadow-lg"
        style={{
          background: `linear-gradient(135deg, ${colors.primary || '#EC4899'} 0%, ${colors.secondary || '#8B5CF6'} 100%)`,
        }}
      >
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex justify-between items-center">
            <h1
              className="text-4xl font-bold text-white"
              style={{
                fontFamily: fonts.heading || 'Nunito, sans-serif',
              }}
            >
              {theme?.tenant_name || 'Cafe'}
            </h1>
            <button
              onClick={() => setShowCart(!showCart)}
              className="px-8 py-3 rounded-full text-white font-bold shadow-lg transform hover:scale-105 transition-transform"
              style={{
                backgroundColor: colors.accent || '#F59E0B',
              }}
            >
              Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2">
            {menu.map((category: any) => (
              <div key={category.id} className="mb-14">
                <h2
                  className="text-4xl font-bold mb-8"
                  style={{
                    background: `linear-gradient(135deg, ${colors.primary || '#EC4899'}, ${colors.secondary || '#8B5CF6'})`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    fontFamily: fonts.heading || 'Nunito, sans-serif',
                  }}
                >
                  {category.name}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {category.items.map((item: any) => (
                    <div
                      key={item.id}
                      className="p-6 rounded-2xl shadow-xl transform hover:scale-105 transition-transform"
                      style={{
                        backgroundColor: colors.surface || '#FEF3C7',
                        border: `3px solid ${colors.accent || '#F59E0B'}`,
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
                className="sticky top-4 p-6 rounded-2xl shadow-xl border-4"
                style={{
                  backgroundColor: colors.surface || '#FEF3C7',
                  borderColor: colors.accent || '#F59E0B',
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
          font-weight: 700;
          font-size: 1.25rem;
          font-family: ${fonts.heading || 'Nunito, sans-serif'};
          color: ${colors.text || '#1F2937'};
        }
        .menu-item-price {
          color: ${colors.primary || '#EC4899'};
          font-weight: 700;
          font-size: 1.375rem;
        }
        .menu-item-description {
          color: ${colors.secondary || '#8B5CF6'};
          font-size: 0.9375rem;
          margin-bottom: 1rem;
          font-weight: 500;
        }
        .menu-item-add-btn {
          width: 100%;
          padding: 0.875rem;
          border: none;
          border-radius: 0.75rem;
          background: linear-gradient(135deg, ${colors.primary || '#EC4899'}, ${colors.secondary || '#8B5CF6'});
          color: #FFFFFF;
          cursor: pointer;
          font-weight: 700;
          font-size: 1rem;
          transition: all 0.2s;
        }
        .menu-item-add-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 20px ${colors.primary || '#EC4899'}60;
        }
        .cart-container {
          width: 100%;
        }
        .cart-title {
          font-size: 2rem;
          font-weight: 800;
          margin-bottom: 1.5rem;
          font-family: ${fonts.heading || 'Nunito, sans-serif'};
          background: linear-gradient(135deg, ${colors.primary || '#EC4899'}, ${colors.secondary || '#8B5CF6'});
          WebkitBackgroundClip: text;
          WebkitTextFillColor: transparent;
        }
        .cart-item {
          padding: 1rem 0;
          border-bottom: 2px dashed ${colors.border || '#E5E7EB'};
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
          border: 2px solid ${colors.accent || '#F59E0B'};
          background: transparent;
          border-radius: 0.5rem;
          cursor: pointer;
          font-weight: 700;
          color: ${colors.accent || '#F59E0B'};
          transition: all 0.2s;
        }
        .cart-btn-decrease:hover,
        .cart-btn-increase:hover {
          background: ${colors.accent || '#F59E0B'};
          color: ${colors.surface || '#FEF3C7'};
          transform: scale(1.1);
        }
        .cart-item-quantity {
          min-width: 2rem;
          text-align: center;
          font-weight: 700;
        }
        .cart-btn-remove {
          margin-left: auto;
          padding: 0.5rem;
          border: none;
          background: transparent;
          color: ${colors.secondary || '#8B5CF6'};
          cursor: pointer;
          font-size: 1.5rem;
          font-weight: 700;
        }
        .cart-total {
          display: flex;
          justify-content: space-between;
          padding-top: 1.5rem;
          margin-top: 1.5rem;
          border-top: 3px solid ${colors.accent || '#F59E0B'};
          font-weight: 800;
          font-size: 1.75rem;
        }
        .cart-checkout-btn {
          width: 100%;
          padding: 1.125rem;
          margin-top: 1.5rem;
          border: none;
          border-radius: 0.75rem;
          background: linear-gradient(135deg, ${colors.primary || '#EC4899'}, ${colors.secondary || '#8B5CF6'});
          color: #FFFFFF;
          font-weight: 800;
          font-size: 1.25rem;
          cursor: pointer;
          transition: all 0.2s;
        }
        .cart-checkout-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 15px 30px ${colors.primary || '#EC4899'}60;
        }
      `}</style>
    </div>
  );
}

