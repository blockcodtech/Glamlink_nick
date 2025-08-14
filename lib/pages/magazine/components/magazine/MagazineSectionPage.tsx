'use client';

import { MagazineIssue, MagazineIssueSection } from '../../types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import MagazinePageView from './MagazinePageView';
import MagazineNavigation from './MagazineNavigation';

interface MagazineSectionPageProps {
  issue: MagazineIssue;
  section: MagazineIssueSection;
}

export default function MagazineSectionPage({ issue, section }: MagazineSectionPageProps) {
  const router = useRouter();
  const [showTOC, setShowTOC] = useState(false);
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Find current section index
  const currentSectionIndex = issue.sections.findIndex(s => s.id === section.id);
  const prevSection = currentSectionIndex > 0 ? issue.sections[currentSectionIndex - 1] : null;
  const nextSection = currentSectionIndex < issue.sections.length - 1 ? issue.sections[currentSectionIndex + 1] : null;

  // Calculate correct page numbering including cover, TOC, and optional editor's note
  const hasEditorNote = !!issue.editorNote;
  const pageOffset = 2 + (hasEditorNote ? 1 : 0); // Cover (1) + TOC (2) + Editor's Note (3 if exists)
  const currentPageNumber = pageOffset + currentSectionIndex;
  const totalPages = pageOffset + issue.sections.length;

  // Generate URL for navigation
  const getSectionUrl = (s: MagazineIssueSection) => {
    const issueId = issue.urlId || issue.id;
    // Priority: urlSlug → type → id (never use numeric index)
    const sectionSlug = s.urlSlug || s.type || s.id;
    return `/magazine/${issueId}/${sectionSlug}`;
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
              <li className="text-gray-900 font-medium">{section.title}</li>
            </ol>

            {/* Actions */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowTOC(!showTOC)}
                className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
              >
                Table of Contents
              </button>
            </div>
          </nav>
        </div>
      </div>

      {/* Table of Contents Dropdown */}
      {showTOC && (
        <div className="absolute top-16 right-4 z-20 bg-white shadow-lg rounded-lg p-4 max-w-sm max-h-96 overflow-y-auto">
          <h3 className="font-semibold mb-3">Table of Contents</h3>
          <ul className="space-y-2">
            {issue.sections.map((s, index) => (
              <li key={s.id}>
                <Link
                  href={getSectionUrl(s)}
                  className={`block px-2 py-1 rounded hover:bg-gray-100 ${
                    s.id === section.id ? 'bg-glamlink-teal/10 text-glamlink-teal font-medium' : ''
                  }`}
                >
                  {index + 1}. {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Section Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="mb-4">
          <MagazinePageView 
            page={{
              pageNumber: currentPageNumber,
              isLeftPage: false,
              sections: [{ section }]
            }}
            totalPages={totalPages}
            issue={issue}
            pages={issue.sections.map((s, i) => ({
              pageNumber: pageOffset + i,
              isLeftPage: false,
              sections: [{ section: s }]
            }))}
            onNavigate={(pageNumber) => {
              // Handle navigation to different page types
              if (pageNumber === 0) {
                // Cover page
                router.push(`/magazine/${issue.urlId || issue.id}`);
              } else if (pageNumber === 1) {
                // Table of Contents
                router.push(`/magazine/${issue.urlId || issue.id}/table-of-contents`);
              } else if (hasEditorNote && pageNumber === 2) {
                // Editor's Note
                router.push(`/magazine/${issue.urlId || issue.id}/editors-note`);
              } else {
                // Regular section
                const sectionIndex = pageNumber - pageOffset;
                const targetSection = issue.sections[sectionIndex];
                if (targetSection) {
                  router.push(getSectionUrl(targetSection));
                }
              }
            }}
          />
        </div>

        {/* Navigation using MagazineNavigation component */}
        <MagazineNavigation
          currentSpread={currentPageNumber}
          totalSpreads={totalPages}
          onNavigate={(pageNumber) => {
            // Handle navigation to different page types
            if (pageNumber === 0) {
              // Cover page
              router.push(`/magazine/${issue.urlId || issue.id}`);
            } else if (pageNumber === 1) {
              // Table of Contents
              router.push(`/magazine/${issue.urlId || issue.id}/table-of-contents`);
            } else if (hasEditorNote && pageNumber === 2) {
              // Editor's Note
              router.push(`/magazine/${issue.urlId || issue.id}/editors-note`);
            } else {
              // Regular section
              const sectionIndex = pageNumber - pageOffset;
              const targetSection = issue.sections[sectionIndex];
              if (targetSection) {
                router.push(getSectionUrl(targetSection));
              }
            }
          }}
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