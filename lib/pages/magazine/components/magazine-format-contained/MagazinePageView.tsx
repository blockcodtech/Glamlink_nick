'use client';

import { MagazinePage as MagazinePageType, MagazineIssue } from '../../types';
import MagazinePageContent from './MagazinePageContent';

interface MagazinePageViewProps {
  page: MagazinePageType;
  totalPages: number;
  issue?: MagazineIssue;
  pages?: MagazinePageType[];
  onNavigate?: (pageNumber: number) => void;
}

export default function MagazinePageView({ page, totalPages, issue, pages, onNavigate }: MagazinePageViewProps) {
  // Format-contained version always has fixed height
  
  return (
    <div className="relative max-w-4xl mx-auto">
      {/* Magazine page container with realistic paper effect - paginated version */}
      <div className="magazine-page relative bg-white shadow-2xl overflow-hidden"
           style={{
             height: '800px',
             background: 'linear-gradient(to bottom right, #fefefe 0%, #fcfcfc 40%, #f8f8f8 100%)',
             boxShadow: `
               0 1px 3px rgba(0,0,0,0.12),
               0 1px 2px rgba(0,0,0,0.24),
               0 10px 20px rgba(0,0,0,0.1),
               0 0 40px rgba(0,0,0,0.05) inset,
               -2px 0 2px rgba(0,0,0,0.05) inset
             `
           }}>
        
        {/* Subtle paper texture overlay */}
        <div className="absolute inset-0 opacity-[0.02] pointer-events-none"
             style={{
               backgroundImage: `repeating-linear-gradient(
                 45deg,
                 transparent,
                 transparent 10px,
                 rgba(0,0,0,0.01) 10px,
                 rgba(0,0,0,0.01) 20px
               )`,
               mixBlendMode: 'multiply'
             }} />
        
        {/* Top edge highlight */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-60" />
        
        {/* Left edge shadow for depth */}
        <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-black/5 to-transparent pointer-events-none" />
        
        {/* Main content */}
        <div className="relative z-10">
          <MagazinePageContent page={page} issue={issue} pages={pages} onNavigate={onNavigate} />
        </div>
        
        {/* Page number at bottom */}
        <div className="absolute bottom-8 left-0 right-0 text-center z-20">
          <span className="text-sm text-gray-500 font-serif">
            {page.pageNumber} / {totalPages}
          </span>
        </div>
        
        {/* Page corner curl effect */}
        {page.pageNumber < totalPages && (
          <div className="page-curl absolute bottom-0 right-0 w-20 h-20">
            <svg
              width="80"
              height="80"
              viewBox="0 0 80 80"
              className="absolute bottom-0 right-0"
            >
              <defs>
                <linearGradient id="curlGradient" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#f0f0f0" />
                  <stop offset="50%" stopColor="#ffffff" />
                  <stop offset="100%" stopColor="#e8e8e8" />
                </linearGradient>
                <filter id="curlShadow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur in="SourceAlpha" stdDeviation="1.5"/>
                  <feOffset dx="-1" dy="-1" result="offsetblur"/>
                  <feFlood floodColor="#000000" floodOpacity="0.2"/>
                  <feComposite in2="offsetblur" operator="in"/>
                  <feMerge>
                    <feMergeNode/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              
              {/* Shadow under curl */}
              <path
                d="M 80 55 Q 70 70 55 80 L 80 80 Z"
                fill="rgba(0,0,0,0.05)"
                transform="translate(2, 2)"
              />
              
              {/* Curl shape */}
              <path
                d="M 80 60 Q 70 70 60 80 L 80 80 Z"
                fill="url(#curlGradient)"
                filter="url(#curlShadow)"
                className="cursor-pointer hover:opacity-90 transition-opacity"
              />
              
              {/* Curl edge line */}
              <path
                d="M 80 60 Q 70 70 60 80"
                fill="none"
                stroke="#d0d0d0"
                strokeWidth="0.5"
              />
            </svg>
          </div>
        )}
      </div>
      
      {/* Bottom shadow for lifted effect */}
      <div className="absolute -bottom-2 left-4 right-4 h-4 bg-black/10 blur-xl -z-10" />
    </div>
  );
}