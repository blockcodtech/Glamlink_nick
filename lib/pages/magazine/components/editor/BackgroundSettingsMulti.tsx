'use client';

import { useState } from 'react';
import { HexColorPicker } from "react-colorful";
import { SectionBackgroundConfig } from '../../types';

interface BackgroundArea {
  key: string;
  label: string;
  description?: string;
}

interface BackgroundSettingsMultiProps {
  backgroundColor?: string | SectionBackgroundConfig;
  onChange: (color: string | SectionBackgroundConfig) => void;
  areas?: BackgroundArea[];
  sectionType?: string;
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

const gradientPresets = [
  { name: 'Teal to Purple', value: 'linear-gradient(135deg, rgba(20, 184, 166, 0.05), rgba(168, 85, 247, 0.05))' },
  { name: 'Gold Shimmer', value: 'linear-gradient(135deg, rgba(251, 191, 36, 0.05), white)' },
  { name: 'Purple Glow', value: 'linear-gradient(135deg, rgba(168, 85, 247, 0.1), rgba(20, 184, 166, 0.1))' },
  { name: 'Sunset', value: 'linear-gradient(135deg, #fee2e2, #fef3c7, #dbeafe)' },
  { name: 'Ocean', value: 'linear-gradient(180deg, #dbeafe, #ccfbf1)' },
  { name: 'Rose Garden', value: 'linear-gradient(135deg, #fce7f3, #e9d5ff)' },
  { name: 'Warm Gray', value: 'linear-gradient(180deg, white, #f9fafb)' },
  { name: 'Cool Mist', value: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)' },
  { name: 'Peach Cream', value: 'linear-gradient(135deg, #fef3c7, #fed7aa)' },
  { name: 'Mint Fresh', value: 'linear-gradient(135deg, #dcfce7, #bbf7d0)' },
  { name: 'Lavender Dream', value: 'linear-gradient(135deg, #e9d5ff, #c084fc)' },
  { name: 'Coral Reef', value: 'linear-gradient(135deg, #fecaca, #fbbf24)' },
];

const tailwindPresets = [
  { name: 'Glamlink Gradient', value: 'bg-gradient-to-br from-glamlink-teal/5 to-glamlink-purple/5' },
  { name: 'Teal Fade', value: 'bg-gradient-to-b from-glamlink-teal/10 to-transparent' },
  { name: 'Purple Fade', value: 'bg-gradient-to-b from-glamlink-purple/10 to-transparent' },
  { name: 'Gold Shimmer', value: 'bg-gradient-to-br from-yellow-50 to-amber-50' },
  { name: 'Ocean Blue', value: 'bg-gradient-to-br from-blue-50 to-cyan-50' },
  { name: 'Rose Blush', value: 'bg-gradient-to-br from-pink-50 to-rose-50' },
  { name: 'Mint Green', value: 'bg-gradient-to-br from-green-50 to-emerald-50' },
  { name: 'Lavender', value: 'bg-gradient-to-br from-purple-50 to-violet-50' },
  { name: 'Peach', value: 'bg-gradient-to-br from-orange-50 to-amber-50' },
  { name: 'Gray Fade', value: 'bg-gradient-to-b from-gray-50 to-white' },
  { name: 'Slate', value: 'bg-gradient-to-br from-slate-50 to-gray-50' },
  { name: 'Warm', value: 'bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50' },
];

// Define background areas for each section type
const sectionBackgroundAreas: Record<string, BackgroundArea[]> = {
  // Main content sections
  'whats-new-glamlink': [
    { key: 'main', label: 'Main Background', description: 'Outer wrapper background' },
    { key: 'features', label: 'Feature Cards', description: 'New features card backgrounds' },
    { key: 'sneakPeeks', label: 'Coming Soon Cards', description: 'Sneak peek card backgrounds' },
    { key: 'tips', label: 'Pro Tips Cards', description: 'Tips card backgrounds' },
    { key: 'usageBoosts', label: 'Usage Boosts Section', description: 'Usage boosts container background' }
  ],
  'maries-corner': [
    { key: 'main', label: 'Main Background', description: 'Outer wrapper background' },
    { key: 'introProfile', label: 'Intro Profile', description: 'Author introduction section background' },
    { key: 'quoteSection', label: 'Quote Section', description: 'Main quote area background' },
    { key: 'articleSection', label: 'Article Section', description: 'Article content background' },
    { key: 'sidebar', label: 'Sidebar', description: 'Sidebar background' },
    { key: 'mariesPicks', label: "Marie's Picks", description: 'Product recommendations background' },
    { key: 'numberedTips', label: 'Numbered Tips', description: 'Numbered tips section background' },
    { key: 'photoGallery', label: 'Photo Gallery', description: 'Photo gallery section background' },
    { key: 'socialFollow', label: 'Social Follow', description: 'Social media follow section background' }
  ],
  'maries-column': [
    { key: 'main', label: 'Main Background', description: 'Outer wrapper background' },
    { key: 'content', label: 'Content Area', description: 'Main content background' },
    { key: 'keyTakeaways', label: 'Key Takeaways', description: 'Takeaways section background' },
    { key: 'actionItems', label: 'Action Items', description: 'Action items background' }
  ],
  'coin-drop': [
    { key: 'main', label: 'Main Background', description: 'Outer wrapper background' },
    { key: 'challenge', label: 'Challenge Card', description: 'Monthly challenge background' },
    { key: 'waysToEarn', label: 'Ways to Earn', description: 'Earning methods background' },
    { key: 'rewards', label: 'Featured Rewards', description: 'Rewards section background' },
    { key: 'leaderboard', label: 'Leaderboard', description: 'Leaderboard background' }
  ],
  'top-treatment': [
    { key: 'main', label: 'Main Background', description: 'Outer wrapper background' },
    { key: 'details', label: 'Treatment Details', description: 'Details section background' },
    { key: 'benefits', label: 'Benefits Section', description: 'Benefits cards background' },
    { key: 'stats', label: 'Stats Cards', description: 'Duration/frequency/price cards' },
    { key: 'proInsights', label: 'Pro Insights', description: 'Professional insights cards' },
    { key: 'goodToKnow', label: 'Good to Know', description: 'Additional info section background' }
  ],
  'top-product-spotlight': [
    { key: 'main', label: 'Main Background', description: 'Outer wrapper background' },
    { key: 'productInfo', label: 'Product Info', description: 'Product details section' },
    { key: 'features', label: 'Key Features', description: 'Features section background' },
    { key: 'reviews', label: 'Reviews Section', description: 'Review highlights background' },
    { key: 'similarProducts', label: 'Similar Products', description: 'Related products background' },
    { key: 'similarProductCards', label: 'Similar Product Cards', description: 'Individual similar product cards' }
  ],
  'magazine-closing': [
    { key: 'main', label: 'Main Background', description: 'Outer wrapper background' },
    { key: 'whatsNext', label: "What's Next Section", description: 'Next issue preview background' },
    { key: 'nextIssue', label: 'Next Issue', description: 'Next issue container background' },
    { key: 'upcomingHighlights', label: 'Upcoming Highlights Card', description: 'Individual upcoming highlight cards' },
    { key: 'spotlightReel', label: 'Spotlight Reel', description: 'Spotlight cards background' },
    { key: 'joinMovement', label: 'Join Movement', description: 'CTA section background' }
  ],
  'rising-star': [
    { key: 'main', label: 'Main Background', description: 'Outer wrapper background' },
    { key: 'bio', label: 'Bio Section', description: 'Biography area background' },
    { key: 'quote', label: 'Quote Section', description: 'Quote area background' },
    { key: 'gallery', label: 'Photo Gallery', description: 'Gallery section background' },
    { key: 'accolades', label: 'Accolades', description: 'Achievements section background' },
    { key: 'socialMedia', label: 'Social Media', description: 'Social media links section background' }
  ],
  'cover-pro-feature': [
    { key: 'main', label: 'Main Background', description: 'Outer wrapper background' },
    { key: 'hero', label: 'Hero Section', description: 'Hero area background' },
    { key: 'journey', label: 'Journey Section', description: 'Professional journey background' },
    { key: 'achievements', label: 'Achievements', description: 'Achievements section background' },
    { key: 'gallery', label: 'Photo Gallery', description: 'Gallery background' }
  ],
  'glamlink-stories': [
    { key: 'main', label: 'Main Background', description: 'Outer wrapper background' },
    { key: 'stories', label: 'Story Cards', description: 'Individual story card backgrounds' },
    { key: 'featured', label: 'Featured Stories', description: 'Featured stories section background' }
  ],
  'spotlight-city': [
    { key: 'main', label: 'Main Background', description: 'Outer wrapper background' },
    { key: 'hero', label: 'City Hero', description: 'City overview section' },
    { key: 'topPros', label: 'Top Professionals', description: 'Professional cards background' },
    { key: 'events', label: 'Local Events', description: 'Events section background' },
    { key: 'trends', label: 'Local Trends', description: 'Trends section background' }
  ],
  'pro-tips': [
    { key: 'main', label: 'Main Background', description: 'Outer wrapper background' },
    { key: 'author', label: 'Author Section', description: 'Author info background' },
    { key: 'tips', label: 'Tips Cards', description: 'Individual tip card backgrounds' },
    { key: 'cta', label: 'Call to Action', description: 'CTA section background' }
  ],
  'event-roundup': [
    { key: 'main', label: 'Main Background', description: 'Outer wrapper background' },
    { key: 'upcoming', label: 'Upcoming Events', description: 'Upcoming events cards' },
    { key: 'past', label: 'Past Events', description: 'Past events section background' }
  ],
  'whats-hot-whats-out': [
    { key: 'main', label: 'Main Background', description: 'Outer wrapper background' },
    { key: 'hot', label: "What's Hot", description: 'Hot items section background' },
    { key: 'out', label: "What's Out", description: 'Out items section background' }
  ],
  'quote-wall': [
    { key: 'main', label: 'Main Background', description: 'Outer wrapper background' },
    { key: 'quotes', label: 'Quote Cards', description: 'Individual quote backgrounds' },
    { key: 'featured', label: 'Featured Quote', description: 'Featured quote background' }
  ],
  // Standard content sections
  'featured-story': [
    { key: 'main', label: 'Main Background', description: 'Outer wrapper background' },
    { key: 'hero', label: 'Hero Section', description: 'Hero image area background' },
    { key: 'content', label: 'Content Area', description: 'Article content background' }
  ],
  'product-showcase': [
    { key: 'main', label: 'Main Background', description: 'Outer wrapper background' },
    { key: 'products', label: 'Product Cards', description: 'Product card backgrounds' }
  ],
  'provider-spotlight': [
    { key: 'main', label: 'Main Background', description: 'Outer wrapper background' },
    { key: 'providers', label: 'Provider Cards', description: 'Provider card backgrounds' }
  ],
  'trend-report': [
    { key: 'main', label: 'Main Background', description: 'Outer wrapper background' },
    { key: 'trends', label: 'Trend Cards', description: 'Individual trend backgrounds' }
  ],
  'beauty-tips': [
    { key: 'main', label: 'Main Background', description: 'Outer wrapper background' },
    { key: 'tips', label: 'Tip Cards', description: 'Tip card backgrounds' }
  ],
  'transformation': [
    { key: 'main', label: 'Main Background', description: 'Outer wrapper background' },
    { key: 'transformations', label: 'Transformation Cards', description: 'Before/after card backgrounds' }
  ],
  'founder-story': [
    { key: 'main', label: 'Main Background', description: 'Outer wrapper background' },
    { key: 'story', label: 'Story Section', description: 'Story content background' },
    { key: 'achievements', label: 'Achievements', description: 'Achievements section background' }
  ],
  'table-of-contents': [
    { key: 'main', label: 'Main Background', description: 'Table of contents background' }
  ],
  'catalog-section': [
    { key: 'main', label: 'Main Background', description: 'Catalog section background' }
  ]
};

export default function BackgroundSettingsMulti({ 
  backgroundColor, 
  onChange, 
  areas,
  sectionType 
}: BackgroundSettingsMultiProps) {
  const [activeArea, setActiveArea] = useState('main');
  const [presetType, setPresetType] = useState<'solid' | 'gradient' | 'tailwind'>('solid');
  const [inputMode, setInputMode] = useState<'picker' | 'tailwind'>('picker');
  
  // Get areas based on section type or use provided areas
  const backgroundAreas = areas || (sectionType ? sectionBackgroundAreas[sectionType] : null) || [
    { key: 'main', label: 'Background', description: 'Section background color' }
  ];
  
  // Check if we have multiple areas
  const hasMultipleAreas = backgroundAreas.length > 1;
  
  // Parse current background value
  const isComplexBackground = typeof backgroundColor === 'object' && backgroundColor !== null;
  const backgrounds = isComplexBackground 
    ? backgroundColor as SectionBackgroundConfig
    : { main: backgroundColor as string || 'transparent' };
  
  // Get current color for active area
  const currentColor = backgrounds[activeArea] || 'transparent';
  
  // Check if current value is a Tailwind class
  const isTailwindClass = (value: string) => {
    return value && (value.startsWith('bg-') || value.includes(' bg-') || value.includes('from-') || value.includes('to-'));
  };
  
  // Auto-detect input mode based on current value
  const effectiveInputMode = isTailwindClass(currentColor) ? 'tailwind' : inputMode;
  
  // Handle color change for specific area
  const handleColorChange = (color: string, area: string = 'main') => {
    if (hasMultipleAreas) {
      const newBackgrounds = { ...backgrounds, [area]: color };
      onChange(newBackgrounds);
    } else {
      onChange(color);
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium text-gray-700 mb-3">Background Settings</h3>
      
      {/* Area selector tabs (only if multiple areas) */}
      {hasMultipleAreas && (
        <div className="bg-gray-50 rounded-lg p-2 mb-4">
          <nav className="flex flex-wrap gap-1">
            {backgroundAreas.map(area => {
              const areaColor = backgrounds[area.key] || 'transparent';
              const isActive = activeArea === area.key;
              return (
                <button
                  key={area.key}
                  type="button"
                  onClick={() => setActiveArea(area.key)}
                  className={`
                    px-3 py-2 text-xs font-medium rounded-md transition-all flex items-center gap-2
                    ${isActive
                      ? 'bg-glamlink-teal text-white shadow-sm'
                      : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                    }
                  `}
                  title={area.description}
                >
                  <span>{area.label}</span>
                  {/* Show current color indicator */}
                  <div 
                    className="w-3 h-3 rounded border border-gray-400"
                    style={{ 
                      backgroundColor: areaColor === 'transparent' ? 'transparent' : isTailwindClass(areaColor) ? '#e5e7eb' : areaColor,
                      backgroundImage: areaColor === 'transparent' 
                        ? 'linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)'
                        : undefined,
                      backgroundSize: areaColor === 'transparent' ? '4px 4px' : undefined
                    }}
                  />
                </button>
              );
            })}
          </nav>
        </div>
      )}
      
      {/* Active area description */}
      {hasMultipleAreas && (
        <div className="text-xs text-gray-600 mb-2">
          {backgroundAreas.find(a => a.key === activeArea)?.description}
        </div>
      )}
      
      {/* Input Mode Toggle */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-gray-600">Input Mode</span>
        <div className="flex gap-1 bg-gray-100 rounded-md p-1">
          <button
            type="button"
            onClick={() => setInputMode('picker')}
            className={`px-3 py-1 text-xs rounded transition-colors ${
              effectiveInputMode === 'picker' 
                ? 'bg-white text-gray-900 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Color Picker
          </button>
          <button
            type="button"
            onClick={() => setInputMode('tailwind')}
            className={`px-3 py-1 text-xs rounded transition-colors ${
              effectiveInputMode === 'tailwind' 
                ? 'bg-white text-gray-900 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Tailwind Classes
          </button>
        </div>
      </div>
      
      {/* Color Picker or Tailwind Input */}
      <div className="flex items-start gap-4">
        {effectiveInputMode === 'picker' ? (
          <div className="flex-shrink-0">
            <HexColorPicker 
              color={currentColor === 'transparent' ? '#ffffff' : isTailwindClass(currentColor) ? '#ffffff' : currentColor} 
              onChange={(color) => handleColorChange(color, activeArea)}
              style={{ width: '200px', height: '200px' }}
            />
          </div>
        ) : (
          <div className="flex-1">
            <label className="text-xs text-gray-600 block mb-2">Tailwind Classes</label>
            <textarea
              value={isTailwindClass(currentColor) ? currentColor : ''}
              onChange={(e) => handleColorChange(e.target.value || 'transparent', activeArea)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal font-mono"
              placeholder="e.g., bg-gradient-to-br from-glamlink-teal/5 to-glamlink-purple/5"
              rows={3}
            />
            <p className="text-xs text-gray-500 mt-1">
              Enter Tailwind utility classes for backgrounds, gradients, or any styling.
            </p>
          </div>
        )}
        
        {/* Color Info & Presets */}
        <div className="flex-1 space-y-3">
          {effectiveInputMode === 'picker' && (
            /* Current Color Display */
            <div className="space-y-2">
              <label className="text-xs text-gray-600">Current Color</label>
              <div className="flex items-center gap-2">
                <div 
                  className="w-12 h-12 rounded border-2 border-gray-300 shadow-sm"
                  style={{ 
                    backgroundColor: currentColor === 'transparent' ? 'transparent' : isTailwindClass(currentColor) ? '#ffffff' : currentColor,
                    backgroundImage: currentColor === 'transparent' 
                      ? 'linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)'
                      : undefined,
                    backgroundSize: currentColor === 'transparent' ? '10px 10px' : undefined,
                    backgroundPosition: currentColor === 'transparent' ? '0 0, 0 5px, 5px -5px, -5px 0px' : undefined
                  }}
                />
                <input
                  type="text"
                  value={currentColor === 'transparent' ? '' : isTailwindClass(currentColor) ? '' : currentColor}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (/^#[0-9A-Fa-f]{0,6}$/.test(value) || value === '') {
                      handleColorChange(value || 'transparent', activeArea);
                    }
                  }}
                  className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
                  placeholder="#ffffff or transparent"
                  maxLength={7}
                />
                <button
                  type="button"
                  onClick={() => handleColorChange('#ffffff', activeArea)}
                  className="px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
                >
                  Reset
                </button>
              </div>
            </div>
          )}
          
          {/* Preset Type Toggle */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs text-gray-600">Quick Presets</label>
              <div className="flex gap-1 bg-gray-100 rounded-md p-1">
                <button
                  type="button"
                  onClick={() => setPresetType('solid')}
                  className={`px-2 py-1 text-xs rounded transition-colors ${
                    presetType === 'solid' 
                      ? 'bg-white text-gray-900 shadow-sm' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Solid
                </button>
                <button
                  type="button"
                  onClick={() => setPresetType('gradient')}
                  className={`px-2 py-1 text-xs rounded transition-colors ${
                    presetType === 'gradient' 
                      ? 'bg-white text-gray-900 shadow-sm' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Gradient
                </button>
                {effectiveInputMode === 'tailwind' && (
                  <button
                    type="button"
                    onClick={() => setPresetType('tailwind')}
                    className={`px-2 py-1 text-xs rounded transition-colors ${
                      presetType === 'tailwind' 
                        ? 'bg-white text-gray-900 shadow-sm' 
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Tailwind
                  </button>
                )}
              </div>
            </div>
            
            {/* Preset Colors Grid */}
            <div className="grid grid-cols-6 gap-2">
              {(presetType === 'solid' ? presetColors : presetType === 'gradient' ? gradientPresets : tailwindPresets).map(({ name, value }) => {
                // For Tailwind presets, we need to display them differently since the classes won't show in small boxes
                const isTailwind = presetType === 'tailwind';
                const displayStyle = isTailwind 
                  ? { background: 'linear-gradient(135deg, #e5e7eb, #d1d5db)' } // Gray gradient placeholder for Tailwind
                  : { 
                      background: value.startsWith('linear-gradient') ? value : undefined,
                      backgroundColor: !value.startsWith('linear-gradient') ? value : undefined 
                    };
                
                return (
                  <button
                    key={`${activeArea}-${value}`}
                    type="button"
                    onClick={() => handleColorChange(value, activeArea)}
                    className={`relative group w-10 h-10 rounded-lg border-2 transition-all hover:scale-110 ${
                      currentColor === value 
                        ? 'border-glamlink-teal shadow-md' 
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                    style={displayStyle}
                    title={name}
                  >
                    {/* Show TW text for Tailwind presets */}
                    {isTailwind && (
                      <span className="text-[8px] font-bold text-gray-600">TW</span>
                    )}
                    {currentColor === value && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <svg className="w-5 h-5 text-white drop-shadow-md" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                    {/* Tooltip */}
                    <span className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                      {name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          
          {/* Transparency Option */}
          {effectiveInputMode === 'picker' && (
            <div className="space-y-2">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={currentColor === 'transparent'}
                  onChange={(e) => {
                    if (e.target.checked) {
                      handleColorChange('transparent', activeArea);
                    } else {
                      handleColorChange('#ffffff', activeArea);
                    }
                  }}
                  className="h-4 w-4 text-glamlink-teal focus:ring-glamlink-teal border-gray-300 rounded"
                />
                <span className="text-sm text-gray-700">Transparent Background</span>
              </label>
            </div>
          )}
          
          {/* Show current settings for all areas if multiple */}
          {hasMultipleAreas && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-xs font-medium text-gray-700 mb-2">All Background Settings:</p>
              <div className="space-y-1">
                {backgroundAreas.map(area => (
                  <div key={area.key} className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">{area.label}:</span>
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-4 h-4 rounded border border-gray-300"
                        style={{ 
                          backgroundColor: backgrounds[area.key] || 'transparent',
                          backgroundImage: !backgrounds[area.key] || backgrounds[area.key] === 'transparent'
                            ? 'linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)'
                            : undefined,
                          backgroundSize: !backgrounds[area.key] || backgrounds[area.key] === 'transparent' ? '4px 4px' : undefined
                        }}
                      />
                      <span className="font-mono text-gray-500">
                        {backgrounds[area.key] || 'transparent'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Helper Text */}
      <p className="text-xs text-gray-500 mt-2">
        {hasMultipleAreas 
          ? 'Configure background colors for different areas of this section. Each area can have its own color or be transparent.'
          : 'Choose a background color for this section. This will be applied to the entire section container in both the editor preview and the published magazine.'
        }
      </p>
    </div>
  );
}