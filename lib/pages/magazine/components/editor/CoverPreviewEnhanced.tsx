'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { MagazineIssueCard } from '../../types';
import DraggableTextOverlay from './DraggableTextOverlay';

interface CoverPreviewEnhancedProps {
  issue: MagazineIssueCard;
  editable?: boolean;
  onPositionUpdate?: (updates: any) => void;
  containerMode?: 'split' | 'full';
  controlledBreakpoint?: string;
  onBreakpointChange?: (breakpoint: string) => void;
}

type Breakpoint = 'default' | 'sm' | 'md' | 'lg' | '2xl' | 'all';

// Configurable card dimensions matching the magazine listing page
const CARD_DIMENSIONS = {
  '2xl': { width: 400, height: 427, label: '2XL (400×427px)' },
  'lg': { width: 484, height: 517, label: 'Large (484×517px)' },
  'md': { width: 736, height: 587, label: 'Medium (736×587px)' },
  'sm': { width: 608, height: 517, label: 'Small (608×517px)' },
  'default': { width: 375, height: 497, label: 'Mobile (375×497px - full width)' }
};

// Default heights for the cover image area (excluding frame)
// These are only used as fallbacks when issue.featuredPersonIssueHeight is not provided
const DEFAULT_COVER_HEIGHTS = {
  '2xl': '300px',
  'lg': '340px',
  'md': '410px',
  'sm': '340px',
  'default': '320px'
};

// Default viewport widths for each breakpoint
const BREAKPOINT_WIDTHS = {
  'default': 375,  // Mobile
  'sm': 640,       // Small tablet
  'md': 768,       // Tablet
  'lg': 1024,      // Desktop
  '2xl': 1536,     // Large desktop
  'all': 1024      // Default for all view
};

