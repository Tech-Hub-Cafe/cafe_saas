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

export default function ModernTemplate({ menu, theme, tenantSlug }: TemplateProps) {
  const { theme: themeContext } = useTheme();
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
        backgroundColor: colors.background || '#F8FAFC',
        color: colors.text || '#1E293B',
        fontFamily: fonts.body || 'Inter, sans-serif',
      }}
    >
      {/* Header with gradient */}
      <header
        className="shadow-md"
        style={{
          background: `linear-gradient(135deg, ${colors.primary || '#2563EB'} 0%, ${colors.accent || '#10B981'} 100%)`,
        }}
      >
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <h1
              className="text-3xl font-bold text-white"
              style={{
                fontFamily: fonts.heading || 'Poppins, sans-serif',
              }}
            >
              {theme?.tenant_name || 'Cafe'}
            </h1>
            <button
              onClick={() => setShowCart(!showCart)}
              className="px-6 py-2 rounded-full shadow-lg text-white font-semibold"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                backdropFilter: 'blur(10px)',
              }}
            >
              Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Menu with cards */}
          <div className="lg:col-span-2">
            {menu.map((category: any) => (
              <div key={category.id} className="mb-12">
                <h2
                  className="text-3xl font-bold mb-8"
                  style={{
                    color: colors.text || '#1E293B',
                    fontFamily: fonts.heading || 'Poppins, sans-serif',
                  }}
                >
                  {category.name}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {category.items.map((item: any) => (
                    <div
                      key={item.id}
                      className="rounded-xl shadow-lg overflow-hidden transition-transform hover:scale-105"
                      style={{
                        backgroundColor: colors.surface || '#FFFFFF',
                        border: `2px solid ${colors.border || '#E2E8F0'}`,
                      }}
                    >
                      <MenuItem {...item} onAddToCart={addToCart} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Cart Sidebar */}
          <div className="lg:col-span-1">
            {showCart && (
              <div
                className="sticky top-4 p-6 rounded-xl shadow-xl"
                style={{
                  backgroundColor: colors.surface || '#FFFFFF',
                  border: `2px solid ${colors.border || '#E2E8F0'}`,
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
          padding: 1.5rem;
        }
        .menu-item-header {
          display: flex;
          justify-content: space-between;
          align-items: start;
          margin-bottom: 0.75rem;
        }
        .menu-item-name {
          font-weight: 700;
          font-size: 1.125rem;
          font-family: ${fonts.heading || 'Poppins, sans-serif'};
          color: ${colors.text || '#1E293B'};
        }
        .menu-item-price {
          color: ${colors.primary || '#2563EB'};
          font-weight: 700;
          font-size: 1.25rem;
        }
        .menu-item-description {
          color: ${colors.secondary || '#64748B'};
          font-size: 0.875rem;
          margin-bottom: 1rem;
          line-height: 1.5;
        }
        .menu-item-add-btn {
          width: 100%;
          padding: 0.75rem;
          border: none;
          border-radius: 0.5rem;
          background: ${colors.primary || '#2563EB'};
          color: #FFFFFF;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.2s;
        }
        .menu-item-add-btn:hover {
          background: ${colors.accent || '#10B981'};
          transform: translateY(-2px);
        }
        .cart-container {
          width: 100%;
        }
        .cart-title {
          font-size: 1.75rem;
          font-weight: 700;
          margin-bottom: 1.5rem;
          font-family: ${fonts.heading || 'Poppins, sans-serif'};
        }
        .cart-item {
          padding: 1rem 0;
          border-bottom: 1px solid ${colors.border || '#E2E8F0'};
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
          border: 2px solid ${colors.border || '#E2E8F0'};
          background: ${colors.surface || '#FFFFFF'};
          border-radius: 0.5rem;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.2s;
        }
        .cart-btn-decrease:hover,
        .cart-btn-increase:hover {
          background: ${colors.primary || '#2563EB'};
          color: #FFFFFF;
          border-color: ${colors.primary || '#2563EB'};
        }
        .cart-item-quantity {
          min-width: 2rem;
          text-align: center;
          font-weight: 600;
        }
        .cart-btn-remove {
          margin-left: auto;
          padding: 0.5rem;
          border: none;
          background: transparent;
          color: ${colors.secondary || '#64748B'};
          cursor: pointer;
          font-size: 1.5rem;
          line-height: 1;
        }
        .cart-total {
          display: flex;
          justify-content: space-between;
          padding-top: 1.5rem;
          margin-top: 1.5rem;
          border-top: 2px solid ${colors.border || '#E2E8F0'};
          font-weight: 700;
          font-size: 1.5rem;
        }
        .cart-checkout-btn {
          width: 100%;
          padding: 1rem;
          margin-top: 1.5rem;
          border: none;
          border-radius: 0.5rem;
          background: ${colors.primary || '#2563EB'};
          color: #FFFFFF;
          font-weight: 700;
          font-size: 1.125rem;
          cursor: pointer;
          transition: all 0.2s;
        }
        .cart-checkout-btn:hover {
          background: ${colors.accent || '#10B981'};
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
        }
      `}</style>
    </div>
  );
}


