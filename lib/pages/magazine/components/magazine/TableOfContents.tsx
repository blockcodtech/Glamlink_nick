'use client';

import { useEffect, useRef } from 'react';
import { X, FileText, User, ShoppingBag, Star, TrendingUp, Lightbulb, Sparkles, Grid3X3, Newspaper } from 'lucide-react';
import { TableOfContentsProps, TOCItem } from '../../types';

export default function TableOfContents({ 
  issue, 
  pages, 
  currentPage, 
  onNavigate, 
  isOpen, 
  onClose 
}: TableOfContentsProps) {
  const tocRef = useRef<HTMLDivElement>(null);

  // Get icon for section type
  const getIcon = (type: string) => {
    switch (type) {
      case 'featured-story':
        return <Newspaper className="w-5 h-5" />;
      case 'founder-story':
        return <User className="w-5 h-5" />;
      case 'product-showcase':
        return <ShoppingBag className="w-5 h-5" />;
      case 'provider-spotlight':
        return <Star className="w-5 h-5" />;
      case 'trend-report':
        return <TrendingUp className="w-5 h-5" />;
      case 'beauty-tips':
        return <Lightbulb className="w-5 h-5" />;
      case 'transformation':
        return <Sparkles className="w-5 h-5" />;
      case 'catalog-section':
        return <Grid3X3 className="w-5 h-5" />;
      default:
        return <FileText className="w-5 h-5" />;
    }
  };

  // Build TOC items from pages
  const tocItems: TOCItem[] = [];
  
  // Add cover page
  tocItems.push({
    id: 'cover',
    title: issue.title,
    subtitle: issue.subtitle,
    type: 'featured-story',
    pageNumber: 0,
    icon: '📖'
  });

  // Add editor's note if exists
  if (issue.editorNote) {
    tocItems.push({
      id: 'editor-note',
      title: "Editor's Note",
      type: 'featured-story',
      pageNumber: 1,
      icon: '✏️'
    });
  }

  // Add sections from pages
  pages.forEach((page, index) => {
    if (index === 0 || (index === 1 && issue.editorNote)) {
      // Skip cover and editor's note as we already added them
      return;
    }

    page.sections.forEach(({ section }) => {
      // Check if this section is already in TOC (for paginated content)
      const existingItem = tocItems.find(item => item.id === section.id);
      if (!existingItem) {
        tocItems.push({
          id: section.id,
          title: section.title,
          subtitle: section.subtitle,
          type: section.type,
          pageNumber: index,
          icon: '📄'
        });
      }
    });
  });

  // Handle click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (tocRef.current && !tocRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden" onClick={onClose} />

      {/* TOC Panel */}
      <div
        ref={tocRef}
        className={`fixed top-0 right-0 h-full w-80 bg-white shadow-2xl z-50 transform transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        } overflow-hidden flex flex-col`}
      >
        {/* Header */}
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold">Table of Contents</h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
              aria-label="Close table of contents"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="text-sm text-gray-300">
            <p>{issue.title}</p>
            <p className="text-xs mt-1">Issue #{issue.issueNumber} • {new Date(issue.issueDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
          </div>
        </div>

        {/* TOC Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {tocItems.map((item) => {
            const isActive = currentPage === item.pageNumber;
            
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.pageNumber);
                  onClose();
                }}
                className={`w-full text-left p-3 rounded-lg transition-all duration-200 group ${
                  isActive 
                    ? 'bg-glamlink-teal text-white shadow-md' 
                    : 'hover:bg-gray-100'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 ${isActive ? 'text-white' : 'text-gray-500 group-hover:text-gray-700'}`}>
                    {getIcon(item.type)}
                  </div>
                  <div className="flex-1">
                    <h4 className={`font-medium ${isActive ? 'text-white' : 'text-gray-900'}`}>
                      {item.title}
                    </h4>
                    {item.subtitle && (
                      <p className={`text-sm mt-0.5 ${isActive ? 'text-white/80' : 'text-gray-600'}`}>
                        {item.subtitle}
                      </p>
                    )}
                    <p className={`text-xs mt-1 ${isActive ? 'text-white/60' : 'text-gray-400'}`}>
                      Page {item.pageNumber + 1}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="border-t p-4 bg-gray-50">
          <p className="text-xs text-gray-500 text-center">
            Press <kbd className="px-1.5 py-0.5 bg-gray-200 rounded text-xs">T</kbd> to toggle table of contents
          </p>
        </div>
      </div>
    </>
  );
}