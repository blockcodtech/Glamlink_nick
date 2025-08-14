'use client';

import { 
  fontSizeOptions, 
  fontFamilyOptions,
  fontWeightOptions, 
  alignmentOptions,
  textColorOptions,
  lineHeightOptions 
} from '../../config/universalStyles';

interface StyleFieldRowProps {
  label: string;
  sizeValue?: string;
  familyValue?: string;
  weightValue?: string;
  alignmentValue?: string;
  colorValue?: string;
  lineHeightValue?: string;
  onSizeChange?: (value: string) => void;
  onFamilyChange?: (value: string) => void;
  onWeightChange?: (value: string) => void;
  onAlignmentChange?: (value: string) => void;
  onColorChange?: (value: string) => void;
  onLineHeightChange?: (value: string) => void;
  showAlignment?: boolean;
  showColor?: boolean;
  showLineHeight?: boolean;
}

export default function StyleFieldRow({
  label,
  sizeValue,
  familyValue,
  weightValue,
  alignmentValue,
  colorValue,
  lineHeightValue,
  onSizeChange,
  onFamilyChange,
  onWeightChange,
  onAlignmentChange,
  onColorChange,
  onLineHeightChange,
  showAlignment = true,
  showColor = false,
  showLineHeight = false
}: StyleFieldRowProps) {
  return (
    <div className="space-y-2 p-3 bg-gray-50 rounded-lg">
      {/* Label */}
      <label className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      
      {/* Controls Row */}
      <div className="flex flex-wrap gap-2">
        {/* Font Size */}
        {onSizeChange && (
          <div className="flex-1 min-w-[140px]">
            <select
              value={sizeValue || ''}
              onChange={(e) => onSizeChange(e.target.value)}
              className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-glamlink-teal"
            >
              <option value="">Size</option>
              {fontSizeOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        )}
        
        {/* Font Family */}
        {onFamilyChange && (
          <div className="flex-1 min-w-[140px]">
            <select
              value={familyValue || ''}
              onChange={(e) => onFamilyChange(e.target.value)}
              className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-glamlink-teal"
            >
              <option value="">Font Family</option>
              {fontFamilyOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        )}
        
        {/* Font Weight */}
        {onWeightChange && (
          <div className="flex-1 min-w-[120px]">
            <select
              value={weightValue || ''}
              onChange={(e) => onWeightChange(e.target.value)}
              className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-glamlink-teal"
            >
              <option value="">Weight</option>
              {fontWeightOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        )}
        
        {/* Alignment */}
        {showAlignment && onAlignmentChange && (
          <div className="flex-1 min-w-[100px]">
            <select
              value={alignmentValue || ''}
              onChange={(e) => onAlignmentChange(e.target.value)}
              className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-glamlink-teal"
            >
              <option value="">Align</option>
              {alignmentOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        )}
        
        {/* Color */}
        {showColor && onColorChange && (
          <div className="flex-1 min-w-[120px]">
            <select
              value={colorValue || ''}
              onChange={(e) => onColorChange(e.target.value)}
              className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-glamlink-teal"
            >
              <option value="">Color</option>
              {textColorOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        )}
        
        {/* Line Height */}
        {showLineHeight && onLineHeightChange && (
          <div className="flex-1 min-w-[120px]">
            <select
              value={lineHeightValue || ''}
              onChange={(e) => onLineHeightChange(e.target.value)}
              className="w-full px-2 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-glamlink-teal"
            >
              <option value="">Line Height</option>
              {lineHeightOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
      
      {/* Visual Indicators */}
      <div className="flex items-center gap-2 text-xs text-gray-500">
        {sizeValue && <span className="px-2 py-1 bg-white rounded border">{sizeValue}</span>}
        {familyValue && <span className="px-2 py-1 bg-white rounded border">{familyValue}</span>}
        {alignmentValue && <span className="px-2 py-1 bg-white rounded border">↔ {alignmentValue}</span>}
        {colorValue && <span className={`px-2 py-1 bg-white rounded border ${colorValue}`}>●</span>}
      </div>
    </div>
  );
}

// Preset Selector Component
export function PresetSelector({
  value,
  onChange,
  presets
}: {
  value?: string;
  onChange: (value: string) => void;
  presets: { value: string; label: string; description?: string }[];
}) {
  return (
    <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Header Format Preset
      </label>
      <select
        value={value || 'custom'}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
      >
        <option value="custom">Custom Settings</option>
        {presets.map(preset => (
          <option key={preset.value} value={preset.value}>
            {preset.label} {preset.description && `- ${preset.description}`}
          </option>
        ))}
      </select>
      {value && value !== 'custom' && (
        <p className="mt-2 text-xs text-blue-700">
          ✓ Using "{presets.find(p => p.value === value)?.label}" preset. Customize fields below to override.
        </p>
      )}
    </div>
  );
}