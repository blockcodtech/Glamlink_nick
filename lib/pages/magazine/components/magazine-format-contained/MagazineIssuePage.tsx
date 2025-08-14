'use client';

import { useState, useMemo, useEffect } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { MagazineIssue, MagazinePage, MagazinePageSection } from '../../types';
import MagazinePageView from './MagazinePageView';
import MagazineNavigation from './MagazineNavigation';
import Link from 'next/link';

interface MagazineIssuePageProps {
  issue: MagazineIssue;
  initialPage?: number;
}

export default function MagazineIssuePage({ issue, initialPage }: MagazineIssuePageProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  // Initialize current page from URL parameter or default to 0
  const [currentPage, setCurrentPage] = useState(() => {
    if (initialPage && initialPage >= 1) {
      // Convert 1-based page number to 0-based index
      return Math.min(initialPage - 1, 0);
    }
    return 0;
  });
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Create pages from sections with content splitting for pagination
  const pages = useMemo(() => {
    const pageList: MagazinePage[] = [];
    let pageNumber = 1;

    // Create cover page
    pageList.push({
      pageNumber,
      isLeftPage: false,
      sections: [{
        section: {
          id: 'cover',
          type: 'featured-story',
          title: issue.title,
          subtitle: issue.subtitle,
          content: {
            type: 'featured-story',
            heroImage: issue.coverImage,
            heroImageAlt: issue.coverImageAlt,
            body: issue.description,
            author: issue.featuredPerson,
            readTime: ''
          }
        }
      }]
    });
    pageNumber++;

    // Table of Contents page (always second page)
    pageList.push({
      pageNumber,
      isLeftPage: false,
      sections: [{
        section: {
          id: 'table-of-contents',
          type: 'table-of-contents',
          title: 'Table of Contents',
          content: {
            type: 'table-of-contents',
            body: ''
          }
        }
      }]
    });
    pageNumber++;

    // Add editor's note if exists
    if (issue.editorNote) {
      pageList.push({
        pageNumber,
        isLeftPage: false,
        sections: [{
          section: {
            id: 'editor-note',
            type: 'featured-story',
            title: "Editor's Note",
            content: {
              type: 'featured-story',
              heroImage: '',
              heroImageAlt: '',
              body: issue.editorNote
            }
          }
        }]
      });
      pageNumber++;
    }

    // Define content limits per page
    const MAX_PRODUCTS_PER_PAGE = 4;
    const MAX_PROVIDERS_PER_PAGE = 3;
    const MAX_TIPS_PER_PAGE = 3;
    const MAX_TRENDS_PER_PAGE = 2;
    const MAX_TEXT_LENGTH = 1500; // Characters for text content

    // Distribute sections across pages
    issue.sections.forEach((section) => {
      switch (section.content.type) {
        case 'founder-story':
          if (section.content.type === 'founder-story') {
            const story = section.content.story;
            const storyParts = [];
            
            // Split story into chunks
            for (let i = 0; i < story.length; i += MAX_TEXT_LENGTH) {
              storyParts.push(story.slice(i, i + MAX_TEXT_LENGTH));
            }
            
            // Create pages for each story part
            storyParts.forEach((part, index) => {
              pageList.push({
                pageNumber,
                isLeftPage: false,
                sections: [{
                  section: {
                    ...section,
                    content: {
                      type: 'founder-story' as const,
                      founderName: (section.content as any).founderName,
                      founderTitle: (section.content as any).founderTitle,
                      founderImage: (section.content as any).founderImage,
                      companyName: (section.content as any).companyName,
                      companyLogo: (section.content as any).companyLogo,
                      story: part,
                      keyAchievements: (section.content as any).keyAchievements,
                      quote: (section.content as any).quote,
                      socialLinks: (section.content as any).socialLinks,
                      images: (section.content as any).images
                    }
                  },
                  startIndex: index
                }]
              });
              pageNumber++;
            });
          }
          break;
          
        case 'product-showcase':
          if (section.content.type === 'product-showcase') {
            const products = section.content.products || [];
            
            // Split products into pages
            for (let i = 0; i < products.length; i += MAX_PRODUCTS_PER_PAGE) {
              pageList.push({
                pageNumber,
                isLeftPage: false,
                sections: [{
                  section: {
                    ...section,
                    content: {
                      ...section.content,
                      products: products.slice(i, i + MAX_PRODUCTS_PER_PAGE)
                    }
                  },
                  startIndex: i > 0 ? i : undefined
                }]
              });
              pageNumber++;
            }
          }
          break;
          
        case 'provider-spotlight':
          if (section.content.type === 'provider-spotlight') {
            const providers = section.content.providers || [];
            
            // Split providers into pages
            for (let i = 0; i < providers.length; i += MAX_PROVIDERS_PER_PAGE) {
              pageList.push({
                pageNumber,
                isLeftPage: false,
                sections: [{
                  section: {
                    ...section,
                    content: {
                      ...section.content,
                      providers: providers.slice(i, i + MAX_PROVIDERS_PER_PAGE)
                    }
                  },
                  startIndex: i > 0 ? i : undefined
                }]
              });
              pageNumber++;
            }
          }
          break;
          
        case 'beauty-tips':
          if (section.content.type === 'beauty-tips') {
            const tips = section.content.tips || [];
            
            // Split tips into pages
            for (let i = 0; i < tips.length; i += MAX_TIPS_PER_PAGE) {
              pageList.push({
                pageNumber,
                isLeftPage: false,
                sections: [{
                  section: {
                    ...section,
                    content: {
                      ...section.content,
                      tips: tips.slice(i, i + MAX_TIPS_PER_PAGE)
                    }
                  },
                  startIndex: i > 0 ? i : undefined
                }]
              });
              pageNumber++;
            }
          }
          break;
          
        case 'trend-report':
          if (section.content.type === 'trend-report') {
            const trends = section.content.trends || [];
            
            // Split trends into pages
            for (let i = 0; i < trends.length; i += MAX_TRENDS_PER_PAGE) {
              pageList.push({
                pageNumber,
                isLeftPage: false,
                sections: [{
                  section: {
                    ...section,
                    content: {
                      ...section.content,
                      trends: trends.slice(i, i + MAX_TRENDS_PER_PAGE)
                    }
                  },
                  startIndex: i > 0 ? i : undefined
                }]
              });
              pageNumber++;
            }
          }
          break;
          
        case 'featured-story':
          if (section.content.type === 'featured-story') {
            const body = section.content.body;
            
            // Split long stories
            if (body.length > MAX_TEXT_LENGTH) {
              const storyParts = [];
              for (let i = 0; i < body.length; i += MAX_TEXT_LENGTH) {
                storyParts.push(body.slice(i, i + MAX_TEXT_LENGTH));
              }
              
              storyParts.forEach((part, index) => {
                pageList.push({
                  pageNumber,
                  isLeftPage: false,
                  sections: [{
                    section: {
                      ...section,
                      content: {
                        type: 'featured-story' as const,
                        heroImage: (section.content as any).heroImage,
                        heroImageAlt: (section.content as any).heroImageAlt,
                        author: (section.content as any).author,
                        readTime: (section.content as any).readTime,
                        body: part,
                        images: (section.content as any).images
                      }
                    },
                    startIndex: index
                  }]
                });
                pageNumber++;
              });
            } else {
              // Single page for short content
              pageList.push({
                pageNumber,
                isLeftPage: false,
                sections: [{ section }]
              });
              pageNumber++;
            }
          }
          break;
          
        case 'catalog-section':
          if (section.content.type === 'catalog-section') {
            const catalogType = section.content.catalogType;
            
            // Special handling for sustainable beauty section
            if (catalogType === 'sustainable') {
              const products = section.content.data?.products || [];
              
              // Page 1: Header, stats, and first 2 products
              pageList.push({
                pageNumber,
                isLeftPage: false,
                sections: [{
                  section: {
                    ...section,
                    content: {
                      ...section.content,
                      data: {
                        ...section.content.data,
                        products: products.slice(0, 2),
                        showStats: true,
                        showLabelsGuide: false,
                        showCTA: false
                      }
                    }
                  },
                  startIndex: 0
                }]
              });
              pageNumber++;
              
              // Page 2: Next products (if any) and labels guide
              if (products.length > 2) {
                pageList.push({
                  pageNumber,
                  isLeftPage: false,
                  sections: [{
                    section: {
                      ...section,
                      content: {
                        ...section.content,
                        data: {
                          ...section.content.data,
                          products: products.slice(2, 4),
                          showStats: false,
                          showLabelsGuide: true,
                          showCTA: false
                        }
                      }
                    },
                    startIndex: 2
                  }]
                });
                pageNumber++;
              }
              
              // Page 3: Remaining products and CTA
              if (products.length > 4) {
                pageList.push({
                  pageNumber,
                  isLeftPage: false,
                  sections: [{
                    section: {
                      ...section,
                      content: {
                        ...section.content,
                        data: {
                          ...section.content.data,
                          products: products.slice(4),
                          showStats: false,
                          showLabelsGuide: false,
                          showCTA: true
                        }
                      }
                    },
                    startIndex: 4
                  }]
                });
                pageNumber++;
              } else {
                // If no more products, just show CTA on a separate page
                pageList.push({
                  pageNumber,
                  isLeftPage: false,
                  sections: [{
                    section: {
                      ...section,
                      content: {
                        ...section.content,
                        data: {
                          ...section.content.data,
                          products: [],
                          showStats: false,
                          showLabelsGuide: false,
                          showCTA: true
                        }
                      }
                    },
                    startIndex: -1 // Indicates CTA only page
                  }]
                });
                pageNumber++;
              }
            } else if (catalogType === 'science') {
              // Special handling for beauty science section
              // Page 1: Header, filters, and first 3 topics
              pageList.push({
                pageNumber,
                isLeftPage: false,
                sections: [{
                  section: {
                    ...section,
                    content: {
                      ...section.content,
                      data: {
                        ...section.content.data,
                        showHeader: true,
                        showTopics: [0, 1, 2],
                        showCompatibilityGuide: false,
                        showResources: false
                      }
                    }
                  },
                  startIndex: 0
                }]
              });
              pageNumber++;
              
              // Page 2: Next 3 topics and compatibility guide
              pageList.push({
                pageNumber,
                isLeftPage: false,
                sections: [{
                  section: {
                    ...section,
                    content: {
                      ...section.content,
                      data: {
                        ...section.content.data,
                        showHeader: false,
                        showTopics: [3, 4, 5],
                        showCompatibilityGuide: true,
                        showResources: false
                      }
                    }
                  },
                  startIndex: 3
                }]
              });
              pageNumber++;
              
              // Page 3: Resources and CTA
              pageList.push({
                pageNumber,
                isLeftPage: false,
                sections: [{
                  section: {
                    ...section,
                    content: {
                      ...section.content,
                      data: {
                        ...section.content.data,
                        showHeader: false,
                        showTopics: [],
                        showCompatibilityGuide: false,
                        showResources: true
                      }
                    }
                  },
                  startIndex: -1
                }]
              });
              pageNumber++;
            } else {
              // Default catalog section handling
              pageList.push({
                pageNumber,
                isLeftPage: false,
                sections: [{ section }]
              });
              pageNumber++;
            }
          }
          break;
          
        default:
          // Default: one section per page
          pageList.push({
            pageNumber,
            isLeftPage: false,
            sections: [{ section }]
          });
          pageNumber++;
      }
    });

    return pageList;
  }, [issue]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && currentPage > 0) {
        setCurrentPage(currentPage - 1);
      } else if (e.key === 'ArrowRight' && currentPage < pages.length - 1) {
        setCurrentPage(currentPage + 1);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [currentPage, pages.length]);

  return (
    <div className="min-h-screen -mt-8 bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <nav className="flex items-center justify-between">
            {/* Breadcrumb */}
            <ol className="flex items-center space-x-2 text-sm">
              <li>
                <Link href="/" className="text-gray-500 hover:text-gray-700">
                  Home
                </Link>
              </li>
              <li className="text-gray-400">/</li>
              <li>
                <Link href="/magazine" className="text-gray-500 hover:text-gray-700">
                  Magazine
                </Link>
              </li>
              <li className="text-gray-400">/</li>
              <li className="text-gray-900 font-medium">Issue #{issue.issueNumber}</li>
            </ol>

            {/* Issue Info */}
            <div className="flex items-center gap-4">
              <p className="text-sm text-gray-600">
                {formatDate(issue.issueDate)} • Issue #{issue.issueNumber}
              </p>
            </div>
          </nav>
        </div>
      </div>

      {/* Magazine Reader */}
      <div className="container mx-auto px-4 py-8">
        {/* Current Page */}
        <div className="mb-4">
          {pages[currentPage] && (
            <MagazinePageView 
              page={pages[currentPage]} 
              totalPages={pages.length}
              issue={issue}
              pages={pages}
              onNavigate={setCurrentPage}
            />
          )}
        </div>

        {/* Navigation */}
        <MagazineNavigation
          currentSpread={currentPage}
          totalSpreads={pages.length}
          onNavigate={setCurrentPage}
        />
      </div>

      {/* Footer Navigation */}
      <div className="bg-gray-50 py-8 mt-16">
        <div className="container mx-auto px-4">
          <div className="flex justify-center gap-4">
            <Link
              href="/magazine"
              className="inline-flex items-center px-6 py-3 bg-white text-gray-700 border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
              </svg>
              All Issues
            </Link>
            <Link
              href="/magazine/catalog"
              className="inline-flex items-center px-6 py-3 bg-glamlink-teal text-white rounded-full hover:bg-glamlink-teal-dark transition-colors"
            >
              Browse Catalog
              <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}