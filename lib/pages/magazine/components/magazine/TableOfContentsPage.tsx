'use client';

import { FileText, User, ShoppingBag, Star, TrendingUp, Lightbulb, Sparkles, Grid3X3, Newspaper, ArrowRight } from 'lucide-react';
import { MagazineIssue, MagazinePage } from '../../types';

interface TableOfContentsPageProps {
  issue: MagazineIssue;
  pages: MagazinePage[];
  onNavigate: (pageNumber: number) => void;
}

export default function TableOfContentsPage({ issue, pages, onNavigate }: TableOfContentsPageProps) {
  // Get icon for section type
  const getIcon = (type: string) => {
    switch (type) {
      case 'featured-story':
        return <Newspaper className="w-6 h-6" />;
      case 'founder-story':
        return <User className="w-6 h-6" />;
      case 'product-showcase':
        return <ShoppingBag className="w-6 h-6" />;
      case 'provider-spotlight':
        return <Star className="w-6 h-6" />;
      case 'trend-report':
        return <TrendingUp className="w-6 h-6" />;
      case 'beauty-tips':
        return <Lightbulb className="w-6 h-6" />;
      case 'transformation':
        return <Sparkles className="w-6 h-6" />;
      case 'catalog-section':
        return <Grid3X3 className="w-6 h-6" />;
      default:
        return <FileText className="w-6 h-6" />;
    }
  };

  // Build content items from pages (excluding cover, TOC, and editor's note if it exists)
  const hasEditorNote = !!issue.editorNote;
  const skipCount = hasEditorNote ? 3 : 2; // Skip cover, TOC, and editor's note if exists
  
  const contentItems = pages
    .slice(skipCount) // Skip non-content pages
    .map((page, index) => {
      return page.sections.map(({ section }) => ({
        id: section.id,
        title: section.title,
        subtitle: section.subtitle,
        type: section.type,
        pageNumber: index + skipCount, // Adjust for skipped pages
        description: (() => {
          if (section.content.type === 'featured-story' && 'body' in section.content) {
            return section.content.body.substring(0, 150) + '...';
          } else if (section.content.type === 'founder-story' && 'story' in section.content) {
            return section.content.story.substring(0, 150) + '...';
          }
          return '';
        })()
      }));
    })
    .flat()
    .filter(item => item.id !== 'editor-note'); // Ensure editor's note is not duplicated

  return (
    <div className="min-h-screen bg-white py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Table of Contents
          </h1>
          <div className="text-gray-600">
            <p className="text-xl">{issue.title}</p>
            <p className="text-sm mt-2">
              Issue #{issue.issueNumber} • {new Date(issue.issueDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Removed special Editor's Note section - it now appears in the list below with page number */}

        {/* Content Sections */}
        <div className="space-y-6">
          {contentItems.map((item, index) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.pageNumber)}
              className="w-full text-left group p-6 rounded-lg hover:bg-gray-50 transition-all duration-200 border border-transparent hover:border-gray-200"
            >
              <div className="flex items-start gap-4">
                <div className="text-gray-400 group-hover:text-glamlink-teal transition-colors mt-1">
                  {getIcon(item.type)}
                </div>
                <div className="flex-1">
                  <div className="flex items-baseline justify-between mb-2">
                    <h3 className="text-xl font-semibold text-gray-900 group-hover:text-glamlink-teal transition-colors">
                      {item.title}
                    </h3>
                    <span className="text-sm text-gray-500 ml-4">
                      Page {item.pageNumber + 1}
                    </span>
                  </div>
                  {item.subtitle && (
                    <p className="text-gray-700 font-medium mb-1">
                      {item.subtitle}
                    </p>
                  )}
                  <p className="text-gray-600 text-sm line-clamp-2">
                    {item.description}
                  </p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-glamlink-teal transition-colors mt-1 flex-shrink-0" />
              </div>
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-16 text-center">
          <p className="text-sm text-gray-500">
            Click any section to jump directly to that content
          </p>
        </div>
      </div>
    </div>
  );
}