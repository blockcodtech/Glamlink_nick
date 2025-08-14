// Header layout presets for Marie's Corner section
export interface HeaderLayoutPreset {
  titleFontSize: string;
  titleFontFamily: string;
  taglineFontSize: string;
  taglineFontFamily: string;
  subtitleFontSize: string;
  subtitleFontFamily: string;
  authorImageSize: 'small' | 'medium' | 'large' | 'xl';
  quoteAlignment: 'left' | 'center' | 'bottom-center';
  quoteStyle: 'decorative' | 'inline';
}

export const headerLayoutPresets: Record<string, HeaderLayoutPreset> = {
  layout1: {
    // Classic Magazine Layout
    titleFontSize: 'text-4xl md:text-5xl',
    titleFontFamily: 'font-serif',
    taglineFontSize: 'text-xl md:text-2xl',
    taglineFontFamily: 'font-sans',
    subtitleFontSize: 'text-sm',
    subtitleFontFamily: 'font-sans',
    authorImageSize: 'medium',
    quoteAlignment: 'left',
    quoteStyle: 'decorative'
  },
  layout2: {
    // Modern Editorial Layout (matches design image)
    titleFontSize: 'text-3xl md:text-4xl',
    titleFontFamily: 'font-georgia serif',
    taglineFontSize: 'text-lg md:text-xl',
    taglineFontFamily: 'font-sans',
    subtitleFontSize: 'text-xs md:text-sm',
    subtitleFontFamily: 'font-sans',
    authorImageSize: 'large',
    quoteAlignment: 'bottom-center',
    quoteStyle: 'inline'
  },
  layout3: {
    // Bold Impact Layout
    titleFontSize: 'text-5xl md:text-6xl',
    titleFontFamily: 'font-bold font-sans',
    taglineFontSize: 'text-2xl md:text-3xl',
    taglineFontFamily: 'font-light font-sans',
    subtitleFontSize: 'text-base',
    subtitleFontFamily: 'font-sans',
    authorImageSize: 'xl',
    quoteAlignment: 'center',
    quoteStyle: 'inline'
  }
};

// Font family class mappings
export const fontFamilyClasses: Record<string, string> = {
  'serif': 'font-serif',
  'sans': 'font-sans',
  'georgia': 'font-[Georgia,serif]',
  'playfair': 'font-[Playfair_Display,serif]',
  'merriweather': 'font-[Merriweather,serif]',
  'montserrat': 'font-[Montserrat,sans-serif]',
  'roboto': 'font-[Roboto,sans-serif]',
  'lato': 'font-[Lato,sans-serif]'
};

// Font size class mappings
export const fontSizeClasses: Record<string, string> = {
  'xs': 'text-xs',
  'sm': 'text-sm',
  'base': 'text-base',
  'lg': 'text-lg',
  'xl': 'text-xl',
  '2xl': 'text-2xl',
  '3xl': 'text-3xl',
  '4xl': 'text-4xl',
  '5xl': 'text-5xl',
  '6xl': 'text-6xl'
};

// Author image size mappings
export const authorImageSizes: Record<string, { width: string; height: string }> = {
  small: { width: 'w-12', height: 'h-12' },
  medium: { width: 'w-16', height: 'h-16' },
  large: { width: 'w-20', height: 'h-20' },
  xl: { width: 'w-24', height: 'h-24' }
};

// Helper function to get layout preset
export function getLayoutPreset(layoutName?: string): Partial<HeaderLayoutPreset> {
  if (!layoutName || layoutName === 'custom') {
    return {};
  }
  return headerLayoutPresets[layoutName] || {};
}

// Helper function to merge custom settings with preset
export function mergeLayoutSettings(
  content: any,
  preset: Partial<HeaderLayoutPreset>
): HeaderLayoutPreset {
  return {
    titleFontSize: content.titleFontSize || preset.titleFontSize || 'text-4xl md:text-5xl',
    titleFontFamily: content.titleFontFamily || preset.titleFontFamily || 'font-serif',
    taglineFontSize: content.taglineFontSize || preset.taglineFontSize || 'text-xl',
    taglineFontFamily: content.taglineFontFamily || preset.taglineFontFamily || 'font-sans',
    subtitleFontSize: content.subtitleFontSize || preset.subtitleFontSize || 'text-sm',
    subtitleFontFamily: content.subtitleFontFamily || preset.subtitleFontFamily || 'font-sans',
    authorImageSize: content.authorImageSize || preset.authorImageSize || 'medium',
    quoteAlignment: content.quoteAlignment || preset.quoteAlignment || 'left',
    quoteStyle: content.quoteStyle || preset.quoteStyle || 'decorative'
  };
}