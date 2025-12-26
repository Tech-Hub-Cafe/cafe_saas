'use client';

import { useEffect, ReactNode } from 'react';
import { useTheme } from './theme-context';

function ThemeApplier({ children }: { children: ReactNode }) {
  const { theme } = useTheme();

  useEffect(() => {
    if (theme) {
      // Apply theme CSS variables
      const root = document.documentElement;
      root.style.setProperty('--color-primary', theme.colors.primary);
      root.style.setProperty('--color-secondary', theme.colors.secondary);
      root.style.setProperty('--color-background', theme.colors.background);
      root.style.setProperty('--color-text', theme.colors.text);
      root.style.setProperty('--color-accent', theme.colors.accent);
      root.style.setProperty('--color-border', theme.colors.border || '#E5E5E5');
      root.style.setProperty('--color-surface', theme.colors.surface || theme.colors.background);
      root.style.setProperty('--font-heading', `'${theme.fonts.heading}', sans-serif`);
      root.style.setProperty('--font-body', `'${theme.fonts.body}', sans-serif`);

      // Load fonts
      const fontFamilies = [...new Set([theme.fonts.heading, theme.fonts.body])];
      fontFamilies.forEach((fontFamily) => {
        if (!document.querySelector(`link[href*="${fontFamily}"]`)) {
          const link = document.createElement('link');
          link.rel = 'stylesheet';
          link.href = `https://fonts.googleapis.com/css2?family=${fontFamily.replace(/\s+/g, '+')}:wght@400;600;700&display=swap`;
          document.head.appendChild(link);
        }
      });
    }
  }, [theme]);

  return (
    <div className="min-h-screen" style={{ backgroundColor: theme?.colors.background || '#FFFFFF' }}>
      {children}
    </div>
  );
}

export default function OrderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Theme will be provided by page component
  return <ThemeApplier>{children}</ThemeApplier>;
}
