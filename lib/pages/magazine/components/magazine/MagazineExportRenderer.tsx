'use client';

import { MagazineIssue, MagazinePage } from '../../types';
import MagazinePageContent from './MagazinePageContent';

interface MagazineExportRendererProps {
  issue: MagazineIssue;
  pages: MagazinePage[];
}

export default function MagazineExportRenderer({ issue, pages }: MagazineExportRendererProps) {
  return (
    <div id="magazine-export-content" className="bg-white">
      {pages.map((page, index) => (
        <div 
          key={`export-page-${index}`}
          className="magazine-export-page"
          style={{
            pageBreakAfter: index < pages.length - 1 ? 'always' : 'auto',
            minHeight: '297mm', // A4 height minimum
            width: '210mm', // A4 width
            padding: '20mm',
            margin: '0 auto',
            backgroundColor: 'white',
            position: 'relative',
            overflow: 'visible' // Allow content to expand
          }}
        >
          {/* Page number */}
          <div 
            style={{
              position: 'absolute',
              bottom: '10mm',
              right: '15mm',
              fontSize: '10pt',
              color: '#666'
            }}
          >
            Page {page.pageNumber} of {pages.length}
          </div>
          
          {/* Page content */}
          <div style={{ 
            minHeight: '257mm', // A4 minus padding (297mm - 40mm)
            width: '170mm', // A4 minus padding (210mm - 40mm)
            maxWidth: '170mm',
            overflow: 'visible' // Allow content to flow naturally
          }}>
            <MagazinePageContent 
              page={page} 
              issue={issue}
              pages={pages}
              onNavigate={() => {}} // No navigation in export
            />
          </div>
        </div>
      ))}
    </div>
  );
}