'use client';

const AVAILABLE_FONTS = [
  'Inter',
  'Poppins',
  'Roboto',
  'Playfair Display',
  'Montserrat',
  'Cormorant Garamond',
  'Merriweather',
  'Space Grotesk',
  'Nunito',
  'Lato',
  'Open Sans',
  'Cabin',
  'Cormorant',
  'Lora',
];

interface FontSelectorProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export default function FontSelector({ label, value, onChange }: FontSelectorProps) {
  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        style={{ fontFamily: value }}
      >
        {AVAILABLE_FONTS.map((font) => (
          <option key={font} value={font} style={{ fontFamily: font }}>
            {font}
          </option>
        ))}
      </select>
    </div>
  );
}

