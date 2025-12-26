'use client';

import React, { createContext, useContext, ReactNode } from 'react';

interface ThemeConfig {
  template_id: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    text: string;
    accent: string;
    border?: string;
    surface?: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
  custom_logo_url?: string;
  custom_favicon_url?: string;
  tenant_name?: string;
}

interface ThemeContextType {
  theme: ThemeConfig | null;
  setTheme: (theme: ThemeConfig) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: null,
  setTheme: () => {},
});

export function ThemeProvider({ children, theme: initialTheme }: { children: ReactNode; theme: ThemeConfig | null }) {
  const [theme, setTheme] = React.useState<ThemeConfig | null>(initialTheme);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}


