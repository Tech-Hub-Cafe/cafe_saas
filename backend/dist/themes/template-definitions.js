"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TEMPLATE_DEFINITIONS = void 0;
exports.getTemplateDefinition = getTemplateDefinition;
exports.getDefaultTheme = getDefaultTheme;
exports.TEMPLATE_DEFINITIONS = [
    {
        id: 'minimal',
        name: 'Minimal',
        description: 'Clean and simple design with lots of white space',
        defaultColors: {
            primary: '#000000',
            secondary: '#666666',
            background: '#FFFFFF',
            text: '#000000',
            accent: '#FF5733',
            border: '#E5E5E5',
            surface: '#FAFAFA',
        },
        defaultFonts: {
            heading: 'Inter',
            body: 'Inter',
        },
        customizableFields: ['primary', 'secondary', 'accent', 'heading', 'body'],
    },
    {
        id: 'modern',
        name: 'Modern',
        description: 'Contemporary card-based layout with rounded corners',
        defaultColors: {
            primary: '#2563EB',
            secondary: '#64748B',
            background: '#F8FAFC',
            text: '#1E293B',
            accent: '#10B981',
            border: '#E2E8F0',
            surface: '#FFFFFF',
        },
        defaultFonts: {
            heading: 'Poppins',
            body: 'Inter',
        },
        customizableFields: ['primary', 'secondary', 'accent', 'heading', 'body'],
    },
    {
        id: 'classic',
        name: 'Classic',
        description: 'Traditional cafe aesthetic with warm tones',
        defaultColors: {
            primary: '#8B4513',
            secondary: '#A0522D',
            background: '#FFF8DC',
            text: '#3E2723',
            accent: '#D2691E',
            border: '#DEB887',
            surface: '#FFFFFF',
        },
        defaultFonts: {
            heading: 'Playfair Display',
            body: 'Lora',
        },
        customizableFields: ['primary', 'secondary', 'accent', 'heading', 'body'],
    },
    {
        id: 'bold',
        name: 'Bold',
        description: 'High contrast design with vibrant colors',
        defaultColors: {
            primary: '#FF1744',
            secondary: '#FF6D00',
            background: '#FFFFFF',
            text: '#000000',
            accent: '#FFC400',
            border: '#000000',
            surface: '#FFF9C4',
        },
        defaultFonts: {
            heading: 'Montserrat',
            body: 'Roboto',
        },
        customizableFields: ['primary', 'secondary', 'accent', 'heading', 'body'],
    },
    {
        id: 'elegant',
        name: 'Elegant',
        description: 'Sophisticated and refined design',
        defaultColors: {
            primary: '#2C3E50',
            secondary: '#7F8C8D',
            background: '#FFFFFF',
            text: '#2C3E50',
            accent: '#C9A961',
            border: '#D5DBDB',
            surface: '#F8F9F9',
        },
        defaultFonts: {
            heading: 'Cormorant Garamond',
            body: 'Cormorant',
        },
        customizableFields: ['primary', 'secondary', 'accent', 'heading', 'body'],
    },
    {
        id: 'rustic',
        name: 'Rustic',
        description: 'Warm and cozy feeling with earthy colors',
        defaultColors: {
            primary: '#8B4513',
            secondary: '#A0826D',
            background: '#F5E6D3',
            text: '#5C4033',
            accent: '#CD853F',
            border: '#D2B48C',
            surface: '#FFF8DC',
        },
        defaultFonts: {
            heading: 'Merriweather',
            body: 'Lato',
        },
        customizableFields: ['primary', 'secondary', 'accent', 'heading', 'body'],
    },
    {
        id: 'tech',
        name: 'Tech',
        description: 'Tech-forward design with gradient accents',
        defaultColors: {
            primary: '#6366F1',
            secondary: '#8B5CF6',
            background: '#0F172A',
            text: '#F1F5F9',
            accent: '#06B6D4',
            border: '#1E293B',
            surface: '#1E293B',
        },
        defaultFonts: {
            heading: 'Space Grotesk',
            body: 'Inter',
        },
        customizableFields: ['primary', 'secondary', 'accent', 'heading', 'body'],
    },
    {
        id: 'vibrant',
        name: 'Vibrant',
        description: 'Colorful and energetic design',
        defaultColors: {
            primary: '#EC4899',
            secondary: '#8B5CF6',
            background: '#FFFFFF',
            text: '#1F2937',
            accent: '#F59E0B',
            border: '#E5E7EB',
            surface: '#FEF3C7',
        },
        defaultFonts: {
            heading: 'Nunito',
            body: 'Open Sans',
        },
        customizableFields: ['primary', 'secondary', 'accent', 'heading', 'body'],
    },
    {
        id: 'monochrome',
        name: 'Monochrome',
        description: 'Black and white minimalist design',
        defaultColors: {
            primary: '#000000',
            secondary: '#4A4A4A',
            background: '#FFFFFF',
            text: '#000000',
            accent: '#808080',
            border: '#CCCCCC',
            surface: '#F5F5F5',
        },
        defaultFonts: {
            heading: 'Roboto',
            body: 'Roboto',
        },
        customizableFields: ['primary', 'secondary', 'accent', 'heading', 'body'],
    },
    {
        id: 'organic',
        name: 'Organic',
        description: 'Natural and earthy tones',
        defaultColors: {
            primary: '#4A7C59',
            secondary: '#7A9B76',
            background: '#F5F5DC',
            text: '#2D5016',
            accent: '#8FBC8F',
            border: '#D4C5B9',
            surface: '#FAF0E6',
        },
        defaultFonts: {
            heading: 'Cabin',
            body: 'Lato',
        },
        customizableFields: ['primary', 'secondary', 'accent', 'heading', 'body'],
    },
];
function getTemplateDefinition(templateId) {
    return exports.TEMPLATE_DEFINITIONS.find((t) => t.id === templateId) || null;
}
function getDefaultTheme(templateId = 'minimal') {
    const template = getTemplateDefinition(templateId) || exports.TEMPLATE_DEFINITIONS[0];
    return {
        template_id: template.id,
        colors: template.defaultColors,
        fonts: template.defaultFonts,
    };
}
//# sourceMappingURL=template-definitions.js.map