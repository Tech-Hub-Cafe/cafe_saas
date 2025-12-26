'use client';

import { useState, useEffect } from 'react';
import TemplateGallery from '@/components/themes/TemplateGallery';
import ColorPicker from '@/components/themes/ColorPicker';
import FontSelector from '@/components/themes/FontSelector';
import ThemePreview from '@/components/themes/ThemePreview';
import GlassBox from '@/components/common/GlassBox';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export default function ThemeSettingsPage() {
  const [templates, setTemplates] = useState<any[]>([]);
  const [currentTheme, setCurrentTheme] = useState<any>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('minimal');
  const [customColors, setCustomColors] = useState<any>({});
  const [customFonts, setCustomFonts] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedTemplate && templates.length > 0) {
      const template = templates.find((t) => t.id === selectedTemplate);
      if (template) {
        const previewTheme = {
          template_id: selectedTemplate,
          colors: {
            ...template.defaultColors,
            ...customColors,
          },
          fonts: {
            ...template.defaultFonts,
            ...customFonts,
          },
        };
        setCurrentTheme(previewTheme);
      }
    }
  }, [selectedTemplate, customColors, customFonts, templates]);

  async function loadData() {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        // Redirect to login
        window.location.href = '/login';
        return;
      }

      // Load templates
      const templatesRes = await fetch(`${API_URL}/themes/templates`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const templatesData = await templatesRes.json();
      setTemplates(templatesData);

      // Load current theme
      const themeRes = await fetch(`${API_URL}/themes`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (themeRes.ok) {
        const themeData = await themeRes.json();
        setSelectedTemplate(themeData.template_id || 'minimal');
        setCustomColors(themeData.colors || {});
        setCustomFonts(themeData.fonts || {});
      }
    } catch (error) {
      console.error('Failed to load theme data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const template = templates.find((t) => t.id === selectedTemplate);
      const colors = {
        ...template.defaultColors,
        ...customColors,
      };
      const fonts = {
        ...template.defaultFonts,
        ...customFonts,
      };

      await fetch(`${API_URL}/themes`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          template_id: selectedTemplate,
          custom_colors: customColors,
          custom_fonts: customFonts,
        }),
      });

      alert('Theme saved successfully!');
    } catch (error) {
      console.error('Failed to save theme:', error);
      alert('Failed to save theme');
    } finally {
      setSaving(false);
    }
  }

  function handleTemplateSelect(templateId: string) {
    setSelectedTemplate(templateId);
    const template = templates.find((t) => t.id === templateId);
    if (template) {
      // Reset custom colors/fonts when changing template
      setCustomColors({});
      setCustomFonts({});
    }
  }

  function handleColorChange(key: string, value: string) {
    setCustomColors((prev: any) => ({
      ...prev,
      [key]: value,
    }));
  }

  function handleFontChange(key: string, value: string) {
    setCustomFonts((prev: any) => ({
      ...prev,
      [key]: value,
    }));
  }

  if (loading) {
    return (
    <>
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-lime-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-green-800">Loading theme settings...</p>
        </div>
      </div>
    );
  }

  const template = templates.find((t) => t.id === selectedTemplate);
  const customizableFields = template?.customizableFields || [];

  return (
    <>
    <>
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-green-800 mb-2">Theme Settings</h1>
              <p className="text-green-700">Customize your website design</p>
            </div>

            {/* Template Selection */}
            <GlassBox
              variant="subtle"
              className="p-6 mb-8"
              style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
            >
              <h2 className="text-2xl font-bold text-green-800 mb-6">Choose Template</h2>
              <TemplateGallery
                templates={templates}
                selectedTemplate={selectedTemplate}
                onSelectTemplate={handleTemplateSelect}
              />
            </GlassBox>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Customization Panel */}
              <GlassBox
                variant="subtle"
                className="p-6"
                style={{ backgroundColor: 'rgb(7, 26, 23)', '--glass-bg-opacity': '1', color: 'white' } as React.CSSProperties}
              >
                <h2 className="text-2xl font-bold text-white mb-6">Customize Colors</h2>

                {customizableFields.includes('primary') && (
                  <div className="mb-4">
                    <ColorPicker
                      label="Primary Color"
                      value={customColors.primary || template?.defaultColors.primary || '#000000'}
                      onChange={(value) => handleColorChange('primary', value)}
                    />
                  </div>
                )}

                {customizableFields.includes('secondary') && (
                  <div className="mb-4">
                    <ColorPicker
                      label="Secondary Color"
                      value={customColors.secondary || template?.defaultColors.secondary || '#666666'}
                      onChange={(value) => handleColorChange('secondary', value)}
                    />
                  </div>
                )}

                {customizableFields.includes('accent') && (
                  <div className="mb-4">
                    <ColorPicker
                      label="Accent Color"
                      value={customColors.accent || template?.defaultColors.accent || '#FF5733'}
                      onChange={(value) => handleColorChange('accent', value)}
                    />
                  </div>
                )}

                <h2 className="text-2xl font-bold text-white mb-6 mt-8">Customize Fonts</h2>

                {customizableFields.includes('heading') && (
                  <div className="mb-4">
                    <FontSelector
                      label="Heading Font"
                      value={customFonts.heading || template?.defaultFonts.heading || 'Inter'}
                      onChange={(value) => handleFontChange('heading', value)}
                    />
                  </div>
                )}

                {customizableFields.includes('body') && (
                  <div className="mb-4">
                    <FontSelector
                      label="Body Font"
                      value={customFonts.body || template?.defaultFonts.body || 'Inter'}
                      onChange={(value) => handleFontChange('body', value)}
                    />
                  </div>
                )}

                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="mt-8 w-full bg-lime-400 text-green-800 px-6 py-3 rounded-lg font-semibold hover:bg-lime-300 disabled:opacity-50 transition-colors"
                >
                  {saving ? 'Saving...' : 'Save Theme'}
                </button>
              </GlassBox>

              {/* Preview Panel */}
              <GlassBox
                variant="subtle"
                className="p-6"
                style={{ backgroundColor: 'rgb(254, 250, 244)', '--glass-bg-opacity': '1' } as React.CSSProperties}
              >
                <h2 className="text-2xl font-bold text-green-800 mb-6">Live Preview</h2>
                {currentTheme && <ThemePreview theme={currentTheme} />}
              </GlassBox>
            </div>
          </>
  );
}

