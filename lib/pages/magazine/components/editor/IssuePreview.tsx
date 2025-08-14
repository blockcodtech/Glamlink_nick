'use client';

import { useState, useRef, useEffect } from 'react';
import { MagazineIssue } from '../../types';
import CoverPreviewEnhanced from './CoverPreviewEnhanced';
import MagazineIssueCard from '../MagazineIssueCard';
import MagazineIssueSection from '../magazine/MagazineIssueSection';

// Helper function to normalize image fields from objects to strings (but preserves the object if objectFit is present)
const normalizeImageFields = (content: any): any => {
  if (!content) return content;
  
  // Handle primitive values
  if (typeof content !== 'object') return content;
  
  // Handle arrays
  if (Array.isArray(content)) {
    return content.map(item => normalizeImageFields(item));
  }
  
  // Handle objects
  const normalized = { ...content };
  Object.keys(normalized).forEach(key => {
    const value = normalized[key];
    
    // If it's an image object with url property (but not a link-action field)
    if (value && typeof value === 'object' && 'url' in value && !Array.isArray(value) && typeof value.url === 'string') {
      // Check if this is a link-action field (has 'action' property)
      if ('action' in value) {
        // This is a link-action field, preserve the full object
        normalized[key] = value;
      } else if ('objectFit' in value) {
        // Keep the full object to preserve objectFit
        normalized[key] = value;
      } else {
        // Extract just the URL for backward compatibility (for simple image URLs)
        normalized[key] = value.url || '';
      }
    } else if (Array.isArray(value)) {
      // Recursively handle arrays
      normalized[key] = value.map(item => normalizeImageFields(item));
    } else if (value && typeof value === 'object' && value !== null) {
      // Recursively handle nested objects
      normalized[key] = normalizeImageFields(value);
    }
  });
  
  return normalized;
};

interface IssuePreviewProps {
  issue: MagazineIssue;
  showCoverPreview?: boolean;
  containerMode?: 'split' | 'full';
  onPositionUpdate?: (updates: any) => void;
  controlledPreviewMode?: PreviewMode;
  onPreviewModeChange?: (mode: PreviewMode) => void;
  controlledCoverBreakpoint?: string;
  onCoverBreakpointChange?: (breakpoint: string) => void;
  selectedSectionId?: string | null;
  onSelectedSectionChange?: (sectionId: string | null) => void;
}

type PreviewMode = 'cover' | 'pages' | 'sections';
type ViewportSizeKey = 'mobile' | 'sm' | 'md' | 'lg' | '2xl';
type ViewportSize = ViewportSizeKey | 'all';

// Viewport breakpoint configurations
const VIEWPORT_SIZES: Record<ViewportSizeKey, { width: number; label: string }> = {
  mobile: { width: 375, label: 'Mobile (375px)' },
  sm: { width: 640, label: 'Small (640px)' },
  md: { width: 768, label: 'Medium (768px)' },
  lg: { width: 1024, label: 'Large (1024px)' },
  '2xl': { width: 1536, label: '2XL (1536px)' }
};

