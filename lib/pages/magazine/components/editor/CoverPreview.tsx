'use client';

import { useState } from 'react';
import Image from 'next/image';
import { MagazineIssueCard } from '../../types';

interface CoverPreviewProps {
  issue: MagazineIssueCard;
  editable?: boolean;
  onPositionUpdate?: (updates: any) => void;
}

type Breakpoint = 'default' | 'sm' | 'md' | 'lg' | '2xl' | 'all';

const breakpointSizes = {
  default: { width: 375, label: 'Mobile (375px)' },
  sm: { width: 640, label: 'Small (640px)' },
  md: { width: 768, label: 'Medium (768px)' },
  lg: { width: 1024, label: 'Large (1024px)' },
  '2xl': { width: 1536, label: '2XL (1536px)' },
};

export default function CoverPreview({ issue, editable = false, onPositionUpdate }: CoverPreviewProps) {
  const [selectedBreakpoint, setSelectedBreakpoint] = useState<Breakpoint>('default');
  const [showGuides, setShowGuides] = useState(false);

  const getResponsiveValue = (config: any, breakpoint: string, fallback: any = {}) => {
    if (!config) return fallback;
    if (typeof config === 'string') return config;
    if (typeof config === 'object' && config[breakpoint]) {
      return config[breakpoint];
    }
    return config.default || fallback;
  };

  const renderSingleCover = (breakpoint: string, containerWidth?: number) => {
    const height = getResponsiveValue(
      (issue as any).featuredPersonIssueHeight,
      breakpoint,
      '250px'
    );
    
    const featuredPersonPos = getResponsiveValue(
      (issue as any).textPlacement?.featuredPersonPosition,
      breakpoint,
      { top: '60%', left: '5%', width: '150px' }
    );
    
    const featuredTitlePos = getResponsiveValue(
      (issue as any).textPlacement?.featuredTitlePosition,
      breakpoint,
      { top: '72%', left: '48%' }
    );
    
    const titlePos = getResponsiveValue(
      (issue as any).textPlacement?.titlePosition,
      breakpoint,
      { top: '80%', left: '50%' }
    );

    const scale = containerWidth ? containerWidth / (breakpointSizes[breakpoint as keyof typeof breakpointSizes]?.width || 375) : 1;

    return (
      <div 
        className="relative"
        style={{ 
          width: containerWidth || '100%',
          transform: containerWidth ? `scale(${Math.min(scale, 1)})` : undefined,
          transformOrigin: 'top left',
        }}
      >
        {/* Magazine Frame */}
        <div 
          className="rounded-sm overflow-hidden"
          style={{ 
            background: 'linear-gradient(135deg, #c4b5a0 0%, #d4c4b0 30%, #e0d0bc 50%, #d8c8b4 70%, #c8b8a4 100%)'
          }}
        >
          {/* Top Frame - Magazine Title */}
          <div className="px-6 py-4 flex justify-center">
            <div className="relative" style={{ maxWidth: '225px', width: '100%' }}>
              <div className="flex justify-between items-start">
                <span 
                  style={{ 
                    fontFamily: 'Georgia, serif',
                    fontWeight: '400',
                    fontSize: '20px',
                    fontStyle: 'italic',
                    letterSpacing: '0px',
                    color: '#ffffff',
                    textShadow: '1px 1px 2px rgba(0, 0, 0, 0.2)'
                  }}
                >
                  The
                </span>
              </div>
              <h2 
                style={{ 
                  fontFamily: 'var(--font-playfair)',
                  display: 'block',
                  width: '100%',
                  fontWeight: 700,
                  fontSize: '40px',
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  textAlign: 'center',
                  marginTop: '-8px',
                  marginBottom: '-8px',
                  lineHeight: '1',
                  whiteSpace: 'nowrap',
                  color: '#ffffff',
                  textShadow: '2px 2px 4px rgba(0, 0, 0, 0.3)'
                }}
              >
                GLAMLINK
              </h2>
              <div className="flex justify-between items-end">
                <span></span>
                <span 
                  style={{ 
                    fontFamily: 'Georgia, serif',
                    fontWeight: '400',
                    fontSize: '20px',
                    fontStyle: 'italic',
                    letterSpacing: '0px',
                    color: '#ffffff',
                    textShadow: '1px 1px 2px rgba(0, 0, 0, 0.2)'
                  }}
                >
                  edit
                </span>
              </div>
            </div>
          </div>

          {/* Cover Image Container */}
          <div className="px-6 pb-4">
            <div 
              className="relative overflow-hidden rounded-sm"
              style={{ height: typeof height === 'string' ? height : '250px' }}
            >
              <Image
                src={issue.coverImage}
                alt={issue.coverImageAlt}
                fill
                className="object-cover object-bottom"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />
              
              {/* Visual Guides */}
              {showGuides && (
                <div className="absolute inset-0 pointer-events-none">
                  {/* Grid lines */}
                  <div className="absolute inset-0 border border-blue-400 opacity-30"></div>
                  <div className="absolute top-1/3 left-0 right-0 border-t border-blue-400 opacity-30"></div>
                  <div className="absolute top-2/3 left-0 right-0 border-t border-blue-400 opacity-30"></div>
                  <div className="absolute top-0 bottom-0 left-1/3 border-l border-blue-400 opacity-30"></div>
                  <div className="absolute top-0 bottom-0 left-2/3 border-l border-blue-400 opacity-30"></div>
                </div>
              )}
              
              {/* Text Overlays */}
              <div className="absolute inset-0 text-white">
                {/* Featured Person */}
                {issue.featuredPerson && (
                  <div 
                    className="absolute"
                    style={{
                      ...featuredPersonPos,
                      border: showGuides ? '1px dashed rgba(255, 255, 0, 0.5)' : undefined,
                    }}
                  >
                    <h3 
                      style={{ 
                        fontFamily: "var(--font-roboto)",
                        fontWeight: 600,
                        fontSize: 'clamp(1.5rem, 4vw, 2rem)',
                        letterSpacing: '0.5px',
                        lineHeight: '1.1',
                        textTransform: 'uppercase',
                        textShadow: '2px 2px 4px rgba(0, 0, 0, 0.5)',
                      }}
                    >
                      {issue.featuredPerson}
                    </h3>
                  </div>
                )}
                
                {/* Featured Title */}
                {issue.featuredTitle && (
                  <div
                    className="absolute"
                    style={{
                      ...featuredTitlePos,
                      border: showGuides ? '1px dashed rgba(0, 255, 255, 0.5)' : undefined,
                    }}
                  >
                    <p
                      style={{ 
                        fontFamily: "var(--font-roboto)",
                        fontWeight: 400,
                        fontSize: 'clamp(0.875rem, 2vw, 1.125rem)',
                        letterSpacing: '0.3px',
                        lineHeight: '1.1',
                        textShadow: '1px 1px 2px rgba(0, 0, 0, 0.5)',
                        opacity: 0.95,
                      }}
                    >
                      {issue.featuredTitle}
                    </p>
                  </div>
                )}
                
                {/* Main Title */}
                <div 
                  className="absolute transform -translate-x-1/2"
                  style={{
                    ...titlePos,
                    border: showGuides ? '1px dashed rgba(255, 0, 255, 0.5)' : undefined,
                  }}
                >
                  <h3 
                    className="text-center"
                    style={{ 
                      fontFamily: "var(--font-roboto)",
                      fontWeight: 700,
                      fontSize: 'clamp(1.25rem, 3.5vw, 1.75rem)',
                      letterSpacing: '1px',
                      textTransform: 'uppercase',
                      textShadow: '2px 2px 6px rgba(0, 0, 0, 0.7)',
                      lineHeight: '1.1',
                      color: '#ffffff',
                      width: '90%',
                    }}
                  >
                    {issue.title}
                  </h3>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Frame - Issue Details */}
          <div 
            className="px-6 py-3 border-t"
            style={{ 
              borderTopColor: 'rgba(255, 255, 255, 0.2)',
              backgroundColor: 'rgba(255, 255, 255, 0.05)'
            }}
          >
            <div className="flex justify-between items-center text-sm">
              <span 
                style={{ 
                  fontFamily: "var(--font-roboto)",
                  fontWeight: '700',
                  letterSpacing: '0.3px',
                  color: '#ffffff'
                }}
              >
                {issue.subtitle}
              </span>
              <span 
                style={{ 
                  fontFamily: "var(--font-roboto)",
                  fontWeight: '700',
                  letterSpacing: '0.5px',
                  color: '#ffffff',
                  textShadow: '1px 1px 2px rgba(0, 0, 0, 0.15)'
                }}
              >
                Issue #{issue.issueNumber}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6">
      {/* Controls */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Cover Preview</h3>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={showGuides}
              onChange={(e) => setShowGuides(e.target.checked)}
              className="mr-2 h-4 w-4 text-glamlink-teal focus:ring-glamlink-teal border-gray-300 rounded"
            />
            <span className="text-sm text-gray-600">Show positioning guides</span>
          </label>
        </div>
        
        {/* Breakpoint Selector */}
        <div className="flex flex-wrap gap-2">
          {(['default', 'sm', 'md', 'lg', '2xl', 'all'] as Breakpoint[]).map((bp) => (
            <button
              key={bp}
              onClick={() => setSelectedBreakpoint(bp)}
              className={`px-3 py-1 text-sm rounded-md transition-colors ${
                selectedBreakpoint === bp
                  ? 'bg-glamlink-teal text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {bp === 'all' ? 'All at Once' : breakpointSizes[bp as keyof typeof breakpointSizes]?.label}
            </button>
          ))}
        </div>
      </div>

      {/* Preview Area */}
      <div className="bg-gray-100 rounded-lg p-6 overflow-auto">
        {selectedBreakpoint === 'all' ? (
          <div className="space-y-8">
            {(['default', 'sm', 'md', 'lg', '2xl'] as const).map((bp) => (
              <div key={bp} className="bg-white rounded-lg p-4">
                <h4 className="text-sm font-medium text-gray-600 mb-3">
                  {breakpointSizes[bp].label}
                </h4>
                <div className="flex justify-center">
                  {renderSingleCover(bp, Math.min(breakpointSizes[bp].width, 400))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg p-8">
            <div className="flex justify-center">
              {renderSingleCover(selectedBreakpoint)}
            </div>
          </div>
        )}
      </div>

      {/* Info Panel */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h4 className="text-sm font-semibold text-blue-900 mb-2">Preview Information</h4>
        <ul className="text-xs text-blue-800 space-y-1">
          <li>• Switch between breakpoints to see how the cover adapts</li>
          <li>• Enable guides to see text positioning boundaries</li>
          <li>• "All at Once" shows all breakpoints simultaneously</li>
          <li>• Text positions and sizes adjust automatically per breakpoint</li>
        </ul>
      </div>
    </div>
  );
}