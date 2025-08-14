'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, useEffect } from 'react';

interface MagazineNavigationProps {
  currentSpread: number;
  totalSpreads: number;
  onNavigate: (spread: number) => void;
  showPageIndicators?: boolean;
}

export default function MagazineNavigation({ 
  currentSpread, 
  totalSpreads, 
  onNavigate,
  showPageIndicators = true
}: MagazineNavigationProps) {
  const isFirstPage = currentSpread === 0;
  const isLastPage = currentSpread === totalSpreads - 1;
  const [pageInput, setPageInput] = useState(String(currentSpread + 1));

  useEffect(() => {
    setPageInput(String(currentSpread + 1));
  }, [currentSpread]);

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

  const handlePageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '' || /^\d+$/.test(value)) {
      setPageInput(value);
    }
  };

  const handlePageInputSubmit = () => {
    const pageNum = parseInt(pageInput, 10);
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalSpreads) {
      onNavigate(pageNum - 1);
    } else {
      setPageInput(String(currentSpread + 1));
    }
  };

  const handlePageInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handlePageInputSubmit();
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Navigation Controls */}
      <div className="flex items-center justify-center gap-8 mb-4">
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

        {/* Page Indicators - Only show if showPageIndicators is true */}
        {showPageIndicators && (
          <div className="flex items-center gap-2">
            {(() => {
              const indicators = [];
              
              // Always show first page
              indicators.push(
                <button
                  key={0}
                  onClick={() => onNavigate(0)}
                  className={`w-10 h-10 rounded-full transition-all ${
                    currentSpread === 0
                      ? 'bg-glamlink-teal text-white shadow-lg scale-110'
                      : 'bg-white text-gray-600 hover:bg-gray-100 hover:shadow-md'
                  }`}
                  aria-label="Go to page 1"
                >
                  1
                </button>
              );
              
              // For 10 or fewer pages, show all
              if (totalSpreads <= 10) {
                for (let i = 1; i < totalSpreads; i++) {
                  indicators.push(
                    <button
                      key={i}
                      onClick={() => onNavigate(i)}
                      className={`w-10 h-10 rounded-full transition-all ${
                        currentSpread === i
                          ? 'bg-glamlink-teal text-white shadow-lg scale-110'
                          : 'bg-white text-gray-600 hover:bg-gray-100 hover:shadow-md'
                      }`}
                      aria-label={`Go to page ${i + 1}`}
                    >
                      {i + 1}
                    </button>
                  );
                }
              } else {
                // For more than 10 pages, use smart pagination
                
                // If current is near start (pages 1-4)
                if (currentSpread <= 3) {
                  // Show pages 2-4
                  for (let i = 1; i <= 3; i++) {
                    indicators.push(
                      <button
                        key={i}
                        onClick={() => onNavigate(i)}
                        className={`w-10 h-10 rounded-full transition-all ${
                          currentSpread === i
                            ? 'bg-glamlink-teal text-white shadow-lg scale-110'
                            : 'bg-white text-gray-600 hover:bg-gray-100 hover:shadow-md'
                        }`}
                        aria-label={`Go to page ${i + 1}`}
                      >
                        {i + 1}
                      </button>
                    );
                  }
                  indicators.push(<span key="ellipsis1" className="px-2 text-gray-400">...</span>);
                }
                // If current is near end (last 4 pages)
                else if (currentSpread >= totalSpreads - 4) {
                  indicators.push(<span key="ellipsis1" className="px-2 text-gray-400">...</span>);
                  // Show last 4 pages
                  for (let i = totalSpreads - 4; i < totalSpreads; i++) {
                    indicators.push(
                      <button
                        key={i}
                        onClick={() => onNavigate(i)}
                        className={`w-10 h-10 rounded-full transition-all ${
                          currentSpread === i
                            ? 'bg-glamlink-teal text-white shadow-lg scale-110'
                            : 'bg-white text-gray-600 hover:bg-gray-100 hover:shadow-md'
                        }`}
                        aria-label={`Go to page ${i + 1}`}
                      >
                        {i + 1}
                      </button>
                    );
                  }
                }
                // If current is in middle
                else {
                  indicators.push(<span key="ellipsis1" className="px-2 text-gray-400">...</span>);
                  // Show current and neighbors (3 total)
                  for (let i = currentSpread - 1; i <= currentSpread + 1; i++) {
                    indicators.push(
                      <button
                        key={i}
                        onClick={() => onNavigate(i)}
                        className={`w-10 h-10 rounded-full transition-all ${
                          currentSpread === i
                            ? 'bg-glamlink-teal text-white shadow-lg scale-110'
                            : 'bg-white text-gray-600 hover:bg-gray-100 hover:shadow-md'
                        }`}
                        aria-label={`Go to page ${i + 1}`}
                      >
                        {i + 1}
                      </button>
                    );
                  }
                  indicators.push(<span key="ellipsis2" className="px-2 text-gray-400">...</span>);
                  // Show last page
                  indicators.push(
                    <button
                      key={totalSpreads - 1}
                      onClick={() => onNavigate(totalSpreads - 1)}
                      className={`w-10 h-10 rounded-full transition-all ${
                        currentSpread === totalSpreads - 1
                          ? 'bg-glamlink-teal text-white shadow-lg scale-110'
                          : 'bg-white text-gray-600 hover:bg-gray-100 hover:shadow-md'
                      }`}
                      aria-label={`Go to page ${totalSpreads}`}
                    >
                      {totalSpreads}
                    </button>
                  );
                }
              }
              
              return indicators;
            })()}
          </div>
        )}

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
          <div className="flex items-center justify-center gap-2">
            <span>Page</span>
            <input
              type="text"
              value={pageInput}
              onChange={handlePageInputChange}
              onBlur={handlePageInputSubmit}
              onKeyDown={handlePageInputKeyDown}
              className="w-12 px-2 py-1 text-center border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-glamlink-teal focus:border-transparent"
              aria-label="Current page number"
            />
            <span>of {totalSpreads}</span>
          </div>
        )}
      </div>
    </div>
  );
}