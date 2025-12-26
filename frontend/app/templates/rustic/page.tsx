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

export default function RusticTemplate({ menu, theme, tenantSlug }: TemplateProps) {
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
        backgroundColor: colors.background || '#F5E6D3',
        color: colors.text || '#5C4033',
        fontFamily: fonts.body || 'Lato, sans-serif',
      }}
    >
      <header
        className="border-b-4"
        style={{
          borderColor: colors.primary || '#8B4513',
          backgroundColor: colors.surface || '#FFF8DC',
          backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(139, 69, 19, 0.03) 10px, rgba(139, 69, 19, 0.03) 20px)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex justify-between items-center">
            <h1
              className="text-4xl font-bold"
              style={{
                color: colors.primary || '#8B4513',
                fontFamily: fonts.heading || 'Merriweather, serif',
              }}
            >
              {theme?.tenant_name || 'Cafe'}
            </h1>
            <button
              onClick={() => setShowCart(!showCart)}
              className="px-6 py-3 rounded-lg font-semibold"
              style={{
                backgroundColor: colors.accent || '#CD853F',
                color: colors.background || '#F5E6D3',
                border: `2px solid ${colors.primary || '#8B4513'}`,
              }}
            >
              Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            {menu.map((category: any) => (
              <div key={category.id} className="mb-16">
                <h2
                  className="text-3xl font-bold mb-8 pb-3 border-b-2"
                  style={{
                    color: colors.primary || '#8B4513',
                    borderColor: colors.border || '#D2B48C',
                    fontFamily: fonts.heading || 'Merriweather, serif',
                  }}
                >
                  {category.name}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {category.items.map((item: any) => (
                    <div
                      key={item.id}
                      className="p-6 rounded-lg border-2 shadow-md"
                      style={{
                        borderColor: colors.border || '#D2B48C',
                        backgroundColor: colors.surface || '#FFF8DC',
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
                className="sticky top-4 p-6 rounded-lg border-2 shadow-lg"
                style={{
                  backgroundColor: colors.surface || '#FFF8DC',
                  borderColor: colors.border || '#D2B48C',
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
          font-family: ${fonts.heading || 'Merriweather, serif'};
          color: ${colors.text || '#5C4033'};
        }
        .menu-item-price {
          color: ${colors.primary || '#8B4513'};
          font-weight: 700;
          font-size: 1.125rem;
        }
        .menu-item-description {
          color: ${colors.secondary || '#A0826D'};
          font-size: 0.9375rem;
          margin-bottom: 1rem;
          line-height: 1.6;
        }
        .menu-item-add-btn {
          padding: 0.625rem 1.25rem;
          border: 2px solid ${colors.primary || '#8B4513'};
          border-radius: 0.5rem;
          background: transparent;
          color: ${colors.primary || '#8B4513'};
          cursor: pointer;
          font-weight: 600;
          transition: all 0.2s;
        }
        .menu-item-add-btn:hover {
          background: ${colors.accent || '#CD853F'};
          border-color: ${colors.accent || '#CD853F'};
          color: ${colors.background || '#F5E6D3'};
        }
        .cart-container {
          width: 100%;
        }
        .cart-title {
          font-size: 1.75rem;
          font-weight: 700;
          margin-bottom: 1.5rem;
          font-family: ${fonts.heading || 'Merriweather, serif'};
        }
        .cart-item {
          padding: 1rem 0;
          border-bottom: 1px solid ${colors.border || '#D2B48C'};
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
          width: 2.25rem;
          height: 2.25rem;
          border: 2px solid ${colors.border || '#D2B48C'};
          background: transparent;
          border-radius: 0.5rem;
          cursor: pointer;
          font-weight: 600;
        }
        .cart-btn-decrease:hover,
        .cart-btn-increase:hover {
          background: ${colors.accent || '#CD853F'};
          color: ${colors.background || '#F5E6D3'};
          border-color: ${colors.accent || '#CD853F'};
        }
        .cart-item-quantity {
          min-width: 2rem;
          text-align: center;
          font-weight: 600;
        }
        .cart-btn-remove {
          margin-left: auto;
          padding: 0.25rem 0.5rem;
          border: none;
          background: transparent;
          color: ${colors.secondary || '#A0826D'};
          cursor: pointer;
        }
        .cart-total {
          display: flex;
          justify-content: space-between;
          padding-top: 1.5rem;
          margin-top: 1.5rem;
          border-top: 2px solid ${colors.border || '#D2B48C'};
          font-weight: 700;
          font-size: 1.5rem;
        }
        .cart-checkout-btn {
          width: 100%;
          padding: 1rem;
          margin-top: 1.5rem;
          border: 2px solid ${colors.primary || '#8B4513'};
          border-radius: 0.5rem;
          background: ${colors.accent || '#CD853F'};
          color: ${colors.background || '#F5E6D3'};
          font-weight: 700;
          font-size: 1.125rem;
          cursor: pointer;
          transition: all 0.2s;
        }
        .cart-checkout-btn:hover {
          background: ${colors.primary || '#8B4513'};
          border-color: ${colors.primary || '#8B4513'};
        }
      `}</style>
    </div>
  );
}

