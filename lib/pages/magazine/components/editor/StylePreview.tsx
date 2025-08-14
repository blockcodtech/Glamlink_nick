'use client';

import { getAlignmentClass } from '../../config/universalStyles';

interface StylePreviewProps {
  title?: string;
  subtitle?: string;
  titleStyles?: {
    fontSize?: string;
    fontFamily?: string;
    weight?: string;
    alignment?: string;
    color?: string;
  };
  subtitleStyles?: {
    fontSize?: string;
    fontFamily?: string;
    weight?: string;
    alignment?: string;
    color?: string;
  };
  bodyText?: string;
  bodyStyles?: {
    fontSize?: string;
    fontFamily?: string;
    weight?: string;
    lineHeight?: string;
    color?: string;
  };
}

export default function StylePreview({
  title = 'Section Title',
  subtitle = 'Section Subtitle',
  titleStyles = {},
  subtitleStyles = {},
  bodyText = 'This is a preview of how your text will appear with the selected styling options. You can see font size, font family, alignment, and color changes in real-time.',
  bodyStyles = {}
}: StylePreviewProps) {
  return (
    <div className="border-2 border-gray-200 rounded-lg bg-white p-6">
      <div className="space-y-4">
        {/* Title Preview */}
        <h2 
          className={`
            ${titleStyles.fontSize || 'text-3xl'} 
            ${titleStyles.fontFamily || 'font-serif'} 
            ${getAlignmentClass(titleStyles.alignment)}
            ${titleStyles.color || 'text-gray-900'}
            font-bold
          `}
        >
          {title}
        </h2>
        
        {/* Subtitle Preview */}
        {subtitle && (
          <p 
            className={`
              ${subtitleStyles.fontSize || 'text-lg'} 
              ${subtitleStyles.fontFamily || 'font-sans'} 
              ${getAlignmentClass(subtitleStyles.alignment)}
              ${subtitleStyles.color || 'text-gray-600'}
            `}
          >
            {subtitle}
          </p>
        )}
        
        {/* Body Text Preview */}
        {bodyText && (
          <div 
            className={`
              ${bodyStyles.fontSize || 'text-base'} 
              ${bodyStyles.fontFamily || 'font-sans'} 
              ${bodyStyles.lineHeight || 'leading-normal'}
              ${bodyStyles.color || 'text-gray-700'}
              mt-4
            `}
          >
            {bodyText}
          </div>
        )}
      </div>
      
      {/* Preview Label */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <span className="text-xs text-gray-500 uppercase tracking-wide">Style Preview</span>
      </div>
    </div>
  );
}

// Compact preview for header only
export function CompactStylePreview({
  title = 'Section Title',
  subtitle = 'Section Subtitle',
  subtitle2,
  titleStyles = {},
  subtitleStyles = {},
  subtitle2Styles = {}
}: Omit<StylePreviewProps, 'bodyText' | 'bodyStyles'> & { 
  subtitle2?: string;
  subtitle2Styles?: {
    fontSize?: string;
    fontFamily?: string;
    weight?: string;
    alignment?: string;
    color?: string;
  };
}) {
  return (
    <div className="border border-gray-200 rounded-md bg-gray-50 p-4">
      {/* Title */}
      <h3 
        className={`
          ${titleStyles.fontSize || 'text-2xl'} 
          ${titleStyles.fontFamily || 'font-serif'} 
          ${titleStyles.weight || 'font-bold'}
          ${getAlignmentClass(titleStyles.alignment)}
          ${titleStyles.color || 'text-gray-900'}
          mb-2
        `}
      >
        {title}
      </h3>
      
      {/* Subtitle */}
      {subtitle && (
        <p 
          className={`
            ${subtitleStyles.fontSize || 'text-base'} 
            ${subtitleStyles.fontFamily || 'font-sans'} 
            ${subtitleStyles.weight || 'font-medium'}
            ${getAlignmentClass(subtitleStyles.alignment)}
            ${subtitleStyles.color || 'text-gray-600'}
          `}
        >
          {subtitle}
        </p>
      )}
      
      {/* Subtitle 2 */}
      {subtitle2 && (
        <p 
          className={`
            ${subtitle2Styles.fontSize || 'text-base'} 
            ${subtitle2Styles.fontFamily || 'font-sans'} 
            ${subtitle2Styles.weight || 'font-normal'}
            ${getAlignmentClass(subtitle2Styles.alignment)}
            ${subtitle2Styles.color || 'text-gray-500'}
            mt-1
          `}
        >
          {subtitle2}
        </p>
      )}
    </div>
  );
}