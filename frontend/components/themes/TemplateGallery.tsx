'use client';

import { useState } from 'react';

interface Template {
  id: string;
  name: string;
  description: string;
  defaultColors: any;
}

interface TemplateGalleryProps {
  templates: Template[];
  selectedTemplate: string;
  onSelectTemplate: (templateId: string) => void;
}

export default function TemplateGallery({
  templates,
  selectedTemplate,
  onSelectTemplate,
}: TemplateGalleryProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {templates.map((template) => (
        <div
          key={template.id}
          onClick={() => onSelectTemplate(template.id)}
          className={`cursor-pointer rounded-lg border-2 p-6 transition-all ${
            selectedTemplate === template.id
              ? 'border-blue-500 ring-2 ring-blue-200'
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <div
            className="h-32 rounded mb-4 flex items-center justify-center text-white font-bold text-xl"
            style={{
              background: `linear-gradient(135deg, ${template.defaultColors.primary}, ${template.defaultColors.accent})`,
            }}
          >
            {template.name}
          </div>
          <h3 className="font-semibold text-lg mb-2">{template.name}</h3>
          <p className="text-sm text-gray-600">{template.description}</p>
          {selectedTemplate === template.id && (
            <div className="mt-4 text-blue-600 font-semibold text-sm">Selected ✓</div>
          )}
        </div>
      ))}
    </div>
  );
}

