'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

interface MagazineNavigationProps {
  currentSpread: number;
  totalSpreads: number;
  onNavigate: (spread: number) => void;
}

export default function MagazineNavigation({ 
  currentSpread, 
  totalSpreads, 
  onNavigate 
}: MagazineNavigationProps) {
  const isFirstPage = currentSpread === 0;
  const isLastPage = currentSpread === totalSpreads - 1;

  const handlePrevious = () => {
    if (!isFirstPage) {
      onNavigate(currentSpread - 1);
    }
  };

  const handleNext = () => {
    if (!isLastPage) {
      onNavigate(currentSpread + 1);
    }
  };

  const handlePageIndicatorClick = (pageIndex: number) => {
    onNavigate(pageIndex);
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Navigation Controls */}
      <div className="flex items-center justify-between mb-4">
        {/* Left Arrow */}
        <button
          onClick={handlePrevious}
          disabled={isFirstPage}
          className={`p-3 rounded-full shadow-lg transition-all ${
            isFirstPage
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed opacity-50'
              : 'bg-white text-gray-700 hover:bg-gray-100 hover:shadow-xl hover:scale-110'
          }`}
          aria-label="Previous page"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        {/* Page Indicators */}
        <div className="flex items-center gap-2">
          {Array.from({ length: Math.min(totalSpreads, 10) }, (_, index) => {
            // Show first 3, last 3, and current +/- 1
            const showIndicator = index < 3 || 
                                index >= totalSpreads - 3 || 
                                Math.abs(index - currentSpread) <= 1;
            
            if (!showIndicator && index === 3) {
              return <span key="ellipsis1" className="text-gray-400">...</span>;
            }
            if (!showIndicator && index === totalSpreads - 4) {
              return <span key="ellipsis2" className="text-gray-400">...</span>;
            }
            if (!showIndicator) return null;
            
            return (
              <button
                key={index}
                onClick={() => handlePageIndicatorClick(index)}
                className={`transition-all ${
                  index === currentSpread
                    ? 'w-8 h-8 bg-glamlink-teal text-white rounded-full font-medium text-sm'
                    : 'w-8 h-8 bg-gray-200 text-gray-600 rounded-full hover:bg-gray-300 text-sm'
                }`}
                aria-label={`Go to page ${index + 1}`}
              >
                {index + 1}
              </button>
            );
          })}
        </div>

        {/* Right Arrow */}
        <button
          onClick={handleNext}
          disabled={isLastPage}
          className={`p-3 rounded-full shadow-lg transition-all ${
            isLastPage
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed opacity-50'
              : 'bg-white text-gray-700 hover:bg-gray-100 hover:shadow-xl hover:scale-110'
          }`}
          aria-label="Next page"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* Page Info */}
      <div className="text-center text-sm text-gray-600">
        {currentSpread === 0 ? (
          <span>Cover Page</span>
        ) : currentSpread === 1 && totalSpreads > 10 ? (
          <span>Editor's Note</span>
        ) : (
          <span>Page {currentSpread + 1} of {totalSpreads}</span>
        )}
      </div>
    </div>
  );
}