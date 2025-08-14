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

  // Create pages from sections - scrollable version shows full content
  const pages = useMemo(() => {
    const pageList: MagazinePage[] = [];
    let pageNumber = 1;
    
    // Cover page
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
    
    // Editor's note if exists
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
    
    // Add each section as its own page without splitting - scrollable version
    issue.sections.forEach((section, sectionIndex) => {
      pageList.push({
        pageNumber,
        isLeftPage: false,
        sections: [{
          section: {
            ...section,
            // Ensure unique ID - use pageNumber and sectionIndex for uniqueness
            id: section.id || `section-page${pageNumber}-idx${sectionIndex}`
          }
        }]
      });
      pageNumber++;
    });
    
    return pageList;
  }, [issue]);

  // Function to navigate to a page/section
  const navigateToPage = (pageIndex: number) => {
    const issueUrlId = issue.urlId || issue.id;
    
    // Special handling for cover page
    if (pageIndex === 0) {
      // Cover page - stay on main issue page
      setCurrentPage(pageIndex);
      router.push(`/magazine/${issueUrlId}`, { scroll: false });
      return;
    }
    
    // Table of Contents
    if (pageIndex === 1) {
      router.push(`/magazine/${issueUrlId}/table-of-contents`, { scroll: false });
      return;
    }
    
    // Calculate actual section index (accounting for cover, TOC, and optional editor's note)
    let sectionIndex = pageIndex - 2; // Subtract cover and TOC
    
    // Account for editor's note if it exists
    if (issue.editorNote) {
      if (pageIndex === 2) {
        // This is the editor's note page
        router.push(`/magazine/${issueUrlId}/editors-note`, { scroll: false });
        return;
      }
      // Adjust section index for pages after editor's note
      sectionIndex = pageIndex - 3;
    }
    
    // Navigate to the actual section
    if (sectionIndex >= 0 && sectionIndex < issue.sections.length) {
      const section = issue.sections[sectionIndex];
      // Use urlSlug, type, or id - never use numeric index
      const sectionSlug = section.urlSlug || section.type || section.id;
      router.push(`/magazine/${issueUrlId}/${sectionSlug}`, { scroll: false });
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && currentPage > 0) {
        navigateToPage(currentPage - 1);
      } else if (e.key === 'ArrowRight' && currentPage < pages.length - 1) {
        navigateToPage(currentPage + 1);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [currentPage, pages.length]);

  // Handle initial page display (cover or TOC) when on main issue page
  useEffect(() => {
    // Only manage local state for cover/TOC pages
    // Section pages are handled by their own route
    const pageParam = searchParams.get('page');
    if (!pageParam && pathname === `/magazine/${issue.urlId || issue.id}`) {
      // We're on the main issue page, default to cover
      if (currentPage !== 0 && currentPage !== 1) {
        setCurrentPage(0);
      }
    }
  }, [pathname, searchParams, issue.id, issue.urlId]);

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

            {/* Issue Info and Download Button */}
            <div className="flex items-center gap-4">
              <p className="text-sm text-gray-600">
                {formatDate(issue.issueDate)} • Issue #{issue.issueNumber}
              </p>
              
              {/* Single Download Magazine Button */}
              {issue.pdfUrl ? (
                <button
                  onClick={() => {
                    // Download the uploaded PDF
                    window.open(issue.pdfUrl, '_blank');
                  }}
                  className="px-4 py-2 rounded-lg text-sm font-medium transition-colors bg-glamlink-teal text-white hover:bg-glamlink-teal-dark"
                  title="Download Magazine PDF"
                >
                  <span className="flex items-center gap-2">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Download Magazine
                  </span>
                </button>
              ) : (
                <div className="px-4 py-2 rounded-lg bg-gray-100 text-gray-500 text-sm">
                  <span className="flex items-center gap-2">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    PDF not available
                  </span>
                </div>
              )}
            </div>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Current Page */}
        <div className="mb-4">
          {pages[currentPage] && (
            <MagazinePageView 
              page={pages[currentPage]} 
              totalPages={pages.length}
              issue={issue}
              pages={pages}
              onNavigate={navigateToPage}
            />
          )}
        </div>

        {/* Navigation */}
        <MagazineNavigation
          currentSpread={currentPage}
          totalSpreads={pages.length}
          onNavigate={navigateToPage}
          showPageIndicators={true}
        />

        {/* Additional Navigation Links - Same style as other pages */}
        <div className="flex justify-center gap-4 mt-8">
          <Link
            href="/magazine"
            className="inline-flex items-center px-6 py-3 bg-glamlink-teal text-white rounded-full hover:bg-glamlink-teal-dark transition-colors"
          >
            ← Back to Magazine
          </Link>
        </div>
      </div>
    </div>
  );
}
