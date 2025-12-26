'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { ThemeProvider } from './theme-context';
import dynamic from 'next/dynamic';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

// Dynamic imports for templates (code splitting)
const templateComponents: Record<string, React.ComponentType<any>> = {
  minimal: dynamic(() => import('@/app/templates/minimal/page'), { ssr: false }),
  modern: dynamic(() => import('@/app/templates/modern/page'), { ssr: false }),
  classic: dynamic(() => import('@/app/templates/classic/page'), { ssr: false }),
  bold: dynamic(() => import('@/app/templates/bold/page'), { ssr: false }),
  elegant: dynamic(() => import('@/app/templates/elegant/page'), { ssr: false }),
  rustic: dynamic(() => import('@/app/templates/rustic/page'), { ssr: false }),
  tech: dynamic(() => import('@/app/templates/tech/page'), { ssr: false }),
  vibrant: dynamic(() => import('@/app/templates/vibrant/page'), { ssr: false }),
  monochrome: dynamic(() => import('@/app/templates/monochrome/page'), { ssr: false }),
  organic: dynamic(() => import('@/app/templates/organic/page'), { ssr: false }),
};

interface MenuData {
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
}

export default function OrderPage() {
  const params = useParams();
  const slug = params.slug as string;
  
  const [theme, setTheme] = useState<any>(null);
  const [menu, setMenu] = useState<MenuData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        // Fetch theme
        const themeRes = await fetch(`${API_URL}/themes/public/${slug}`);
        if (!themeRes.ok) {
          throw new Error('Failed to load theme');
        }
        const themeData = await themeRes.json();
        setTheme(themeData);

        // Fetch menu
        const menuRes = await fetch(`${API_URL}/menu/public/${slug}`);
        if (!menuRes.ok) {
          throw new Error('Failed to load menu');
        }
        const menuData = await menuRes.json();
        setMenu(menuData);
      } catch (err: any) {
        setError(err.message || 'Failed to load page');
      } finally {
        setLoading(false);
      }
    }

    if (slug) {
      loadData();
    }
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error || !theme) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Error</h1>
          <p className="text-gray-600">{error || 'Theme not found'}</p>
        </div>
      </div>
    );
  }

  const TemplateComponent = templateComponents[theme.template_id] || templateComponents.minimal;

  return (
    <ThemeProvider theme={theme}>
      <TemplateComponent menu={menu} theme={theme} tenantSlug={slug} />
    </ThemeProvider>
  );
}
