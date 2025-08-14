'use client';

import { MagazinePage, MagazinePageSection, MagazineIssue } from '../../types';
import Image from 'next/image';
import FounderStory from './FounderStory';
import { getCatalogSectionComponent } from '../../utils/sectionMapper';
import TableOfContentsSection from './TableOfContentsSection';
import {
  RisingStar,
  CoverProFeature,
  WhatsNewGlamlink,
  TopTreatment,
  TopProductSpotlight,
  MariesColumn,
  MariesCorner,
  CoinDrop,
  GlamlinkStories,
  SpotlightCity,
  ProTips,
  EventRoundUp,
  WhatsHotWhatsOut,
  QuoteWall,
  MagazineClosing
} from '../sections';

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
      } else if ('objectFit' in value || 'originalUrl' in value || 'cropData' in value) {
        // Keep the full object to preserve objectFit and crop data
        normalized[key] = value;
      } else {
        // Extract just the URL for backward compatibility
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

interface MagazinePageContentProps {
  page: MagazinePage;
  issue?: MagazineIssue;
  pages?: MagazinePage[];
  onNavigate?: (pageNumber: number) => void;
}

export default function MagazinePageContent({ page, issue, pages, onNavigate }: MagazinePageContentProps) {
  const renderSection = (pageSection: MagazinePageSection) => {
    const { section, startIndex } = pageSection;
    
    // Normalize the content to extract URLs from image objects
    const normalizedContent = normalizeImageFields(section.content);
    
    switch (normalizedContent.type) {
      // New Glamlink Edit sections
      case 'rising-star':
        return <RisingStar content={normalizedContent} title={section.title} subtitle={section.subtitle} backgroundColor={section.backgroundColor} />;
      
      case 'cover-pro-feature':
        return <CoverProFeature content={normalizedContent} title={section.title} subtitle={section.subtitle} backgroundColor={section.backgroundColor} />;
      
      case 'whats-new-glamlink':
        return <WhatsNewGlamlink content={normalizedContent} title={section.title} subtitle={section.subtitle} backgroundColor={section.backgroundColor} />;
      
      case 'top-treatment':
        return <TopTreatment content={normalizedContent} title={section.title} subtitle={section.subtitle} backgroundColor={section.backgroundColor} />;
      
      case 'top-product-spotlight':
        return <TopProductSpotlight content={normalizedContent} title={section.title} subtitle={section.subtitle} backgroundColor={section.backgroundColor} />;
      
      case 'maries-column':
        return <MariesColumn content={normalizedContent} title={section.title} subtitle={section.subtitle} backgroundColor={section.backgroundColor} />;
      
      case 'maries-corner':
        return <MariesCorner title={section.title} subtitle={section.subtitle} content={normalizedContent} backgroundColor={section.backgroundColor} />;
      
      case 'coin-drop':
        return <CoinDrop content={normalizedContent} title={section.title} subtitle={section.subtitle} backgroundColor={section.backgroundColor} />;
      
      case 'glamlink-stories':
        return <GlamlinkStories content={normalizedContent} title={section.title} subtitle={section.subtitle} backgroundColor={section.backgroundColor} />;
      
      // Rotating sections
      case 'spotlight-city':
        return <SpotlightCity content={normalizedContent} title={section.title} subtitle={section.subtitle} backgroundColor={section.backgroundColor} />;
      
      case 'pro-tips':
        return <ProTips content={normalizedContent} title={section.title} subtitle={section.subtitle} backgroundColor={section.backgroundColor} />;
      
      case 'event-roundup':
        return <EventRoundUp content={normalizedContent} title={section.title} subtitle={section.subtitle} backgroundColor={section.backgroundColor} />;
      
      case 'whats-hot-whats-out':
        return <WhatsHotWhatsOut content={normalizedContent} title={section.title} subtitle={section.subtitle} backgroundColor={section.backgroundColor} />;
      
      case 'quote-wall':
        return <QuoteWall content={normalizedContent} title={section.title} subtitle={section.subtitle} backgroundColor={section.backgroundColor} />;
      
      case 'magazine-closing':
        return <MagazineClosing content={normalizedContent} title={section.title} subtitle={section.subtitle} backgroundColor={section.backgroundColor} />;
      
      // Existing sections
      case 'founder-story':
        // Magazine version shows full content
        return <FounderStory section={section} />;
        
      case 'catalog-section':
        // Magazine version always uses the full components
        return getCatalogSectionComponent(normalizedContent.catalogType, normalizedContent.data);
        
      case 'featured-story':
        const storyContent = normalizedContent;
        return (
          <article className="h-full flex flex-col">
            {/* Title */}
            <div className="mb-4">
              <h2 className="text-2xl font-bold text-gray-900">{section.title}</h2>
              {section.subtitle && (
                <p className="text-gray-600 mt-1">{section.subtitle}</p>
              )}
            </div>
            
            {/* Hero Image */}
            {storyContent.heroImage && (
              <div className="relative h-64 mb-4">
                <Image
                  src={storyContent.heroImage}
                  alt={storyContent.heroImageAlt}
                  fill
                  className="object-cover rounded-lg"
                />
              </div>
            )}
            
            {/* Author and read time */}
            {(storyContent.author || storyContent.readTime) && (
              <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                {storyContent.author && <span>By {storyContent.author}</span>}
                {storyContent.readTime && <span>• {storyContent.readTime}</span>}
              </div>
            )}
            
            {/* Body text */}
            <div className="prose prose-sm max-w-none flex-1">
              {startIndex && startIndex > 0 && (
                <p className="text-sm text-gray-500 italic mb-2">Continued from previous page</p>
              )}
              <div dangerouslySetInnerHTML={{ __html: storyContent.body }} />
            </div>
          </article>
        );
        
      case 'product-showcase':
        const productContent = normalizedContent;
        return (
          <div className="h-full">
            <h3 className="text-xl font-bold text-gray-900 mb-4">{section.title}</h3>
            {startIndex && startIndex > 0 && (
              <p className="text-sm text-gray-500 italic mb-2">Continued from previous page</p>
            )}
            {productContent.theme && (
              <p className="text-glamlink-teal font-medium mb-4">{productContent.theme}</p>
            )}
            <div className="grid grid-cols-2 gap-3">
              {productContent.products.map((product: any) => (
                <div key={product.id} className="bg-gray-50 rounded-lg p-3">
                  <div className="relative aspect-square mb-2">
                    <Image
                      src={product.image || '/images/placeholder.png'}
                      alt={product.name}
                      fill
                      className="object-cover rounded"
                    />
                  </div>
                  <h4 className="font-semibold text-sm">{product.name}</h4>
                  <p className="text-xs text-gray-600">{product.brandName}</p>
                  <p className="text-sm font-bold mt-1">${product.price}</p>
                </div>
              ))}
            </div>
          </div>
        );
        
      case 'beauty-tips':
        const tipsContent = section.content as any;
        return (
          <div className="h-full">
            <h3 className="text-xl font-bold text-gray-900 mb-4">{section.title}</h3>
            {startIndex && startIndex > 0 && (
              <p className="text-sm text-gray-500 italic mb-2">Continued from previous page</p>
            )}
            <div className="space-y-3">
              {tipsContent.tips.map((tip: any, index: number) => (
                <div key={`tip-${index}`} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <h4 className="font-semibold text-gray-900">{tip.title}</h4>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      tip.difficulty === 'beginner' ? 'bg-green-100 text-green-700' :
                      tip.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {tip.difficulty}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">{tip.description}</p>
                </div>
              ))}
            </div>
          </div>
        );
        
      case 'table-of-contents':
        // Special case for table of contents
        if (issue && pages && onNavigate) {
          return (
            <TableOfContentsSection
              issue={issue}
              pages={pages}
              onNavigate={onNavigate}
            />
          );
        }
        return null;
        
      case 'trend-report':
        const trendContent = section.content as any;
        return (
          <div className="h-full">
            <h3 className="text-xl font-bold text-gray-900 mb-4">{section.title}</h3>
            {startIndex && startIndex > 0 && (
              <p className="text-sm text-gray-500 italic mb-2">Continued from previous page</p>
            )}
            <div className="space-y-4">
              {trendContent.trends.map((trend: any, index: number) => (
                <div key={`trend-${index}`} className="bg-gray-50 rounded-lg overflow-hidden">
                  {trend.image && (
                    <div className="relative h-32">
                      <Image
                        src={trend.image}
                        alt={trend.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold">{trend.name}</h4>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        trend.popularity === 'viral' ? 'bg-red-100 text-red-700' :
                        trend.popularity === 'trending' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {trend.popularity}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{trend.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
        
      default:
        return (
          <div className="h-full">
            <h3 className="text-xl font-bold text-gray-900 mb-4">{section.title}</h3>
            {section.subtitle && (
              <p className="text-gray-600">{section.subtitle}</p>
            )}
          </div>
        );
    }
  };
  
  // Handle cover page
  if (page.pageNumber === 1 && page.sections[0]?.section.id === 'cover') {
    const coverSection = page.sections[0].section;
    const coverContent = coverSection.content as any;
    
    return (
      <div className="h-full flex flex-col">
        {/* Cover Image */}
        <div className="relative h-96 mb-8">
          <Image
            src={coverContent.heroImage}
            alt={coverContent.heroImageAlt}
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          
          {/* Title Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
            <h1 className="text-4xl md:text-5xl font-bold mb-2">
              {coverSection.title}
            </h1>
            {coverSection.subtitle && (
              <p className="text-xl opacity-90 mb-4">
                {coverSection.subtitle}
              </p>
            )}
            
            {/* Cover Quote - In Image Position */}
            {issue?.coverQuote && issue?.coverQuotePosition === 'in-image' && (
              <blockquote className="text-lg lg:text-xl italic border-l-4 border-glamlink-gold pl-4 max-w-2xl mt-4">
                <div dangerouslySetInnerHTML={{ __html: issue.coverQuote }} />
              </blockquote>
            )}
          </div>
        </div>
        
        {/* Issue Info */}
        <div className="flex-1 px-8 pb-8">
          {coverContent.author && (
            <p className="text-lg font-medium text-glamlink-teal mb-4">
              Featuring: {coverContent.author}
            </p>
          )}
          
          {/* Cover Quote - Above Description Position */}
          {issue?.coverQuote && issue?.coverQuotePosition === 'above-description' && (
            <blockquote className="text-lg lg:text-xl italic border-l-4 border-glamlink-gold pl-4 max-w-2xl mb-6 text-gray-700">
              <div dangerouslySetInnerHTML={{ __html: issue.coverQuote }} />
            </blockquote>
          )}
          
          <div className="text-gray-700 leading-relaxed prose prose-sm max-w-none" 
               dangerouslySetInnerHTML={{ __html: coverContent.body }} />
        </div>
      </div>
    );
  }
  
  return (
    <div className="h-full p-8">
      {page.sections.map((pageSection, index) => {
        const bg = pageSection.section.backgroundColor;
        const mainBg = typeof bg === 'object' ? bg.main : bg;
        
        return (
          <div 
            key={pageSection.section.id || `section-${index}`} 
            className={index > 0 ? 'mt-8' : ''}
            style={{ 
              backgroundColor: mainBg || 'transparent',
              margin: mainBg ? '-2rem' : '0',
              padding: mainBg ? '2rem' : '0'
            }}
          >
            {renderSection(pageSection)}
          </div>
        );
      })}
    </div>
  );
}