export default function CoverPreviewEnhanced({ 
  issue, 
  editable = false, 
  onPositionUpdate,
  containerMode = 'full',
  controlledBreakpoint,
  onBreakpointChange
}: CoverPreviewEnhancedProps) {
  const [internalBreakpoint, setInternalBreakpoint] = useState<Breakpoint>('lg');
  
  // Use controlled breakpoint if provided, otherwise use internal state
  const selectedBreakpoint = (controlledBreakpoint as Breakpoint) ?? internalBreakpoint;
  const setSelectedBreakpoint = onBreakpointChange ? 
    (bp: Breakpoint) => onBreakpointChange(bp) : 
    setInternalBreakpoint;
  const [showGuides, setShowGuides] = useState(false);
  const [dragMode, setDragMode] = useState(false);
  const [scale, setScale] = useState(1);
  const [simulatedViewportWidth, setSimulatedViewportWidth] = useState(BREAKPOINT_WIDTHS['lg']);
  const containerRef = useRef<HTMLDivElement>(null);

  const getResponsiveValue = (config: any, breakpoint: string, fallback: any = {}) => {
    if (!config) return fallback;
    if (typeof config === 'string') return config;
    if (typeof config === 'object' && config[breakpoint]) {
      return config[breakpoint];
    }
    return config.default || fallback;
  };

  // Calculate responsive font size based on simulated viewport width
  const calculateResponsiveFontSize = (clampValue: string): string => {
    // Parse clamp(min, preferred, max) format
    const match = clampValue.match(/clamp\(([^,]+),\s*([^,]+),\s*([^)]+)\)/);
    if (!match) return clampValue;

    const [, minStr, preferredStr, maxStr] = match;
    
    // Convert rem to pixels (assuming 16px base)
    const remToPx = (rem: string) => parseFloat(rem) * 16;
    
    const minSize = remToPx(minStr);
    const maxSize = remToPx(maxStr);
    
    // Extract vw value from preferred (e.g., "4vw" -> 4)
    const vwMatch = preferredStr.match(/(\d+(?:\.\d+)?)vw/);
    if (!vwMatch) return `${minSize}px`;
    
    const vwPercent = parseFloat(vwMatch[1]);
    const calculatedSize = (simulatedViewportWidth * vwPercent) / 100;
    
    // Apply min/max constraints
    const finalSize = Math.min(Math.max(minSize, calculatedSize), maxSize);
    return `${finalSize}px`;
  };

  // Update simulated viewport width when breakpoint changes
  useEffect(() => {
    if (selectedBreakpoint !== 'all') {
      setSimulatedViewportWidth(BREAKPOINT_WIDTHS[selectedBreakpoint as keyof typeof BREAKPOINT_WIDTHS]);
    }
  }, [selectedBreakpoint]);
  
  // Sync with controlled breakpoint when it changes
  useEffect(() => {
    if (controlledBreakpoint && controlledBreakpoint !== selectedBreakpoint) {
      setInternalBreakpoint(controlledBreakpoint as Breakpoint);
    }
  }, [controlledBreakpoint]);

  // Calculate scale to fit container
  useEffect(() => {
    if (!containerRef.current || selectedBreakpoint === 'all') return;
    
    const container = containerRef.current;
    const containerWidth = container.clientWidth;
    const containerHeight = container.clientHeight;
    
    const cardDimensions = CARD_DIMENSIONS[selectedBreakpoint as keyof typeof CARD_DIMENSIONS];
    if (!cardDimensions) return;
    
    const scaleX = containerWidth / cardDimensions.width;
    const scaleY = containerHeight / (cardDimensions.height + 100); // Extra space for controls
    const newScale = Math.min(scaleX, scaleY, 1); // Never scale up beyond 100%
    
    setScale(newScale);
  }, [selectedBreakpoint, containerMode]);

  const handlePositionUpdate = (element: string, breakpoint: string, position: { top: string; left: string; width?: string; textAlign?: string }) => {
    if (!onPositionUpdate) return;
    
    const currentConfig = {
      textPlacement: {
        ...(issue as any).textPlacement,
        [`${element}Position`]: {
          ...(issue as any).textPlacement?.[`${element}Position`],
          [breakpoint]: {
            // Preserve existing properties and apply new position
            ...(issue as any).textPlacement?.[`${element}Position`]?.[breakpoint],
            ...position
          }
        }
      }
    };
    
    onPositionUpdate(currentConfig);
  };

  const renderSingleCover = (breakpoint: string, forceScale?: number) => {
    const dimensions = CARD_DIMENSIONS[breakpoint as keyof typeof CARD_DIMENSIONS];
    if (!dimensions) return null;
    
    // Check if using background image mode (prefer coverDisplayMode over useCoverBackground)
    const displayMode = (issue as any).coverDisplayMode || ((issue as any).useCoverBackground ? 'background' : 'html');
    const isBackgroundMode = displayMode === 'background' && (issue as any).coverBackgroundImage;
    
    const height = getResponsiveValue(
      (issue as any).featuredPersonIssueHeight,
      breakpoint,
      '320px'
    );
    
    const featuredPersonPos = getResponsiveValue(
      (issue as any).textPlacement?.featuredPersonPosition,
      breakpoint,
      { top: '60%', left: '5%' }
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

    const appliedScale = forceScale || scale;

    // If in background mode, render only the image without frame
    if (isBackgroundMode) {
      return (
        <div 
          className="inline-block"
          style={{ 
            transform: `scale(${appliedScale})`,
            transformOrigin: 'top center',
          }}
        >
          <div
            className="relative bg-white shadow-xl rounded-sm overflow-hidden"
            style={{
              width: `${dimensions.width}px`,
              height: `${dimensions.height}px`,
            }}
          >
            <Image
              src={(issue as any).coverBackgroundImage}
              alt={issue.coverImageAlt}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              unoptimized
            />
          </div>
          
          {/* Dimension indicator */}
          <div className="text-center mt-2 text-xs text-gray-500">
            Actual size: {dimensions.width}×{dimensions.height}px (Background Mode)
          </div>
        </div>
      );
    }

    // Otherwise render the HTML cover with frame
    return (
      <div 
        className="inline-block"
        style={{ 
          transform: `scale(${appliedScale})`,
          transformOrigin: 'top center',
        }}
      >
        {/* Card Container with exact dimensions */}
        <div
          className="relative bg-white shadow-xl"
          style={{
            width: `${dimensions.width}px`,
            minHeight: `${dimensions.height}px`,
          }}
        >
          {/* Magazine Frame */}
          <div 
            className="flex flex-col min-h-full rounded-sm"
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
            <div className="flex-1 px-6 pb-4">
              <div 
                className="relative h-full overflow-hidden rounded-sm"
                style={{ minHeight: height }}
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
                    <div className="absolute inset-0 border border-blue-400 opacity-30"></div>
                    <div className="absolute top-1/3 left-0 right-0 border-t border-blue-400 opacity-30"></div>
                    <div className="absolute top-2/3 left-0 right-0 border-t border-blue-400 opacity-30"></div>
                    <div className="absolute top-0 bottom-0 left-1/3 border-l border-blue-400 opacity-30"></div>
                    <div className="absolute top-0 bottom-0 left-2/3 border-l border-blue-400 opacity-30"></div>
                  </div>
                )}
                
                {/* Text Overlays */}
                <div className="absolute inset-0 text-white">
                  {dragMode && editable ? (
                    <>
                      {/* Draggable overlays */}
                      <DraggableTextOverlay
                        id="featuredPerson"
                        text={issue.featuredPerson || ''}
                        initialPosition={featuredPersonPos}
                        onPositionChange={(pos) => handlePositionUpdate('featuredPerson', breakpoint, pos)}
                        style={{
                          fontFamily: "var(--font-roboto)",
                          fontWeight: 600,
                          fontSize: calculateResponsiveFontSize('clamp(1.5rem, 4vw, 2rem)'),
                          letterSpacing: '0.5px',
                          lineHeight: '1.1',
                          textTransform: 'uppercase',
                          textShadow: '2px 2px 4px rgba(0, 0, 0, 0.5)',
                        }}
                      />
                      
                      <DraggableTextOverlay
                        id="featuredTitle"
                        text={issue.featuredTitle || ''}
                        initialPosition={featuredTitlePos}
                        onPositionChange={(pos) => handlePositionUpdate('featuredTitle', breakpoint, pos)}
                        style={{
                          fontFamily: "var(--font-roboto)",
                          fontWeight: 400,
                          fontSize: calculateResponsiveFontSize('clamp(0.875rem, 2vw, 1.125rem)'),
                          letterSpacing: '0.3px',
                          lineHeight: '1.1',
                          textShadow: '1px 1px 2px rgba(0, 0, 0, 0.5)',
                          opacity: 0.95,
                        }}
                      />
                      
                      <DraggableTextOverlay
                        id="title"
                        text={issue.title}
                        initialPosition={titlePos}
                        onPositionChange={(pos) => handlePositionUpdate('title', breakpoint, pos)}
                        style={{
                          fontFamily: "var(--font-roboto)",
                          fontWeight: 700,
                          fontSize: calculateResponsiveFontSize('clamp(1.25rem, 3.5vw, 1.75rem)'),
                          letterSpacing: '1px',
                          textTransform: 'uppercase',
                          textShadow: '2px 2px 6px rgba(0, 0, 0, 0.7)',
                          lineHeight: '1.1',
                          color: '#ffffff',
                        }}
                      />
                    </>
                  ) : (
                    <>
                      {/* Static text overlays */}
                      {issue.featuredPerson && (
                        <div 
                          className="absolute"
                          style={{
                            top: featuredPersonPos.top,
                            left: featuredPersonPos.left,
                            bottom: featuredPersonPos.bottom,
                            right: featuredPersonPos.right,
                            ...(featuredPersonPos.width && { width: featuredPersonPos.width }),
                            border: showGuides ? '1px dashed rgba(255, 255, 0, 0.5)' : undefined,
                          }}
                        >
                          <h3 
                            style={{ 
                              fontFamily: "var(--font-roboto)",
                              fontWeight: 600,
                              fontSize: calculateResponsiveFontSize('clamp(1.5rem, 4vw, 2rem)'),
                              letterSpacing: '0.5px',
                              lineHeight: '1.1',
                              textTransform: 'uppercase',
                              textShadow: '2px 2px 4px rgba(0, 0, 0, 0.5)',
                              textAlign: featuredPersonPos.textAlign as any || 'left',
                            }}
                          >
                            {issue.featuredPerson}
                          </h3>
                        </div>
                      )}
                      
                      {issue.featuredTitle && (
                        <div
                          className="absolute"
                          style={{
                            top: featuredTitlePos.top,
                            left: featuredTitlePos.left,
                            bottom: featuredTitlePos.bottom,
                            right: featuredTitlePos.right,
                            ...(featuredTitlePos.width && { width: featuredTitlePos.width }),
                            border: showGuides ? '1px dashed rgba(0, 255, 255, 0.5)' : undefined,
                          }}
                        >
                          <p
                            style={{ 
                              fontFamily: "var(--font-roboto)",
                              fontWeight: 400,
                              fontSize: calculateResponsiveFontSize('clamp(0.875rem, 2vw, 1.125rem)'),
                              letterSpacing: '0.3px',
                              lineHeight: '1.1',
                              textShadow: '1px 1px 2px rgba(0, 0, 0, 0.5)',
                              opacity: 0.95,
                              textAlign: featuredTitlePos.textAlign as any || 'left',
                            }}
                          >
                            {issue.featuredTitle}
                          </p>
                        </div>
                      )}
                      
                      <div 
                        className="absolute"
                        style={{
                          top: titlePos.top,
                          left: titlePos.left,
                          bottom: titlePos.bottom,
                          right: titlePos.right,
                          ...(titlePos.width && { width: titlePos.width }),
                          border: showGuides ? '1px dashed rgba(255, 0, 255, 0.5)' : undefined,
                        }}
                      >
                        <h3 
                          style={{ 
                            fontFamily: "var(--font-roboto)",
                            fontWeight: 700,
                            fontSize: calculateResponsiveFontSize('clamp(1.25rem, 3.5vw, 1.75rem)'),
                            letterSpacing: '1px',
                            textTransform: 'uppercase',
                            textShadow: '2px 2px 6px rgba(0, 0, 0, 0.7)',
                            lineHeight: '1.1',
                            color: '#ffffff',
                            textAlign: titlePos.textAlign as any || 'center',
                          }}
                        >
                          {issue.title}
                        </h3>
                      </div>
                    </>
                  )}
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
        
        {/* Dimension indicator */}
        <div className="text-center mt-2 text-xs text-gray-500">
          Actual size: {dimensions.width}×{dimensions.height}px
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* Controls */}
      <div className="bg-white p-4 border-b">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Cover Preview {(issue as any).useCoverBackground && '(Background Mode)'}</h3>
          <div className="flex items-center space-x-4">
            {editable && !(issue as any).useCoverBackground && (
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={dragMode}
                  onChange={(e) => setDragMode(e.target.checked)}
                  className="mr-2 h-4 w-4 text-glamlink-teal focus:ring-glamlink-teal border-gray-300 rounded"
                />
                <span className="text-sm text-gray-600">Drag to reposition text</span>
              </label>
            )}
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={showGuides}
                onChange={(e) => setShowGuides(e.target.checked)}
                className="mr-2 h-4 w-4 text-glamlink-teal focus:ring-glamlink-teal border-gray-300 rounded"
              />
              <span className="text-sm text-gray-600">Show guides</span>
            </label>
          </div>
        </div>
        
        {/* Viewport Width Slider */}
        {selectedBreakpoint !== 'all' && (
          <div className="mb-4 p-3 bg-blue-50 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-blue-900">
                Simulated Viewport Width
              </label>
              <span className="text-sm font-mono text-blue-700">
                {simulatedViewportWidth}px
              </span>
            </div>
            <input
              type="range"
              min="320"
              max="1920"
              value={simulatedViewportWidth}
              onChange={(e) => setSimulatedViewportWidth(parseInt(e.target.value))}
              className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer slider"
              style={{
                background: `linear-gradient(to right, #059669 0%, #059669 ${((simulatedViewportWidth - 320) / (1920 - 320)) * 100}%, #e0e7ff ${((simulatedViewportWidth - 320) / (1920 - 320)) * 100}%, #e0e7ff 100%)`
              }}
            />
            <div className="flex justify-between mt-1">
              <span className="text-xs text-gray-500">320px</span>
              <span className="text-xs text-gray-500">Mobile</span>
              <span className="text-xs text-gray-500">Tablet</span>
              <span className="text-xs text-gray-500">Desktop</span>
              <span className="text-xs text-gray-500">1920px</span>
            </div>
            <p className="text-xs text-blue-700 mt-2">
              Adjust to see how fonts scale at different screen sizes. Currently simulating a {simulatedViewportWidth}px wide viewport.
            </p>
          </div>
        )}
        
        {/* Breakpoint Selector */}
        <div className="flex flex-wrap gap-2">
          {(['2xl', 'lg', 'md', 'sm', 'default', 'all'] as Breakpoint[]).map((bp) => (
            <button
              key={bp}
              onClick={() => setSelectedBreakpoint(bp)}
              className={`px-3 py-1 text-sm rounded-md transition-colors ${
                selectedBreakpoint === bp
                  ? 'bg-glamlink-teal text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {bp === 'all' ? 'All Sizes' : CARD_DIMENSIONS[bp as keyof typeof CARD_DIMENSIONS]?.label}
            </button>
          ))}
        </div>
        
        {/* Scale indicator */}
        {selectedBreakpoint !== 'all' && scale < 1 && (
          <div className="mt-2 text-xs text-gray-500">
            Preview scaled to {Math.round(scale * 100)}% to fit container
          </div>
        )}
      </div>

      {/* Preview Area */}
      <div ref={containerRef} className="flex-1 bg-gray-100 overflow">
        {selectedBreakpoint === 'all' ? (
          <div className="p-6 space-y-8">
            {(['2xl', 'lg', 'md', 'sm', 'default'] as const).map((bp) => (
              <div key={bp} className="bg-white rounded-lg p-4">
                <h4 className="text-sm font-medium text-gray-600 mb-3">
                  {CARD_DIMENSIONS[bp].label}
                </h4>
                <div className="flex justify-center">
                  {renderSingleCover(bp, 0.5)} {/* Force 50% scale for "all" view */}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="h-full flex items-center justify-center p-8">
            {renderSingleCover(selectedBreakpoint)}
          </div>
        )}
      </div>

      {/* Info Panel */}
      {editable && dragMode && !(issue as any).useCoverBackground && (
        <div className="bg-blue-50 p-4 border-t">
          <h4 className="text-sm font-semibold text-blue-900 mb-2">Drag Mode Active</h4>
          <ul className="text-xs text-blue-800 space-y-1">
            <li>• Click and drag any text element to reposition it</li>
            <li>• Position changes are saved automatically</li>
            <li>• Each breakpoint has independent positioning</li>
            <li>• Toggle guides to see alignment helpers</li>
          </ul>
        </div>
      )}
      
      {/* Background Mode Info */}
      {(issue as any).useCoverBackground && (
        <div className="bg-amber-50 p-4 border-t">
          <h4 className="text-sm font-semibold text-amber-900 mb-2">Background Image Mode</h4>
          <p className="text-xs text-amber-800">
            Text positioning controls are disabled. The cover displays your uploaded background image with embedded text.
          </p>
        </div>
      )}
    </div>
  );
}