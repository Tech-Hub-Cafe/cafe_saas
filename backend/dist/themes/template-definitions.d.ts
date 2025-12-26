export interface TemplateDefinition {
    id: string;
    name: string;
    description: string;
    previewImage?: string;
    defaultColors: {
        primary: string;
        secondary: string;
        background: string;
        text: string;
        accent: string;
        border?: string;
        surface?: string;
    };
    defaultFonts: {
        heading: string;
        body: string;
    };
    customizableFields: string[];
}
export declare const TEMPLATE_DEFINITIONS: TemplateDefinition[];
export declare function getTemplateDefinition(templateId: string): TemplateDefinition | null;
export declare function getDefaultTheme(templateId?: string): any;