export default function IssuePreview({ 
  issue, 
  showCoverPreview = true,
  containerMode = 'full',
  onPositionUpdate,
  controlledPreviewMode,
  onPreviewModeChange,
  controlledCoverBreakpoint,
  onCoverBreakpointChange,
  selectedSectionId,
  onSelectedSectionChange
}: IssuePreviewProps) {
  const [internalPreviewMode, setInternalPreviewMode] = useState<PreviewMode>('cover');
  const [currentPage, setCurrentPage] = useState(0);
  const [internalSelectedSectionId, setInternalSelectedSectionId] = useState<string | null>(null);
  const [selectedViewport, setSelectedViewport] = useState<ViewportSize>('lg');
  const [simulatedViewportWidth, setSimulatedViewportWidth] = useState(1024);
  const [scale, setScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Use controlled mode if provided, otherwise use internal state
  const previewMode = controlledPreviewMode ?? internalPreviewMode;
  const setPreviewMode = onPreviewModeChange ?? setInternalPreviewMode;
  
  // Use controlled selected section if provided, otherwise use internal state
  const currentSelectedSectionId = selectedSectionId ?? internalSelectedSectionId;
  const setSelectedSectionId = onSelectedSectionChange ?? setInternalSelectedSectionId;
  
  // Ensure sections is always an array
  const sections = issue?.sections || [];
  
  // Filter sections based on selection
  const displayedSections = currentSelectedSectionId && currentSelectedSectionId !== 'all' 
    ? sections.filter(s => s.id === currentSelectedSectionId)
    : sections;

  // Convert issue to card format for cover preview
  const issueCard = {
    id: issue.id,
    title: issue.title,
    subtitle: issue.subtitle,
    featuredPerson: issue.featuredPerson,
    featuredTitle: issue.featuredTitle,
    issueNumber: issue.issueNumber,
    issueDate: issue.issueDate,
    coverImage: issue.coverImage,
    coverImageAlt: issue.coverImageAlt,
    coverBackgroundImage: issue.coverBackgroundImage,
    useCoverBackground: issue.useCoverBackground,
    coverDisplayMode: issue.coverDisplayMode,
    description: issue.description,
    featured: issue.featured,
    featuredPersonIssueHeight: (issue as any).featuredPersonIssueHeight,
    textPlacement: (issue as any).textPlacement,
  };

  // Calculate scale to fit container
  useEffect(() => {
    if (!containerRef.current || selectedViewport === 'all') return;
    
    const container = containerRef.current;
    const containerWidth = container.clientWidth;
    const targetWidth = selectedViewport === 'lg' ? 1024 : simulatedViewportWidth; // max-w-4xl = 896px at 1024 viewport
    
    // Calculate scale to fit the magazine page in the container
    const newScale = Math.min(containerWidth / targetWidth, 1);
    setScale(newScale);
  }, [selectedViewport, simulatedViewportWidth, previewMode]);

  // Update viewport width when preset is selected
  useEffect(() => {
    if (selectedViewport !== 'all' && VIEWPORT_SIZES[selectedViewport as keyof typeof VIEWPORT_SIZES]) {
      setSimulatedViewportWidth(VIEWPORT_SIZES[selectedViewport as keyof typeof VIEWPORT_SIZES].width);
    }
  }, [selectedViewport]);

  const renderMagazinePageWrapper = (content: React.ReactNode) => {
    const actualMaxWidth = simulatedViewportWidth >= 896 ? '896px' : `${simulatedViewportWidth}px`;
    
    return (
      <div 
        className="magazine-page-wrapper relative bg-white shadow-2xl overflow-y-auto mx-auto"
        style={{
          maxWidth: actualMaxWidth,
          width: '100%',
          height: '750px',
          transform: selectedViewport !== 'all' ? `scale(${scale})` : undefined,
          transformOrigin: 'top center',
          background: 'linear-gradient(to bottom right, #fefefe 0%, #fcfcfc 40%, #f8f8f8 100%)',
          boxShadow: `
            0 1px 3px rgba(0,0,0,0.12),
            0 1px 2px rgba(0,0,0,0.24),
            0 10px 20px rgba(0,0,0,0.1),
            0 0 40px rgba(0,0,0,0.05) inset,
            -2px 0 2px rgba(0,0,0,0.05) inset
          `
        }}
      >
        {/* Subtle paper texture overlay */}
        <div 
          className="absolute inset-0 opacity-[0.02] pointer-events-none"
          style={{
            backgroundImage: `repeating-linear-gradient(
              45deg,
              transparent,
              transparent 10px,
              rgba(0,0,0,0.01) 10px,
              rgba(0,0,0,0.01) 20px
            )`,
            mixBlendMode: 'multiply'
          }} 
        />
        
        {/* Top edge highlight */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-60" />
        
        {/* Left edge shadow for depth */}
        <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-black/5 to-transparent pointer-events-none" />
        
        {/* Main content */}
        <div className="relative z-10">
          {content}
        </div>
      </div>
    );
  };

  const renderSectionPreview = (section: typeof issue.sections[0], index: number) => {
    // Normalize image fields before passing to section
    const normalizedSection = {
      ...section,
      content: normalizeImageFields(section.content)
    };
    
    return (
      <div key={section.id}>
        {/* Render section directly as it appears on magazine page */}
        <MagazineIssueSection section={normalizedSection} />
      </div>
    );
  };

  const renderPageView = () => {
    const sectionsPerPage = 2;
    const totalPages = Math.ceil(sections.length / sectionsPerPage);
    const startIndex = currentPage * sectionsPerPage;
    const endIndex = startIndex + sectionsPerPage;
    const pageSections = sections.slice(startIndex, endIndex);

    return (
      <div>
        {/* Page Navigation */}
        <div className="flex items-center justify-between mb-6 bg-white rounded-lg shadow-sm p-4">
          <button
            onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
            disabled={currentPage === 0}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ← Previous
          </button>
          
          <div className="text-sm text-gray-600">
            Page {currentPage + 1} of {totalPages}
          </div>
          
          <button
            onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
            disabled={currentPage === totalPages - 1}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next →
          </button>
        </div>
        
        {/* Page Content - render sections in magazine wrapper */}
        {renderMagazinePageWrapper(
          pageSections.length > 0 ? (
            <div>
              {pageSections.map((section, index) => {
                // Normalize image fields before passing to section
                const normalizedSection = {
                  ...section,
                  content: normalizeImageFields(section.content)
                };
                return (
                  <div key={section.id} className={index > 0 ? 'border-t' : ''}>
                    <MagazineIssueSection section={normalizedSection} />
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              No content on this page
            </div>
          )
        )}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* Preview Mode Tabs */}
      <div className="bg-white border-b px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex space-x-1">
            {(['cover', 'pages', 'sections'] as PreviewMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setPreviewMode(mode)}
                className={`px-3 py-1 text-sm font-medium capitalize rounded-md transition-colors ${
                  previewMode === mode
                    ? 'bg-glamlink-teal text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {mode === 'pages' ? 'Magazine Pages' : mode}
              </button>
            ))}
          </div>
          
          <div className="text-sm text-gray-500">
            {sections.length} sections • Issue #{issue.issueNumber}
          </div>
        </div>
      </div>
      
      {/* Preview Content */}
      <div className="flex-1 overflow-y-auto bg-gray-50">
        {previewMode === 'cover' && showCoverPreview && (
          <CoverPreviewEnhanced 
            issue={issueCard} 
            editable={!!onPositionUpdate}
            onPositionUpdate={onPositionUpdate}
            containerMode={containerMode}
            controlledBreakpoint={controlledCoverBreakpoint}
            onBreakpointChange={onCoverBreakpointChange}
          />
        )}
        
        {previewMode === 'pages' && (
          <div className="p-6">
            {/* Header with viewport controls */}
            <div className="mb-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-2">Magazine Pages</h2>
                  <p className="text-sm text-gray-600">
                    Navigate through your magazine pages as readers will see them
                  </p>
                </div>
              </div>
              
              {/* Viewport Controls */}
              <div className="bg-white rounded-lg p-4 border">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="text-sm font-medium text-gray-700">Preview at:</span>
                  {(Object.keys(VIEWPORT_SIZES) as ViewportSizeKey[]).map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedViewport(size)}
                      className={`px-3 py-1 text-sm rounded-md transition-colors ${
                        selectedViewport === size
                          ? 'bg-glamlink-teal text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {VIEWPORT_SIZES[size].label.split(' ')[0]}
                    </button>
                  ))}
                  <button
                    onClick={() => setSelectedViewport('all')}
                    className={`px-3 py-1 text-sm rounded-md transition-colors ${
                      selectedViewport === 'all'
                        ? 'bg-glamlink-teal text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    All Sizes
                  </button>
                </div>
                
                {/* Viewport Slider */}
                {selectedViewport !== 'all' && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-medium text-gray-700">
                        Viewport Width
                      </label>
                      <span className="text-sm font-mono text-gray-600">
                        {simulatedViewportWidth}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min="320"
                      max="1920"
                      value={simulatedViewportWidth}
                      onChange={(e) => {
                        setSimulatedViewportWidth(parseInt(e.target.value));
                        setSelectedViewport('lg'); // Switch to custom when manually adjusting
                      }}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                      style={{
                        background: `linear-gradient(to right, #059669 0%, #059669 ${((simulatedViewportWidth - 320) / (1920 - 320)) * 100}%, #e5e7eb ${((simulatedViewportWidth - 320) / (1920 - 320)) * 100}%, #e5e7eb 100%)`
                      }}
                    />
                    {scale < 1 && (
                      <p className="text-xs text-gray-500 mt-2">
                        Preview scaled to {Math.round(scale * 100)}% to fit container
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
            
            <div ref={containerRef}>
              {renderPageView()}
            </div>
          </div>
        )}
        
        {previewMode === 'sections' && (
          <div>
            {/* Section Controls Header */}
            <div className="bg-white border-b px-6 py-4">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-1">All Sections</h2>
                  <p className="text-sm text-gray-600">
                    View all sections as they appear in the magazine
                  </p>
                </div>
                
                {/* Section Viewer Dropdown */}
                <div className="flex items-center space-x-2">
                  <label className="text-sm font-medium text-gray-700">
                    Section Viewed:
                  </label>
                  <select
                    value={currentSelectedSectionId || 'all'}
                    onChange={(e) => setSelectedSectionId(e.target.value === 'all' ? null : e.target.value)}
                    className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
                  >
                    <option value="all">All</option>
                    {sections.map((section, index) => (
                      <option key={section.id} value={section.id}>
                        {section.title || `Section ${index + 1}`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              {/* Viewport Controls */}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="text-sm font-medium text-gray-700">Preview at:</span>
                  {(Object.keys(VIEWPORT_SIZES) as ViewportSizeKey[]).map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedViewport(size)}
                      className={`px-3 py-1 text-sm rounded-md transition-colors ${
                        selectedViewport === size
                          ? 'bg-glamlink-teal text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {VIEWPORT_SIZES[size].label.split(' ')[0]}
                    </button>
                  ))}
                  <button
                    onClick={() => setSelectedViewport('all')}
                    className={`px-3 py-1 text-sm rounded-md transition-colors ${
                      selectedViewport === 'all'
                        ? 'bg-glamlink-teal text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    All Sizes
                  </button>
                </div>
                
                {/* Viewport Slider */}
                {selectedViewport !== 'all' && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-medium text-gray-700">
                        Viewport Width
                      </label>
                      <span className="text-sm font-mono text-gray-600">
                        {simulatedViewportWidth}px (max-w-4xl = 896px)
                      </span>
                    </div>
                    <input
                      type="range"
                      min="320"
                      max="1920"
                      value={simulatedViewportWidth}
                      onChange={(e) => {
                        setSimulatedViewportWidth(parseInt(e.target.value));
                        setSelectedViewport('lg'); // Switch to custom when manually adjusting
                      }}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                      style={{
                        background: `linear-gradient(to right, #059669 0%, #059669 ${((simulatedViewportWidth - 320) / (1920 - 320)) * 100}%, #e5e7eb ${((simulatedViewportWidth - 320) / (1920 - 320)) * 100}%, #e5e7eb 100%)`
                      }}
                    />
                    {scale < 1 && (
                      <p className="text-xs text-gray-500 mt-2">
                        Preview scaled to {Math.round(scale * 100)}% to fit container
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
            
            {/* Sections Content with magazine wrapper */}
            <div ref={containerRef} className="p-6 bg-gray-50">
              {displayedSections.length > 0 ? (
                selectedViewport === 'all' ? (
                  // Show all viewport sizes
                  <div className="space-y-8">
                    {(Object.keys(VIEWPORT_SIZES) as ViewportSizeKey[]).map(size => (
                      <div key={size} className="bg-white rounded-lg p-4">
                        <h4 className="text-sm font-medium text-gray-600 mb-3">
                          {VIEWPORT_SIZES[size].label}
                        </h4>
                        <div style={{ transform: 'scale(0.5)', transformOrigin: 'top left' }}>
                          {renderMagazinePageWrapper(
                            <div>
                              {displayedSections.map((section, index) => {
                                const originalIndex = sections.findIndex(s => s.id === section.id);
                                return renderSectionPreview(section, originalIndex >= 0 ? originalIndex : index);
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  // Single viewport size
                  renderMagazinePageWrapper(
                    <div>
                      {displayedSections.map((section, index) => {
                        const originalIndex = sections.findIndex(s => s.id === section.id);
                        return renderSectionPreview(section, originalIndex >= 0 ? originalIndex : index);
                      })}
                    </div>
                  )
                )
              ) : (
                <div className="p-12 text-center text-gray-500">
                  {currentSelectedSectionId && currentSelectedSectionId !== 'all' 
                    ? 'Section not found'
                    : 'No sections added to this issue yet'
                  }
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      
      {/* Issue Metadata */}
      {(previewMode === 'pages' || previewMode === 'sections') && (
        <div className="bg-white border-t px-4 py-3">
          <div className="flex items-center justify-between text-sm">
            <div className="text-gray-600">
              <span className="font-medium">Issue Date:</span> {new Date(issue.issueDate).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric'
              })}
            </div>
            {issue.featured && (
              <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                Featured Issue
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}