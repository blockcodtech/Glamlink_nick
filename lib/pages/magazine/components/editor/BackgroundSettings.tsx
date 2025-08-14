'use client';

import { HexColorPicker } from "react-colorful";

interface BackgroundSettingsProps {
  backgroundColor?: string;
  onChange: (color: string) => void;
}

const presetColors = [
  { name: 'White', value: '#ffffff' },
  { name: 'Light Gray', value: '#f9fafb' },
  { name: 'Gray', value: '#f3f4f6' },
  { name: 'Cream', value: '#fef3c7' },
  { name: 'Light Blue', value: '#dbeafe' },
  { name: 'Light Green', value: '#dcfce7' },
  { name: 'Light Pink', value: '#fce7f3' },
  { name: 'Light Purple', value: '#e9d5ff' },
  { name: 'Light Teal', value: '#ccfbf1' },
  { name: 'Beige', value: '#f5e6d3' },
  { name: 'Glamlink Teal', value: '#14b8a6' },
  { name: 'Glamlink Purple', value: '#a855f7' },
];

export default function BackgroundSettings({ backgroundColor, onChange }: BackgroundSettingsProps) {
  const currentColor = backgroundColor || '#ffffff';

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-3">Background Settings</h3>
        
        {/* Color Picker */}
        <div className="space-y-3">
          <div className="flex items-start gap-4">
            {/* Color Picker */}
            <div className="flex-shrink-0">
              <HexColorPicker 
                color={currentColor} 
                onChange={onChange}
                style={{ width: '200px', height: '200px' }}
              />
            </div>
            
            {/* Color Info & Presets */}
            <div className="flex-1 space-y-3">
              {/* Current Color Display */}
              <div className="space-y-2">
                <label className="text-xs text-gray-600">Current Color</label>
                <div className="flex items-center gap-2">
                  <div 
                    className="w-12 h-12 rounded border-2 border-gray-300 shadow-sm"
                    style={{ backgroundColor: currentColor }}
                  />
                  <input
                    type="text"
                    value={currentColor}
                    onChange={(e) => {
                      // Validate hex color format
                      const value = e.target.value;
                      if (/^#[0-9A-Fa-f]{0,6}$/.test(value)) {
                        onChange(value);
                      }
                    }}
                    className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
                    placeholder="#ffffff"
                    maxLength={7}
                  />
                  <button
                    onClick={() => onChange('#ffffff')}
                    className="px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
                  >
                    Reset
                  </button>
                </div>
              </div>
              
              {/* Preset Colors */}
              <div className="space-y-2">
                <label className="text-xs text-gray-600">Quick Presets</label>
                <div className="grid grid-cols-6 gap-2">
                  {presetColors.map(({ name, value }) => (
                    <button
                      key={value}
                      onClick={() => onChange(value)}
                      className={`relative group w-10 h-10 rounded-lg border-2 transition-all hover:scale-110 ${
                        currentColor === value 
                          ? 'border-glamlink-teal shadow-md' 
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                      style={{ backgroundColor: value }}
                      title={name}
                    >
                      {currentColor === value && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <svg className="w-5 h-5 text-white drop-shadow-md" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                      {/* Tooltip */}
                      <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                        {name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Transparency Option */}
              <div className="space-y-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={currentColor === 'transparent'}
                    onChange={(e) => {
                      if (e.target.checked) {
                        onChange('transparent');
                      } else {
                        onChange('#ffffff');
                      }
                    }}
                    className="h-4 w-4 text-glamlink-teal focus:ring-glamlink-teal border-gray-300 rounded"
                  />
                  <span className="text-sm text-gray-700">Transparent Background</span>
                </label>
              </div>
            </div>
          </div>
          
          {/* Helper Text */}
          <p className="text-xs text-gray-500 mt-2">
            Choose a background color for this section. This will be applied to the entire section container in both the editor preview and the published magazine.
          </p>
        </div>
      </div>
    </div>
  );
}