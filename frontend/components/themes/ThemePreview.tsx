'use client';

interface ThemePreviewProps {
  theme: {
    template_id: string;
    colors: any;
    fonts: any;
  };
}

export default function ThemePreview({ theme }: ThemePreviewProps) {
  return (
    <div
      className="p-8 rounded-lg border-2"
      style={{
        backgroundColor: theme.colors.background || '#FFFFFF',
        borderColor: theme.colors.border || '#E5E5E5',
      }}
    >
      <h3
        className="text-3xl font-bold mb-4"
        style={{
          color: theme.colors.text || '#000000',
          fontFamily: `${theme.fonts.heading || 'Inter'}, sans-serif`,
        }}
      >
        Preview
      </h3>
      <div
        className="mb-4 p-4 rounded"
        style={{
          backgroundColor: theme.colors.surface || theme.colors.background,
          border: `1px solid ${theme.colors.border || '#E5E5E5'}`,
        }}
      >
        <div
          className="font-semibold mb-2"
          style={{
            color: theme.colors.text || '#000000',
            fontFamily: `${theme.fonts.heading || 'Inter'}, sans-serif`,
          }}
        >
          Sample Menu Item
        </div>
        <div
          className="text-sm mb-3"
          style={{
            color: theme.colors.secondary || '#666666',
            fontFamily: `${theme.fonts.body || 'Inter'}, sans-serif`,
          }}
        >
          This is a sample description of a menu item
        </div>
        <div
          className="inline-block px-4 py-2 rounded text-white text-sm font-semibold"
          style={{
            backgroundColor: theme.colors.primary || '#000000',
          }}
        >
          Add to Cart
        </div>
      </div>
      <div className="flex gap-4">
        <div
          className="flex-1 p-3 rounded text-center text-white text-sm"
          style={{
            backgroundColor: theme.colors.primary || '#000000',
          }}
        >
          Primary
        </div>
        <div
          className="flex-1 p-3 rounded text-center text-white text-sm"
          style={{
            backgroundColor: theme.colors.accent || '#FF5733',
          }}
        >
          Accent
        </div>
      </div>
    </div>
  );
}

