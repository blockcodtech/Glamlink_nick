'use client';

import { MagazineIssue } from '../../types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import MagazinePageView from './MagazinePageView';
import MagazineNavigation from './MagazineNavigation';

interface EditorsNotePageProps {
  issue: MagazineIssue;
}

export default function EditorsNotePage({ issue }: EditorsNotePageProps) {
  const router = useRouter();
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Editor's Note is always page 3 (after Cover and TOC)
  const currentPageNumber = 2; // 0-indexed (0=cover, 1=TOC, 2=editor's note)
  const totalPages = 3 + issue.sections.length; // Cover + TOC + Editor's Note + sections

  // Create the editor's note section for display
  const editorNoteSection = {
    id: 'editor-note',
    type: 'featured-story' as const,
    title: "Editor's Note",
    content: {
      type: 'featured-story' as const,
      heroImage: '',
      heroImageAlt: '',
      body: issue.editorNote || ''
    }
  };

  // Navigation handler
  const handleNavigate = (pageNumber: number) => {
    const issueId = issue.urlId || issue.id;
    
    if (pageNumber === 0) {
      // Cover page
      router.push(`/magazine/${issueId}`);
    } else if (pageNumber === 1) {
      // Table of Contents
      router.push(`/magazine/${issueId}/table-of-contents`);
    } else if (pageNumber === 2) {
      // Editor's Note (current page)
      return;
    } else {
      // Regular section
      const sectionIndex = pageNumber - 3; // Subtract cover, TOC, and editor's note
      const targetSection = issue.sections[sectionIndex];
      if (targetSection) {
        const sectionSlug = targetSection.urlSlug || targetSection.type || targetSection.id;
        router.push(`/magazine/${issueId}/${sectionSlug}`);
      }
    }
  };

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
              <li>
                <Link 
                  href={`/magazine/${issue.urlId || issue.id}`} 
                  className="text-gray-500 hover:text-gray-700"
                >
                  Issue #{issue.issueNumber}
                </Link>
              </li>
              <li className="text-gray-400">/</li>
              <li className="text-gray-900 font-medium">Editor's Note</li>
            </ol>

            {/* Actions */}
            <div className="flex items-center gap-4">
              <Link
                href={`/magazine/${issue.urlId || issue.id}/table-of-contents`}
                className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
              >
                Table of Contents
              </Link>
            </div>
          </nav>
        </div>
      </div>

      {/* Editor's Note Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="mb-4">
          <MagazinePageView 
            page={{
              pageNumber: currentPageNumber,
              isLeftPage: false,
              sections: [{ section: editorNoteSection }]
            }}
            totalPages={totalPages}
            issue={issue}
            pages={[]} // Empty pages array as we handle navigation manually
            onNavigate={handleNavigate}
          />
        </div>

        {/* Navigation */}
        <MagazineNavigation
          currentSpread={currentPageNumber}
          totalSpreads={totalPages}
          onNavigate={handleNavigate}
          showPageIndicators={true}
        />

        {/* Additional Navigation Links */}
        <div className="flex justify-center gap-4 mt-8">
          <Link
            href={`/magazine/${issue.urlId || issue.id}`}
            className="inline-flex items-center px-6 py-3 bg-white text-gray-700 border border-gray-300 rounded-full hover:bg-gray-50 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
            </svg>
            Back to Cover
          </Link>
          <Link
            href="/magazine"
            className="inline-flex items-center px-6 py-3 bg-glamlink-teal text-white rounded-full hover:bg-glamlink-teal-dark transition-colors"
          >
            All Issues
            <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-50 py-8 mt-16">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-2">{issue.title}</h3>
            <p className="text-gray-600">Issue #{issue.issueNumber} • {formatDate(issue.issueDate)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}