'use client';

import { FileText, User, ShoppingBag, Star, TrendingUp, Lightbulb, Sparkles, Grid3X3, Newspaper, ArrowRight } from 'lucide-react';
import { MagazineIssue, MagazinePage } from '../../types';

interface TableOfContentsSectionProps {
  issue: MagazineIssue;
  pages: MagazinePage[];
  onNavigate: (pageNumber: number) => void;
}

export default function TableOfContentsSection({ issue, pages, onNavigate }: TableOfContentsSectionProps) {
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

  // Build content items from pages (excluding cover and TOC itself)
  const contentItems = pages
    .slice(2) // Skip cover (0) and TOC (1)
    .map((page, index) => {
      return page.sections.map(({ section }) => ({
        id: section.id,
        title: section.title,
        subtitle: section.subtitle,
        type: section.type,
        pageNumber: index + 2, // Adjust for skipped pages
        description: (() => {
          if (section.content.type === 'featured-story' && 'body' in section.content) {
            return section.content.body.substring(0, 100) + '...';
          } else if (section.content.type === 'founder-story' && 'story' in section.content) {
            return section.content.story.substring(0, 100) + '...';
          }
          return '';
        })()
      }));
    })
    .flat();

  return (
    <div className="h-full overflow-y-auto p-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Table of Contents
        </h1>
        <div className="text-gray-600">
          <p className="text-lg">{issue.title}</p>
          <p className="text-sm mt-1">
            Issue #{issue.issueNumber} • {new Date(issue.issueDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </p>
        </div>
      </div>

      {/* Content Sections */}
      <div className="space-y-3">
        {contentItems.map((item, index) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.pageNumber)}
            className="w-full text-left group p-4 rounded-lg hover:bg-gray-50 transition-all duration-200"
          >
            <div className="flex items-start gap-3">
              <div className="text-gray-400 group-hover:text-glamlink-teal transition-colors mt-0.5">
                {getIcon(item.type)}
              </div>
              <div className="flex-1">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-base font-semibold text-gray-900 group-hover:text-glamlink-teal transition-colors">
                    {item.title}
                  </h3>
                  <span className="text-xs text-gray-500 ml-2">
                    p. {item.pageNumber + 1}
                  </span>
                </div>
                {item.subtitle && (
                  <p className="text-gray-600 text-sm mt-0.5">
                    {item.subtitle}
                  </p>
                )}
              </div>
              <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-glamlink-teal transition-colors mt-0.5 flex-shrink-0" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}