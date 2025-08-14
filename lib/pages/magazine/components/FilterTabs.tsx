'use client';

import { useState } from 'react';
import { MagazineSectionId } from '../types';
import { MAGAZINE_SECTIONS, MAX_SECTIONS } from '../config/sections';

interface FilterTabsProps {
  selectedSections: MagazineSectionId[];
  onSectionChange: (sections: MagazineSectionId[]) => void;
}

export default function FilterTabs({ selectedSections, onSectionChange }: FilterTabsProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSectionToggle = (sectionId: MagazineSectionId) => {
    if (selectedSections.includes(sectionId)) {
      // Remove section
      onSectionChange(selectedSections.filter(id => id !== sectionId));
    } else if (selectedSections.length < MAX_SECTIONS) {
      // Add section
      onSectionChange([...selectedSections, sectionId]);
    }
  };

  const handleClearAll = () => {
    onSectionChange([]);
  };

  const sectionIds = Object.keys(MAGAZINE_SECTIONS) as MagazineSectionId[];

  return (
    <div className="bg-white shadow-sm border-b">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Customize Your Magazine
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Select up to {MAX_SECTIONS} sections to display ({selectedSections.length} of {MAX_SECTIONS} selected)
            </p>
          </div>
          <div className="flex items-center gap-4">
            {selectedSections.length > 0 && (
              <button
                onClick={handleClearAll}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Clear all
              </button>
            )}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              {isExpanded ? 'Hide' : 'Show'} Filters
              <svg
                className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
        </div>

        {/* Filter Grid */}
        {isExpanded && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-6">
            {sectionIds.map((sectionId) => {
              const section = MAGAZINE_SECTIONS[sectionId];
              const isSelected = selectedSections.includes(sectionId);
              const isDisabled = !isSelected && selectedSections.length >= MAX_SECTIONS;

              return (
                <button
                  key={sectionId}
                  onClick={() => handleSectionToggle(sectionId)}
                  disabled={isDisabled}
                  className={`
                    group relative p-4 rounded-lg border-2 text-left transition-all
                    ${isSelected 
                      ? 'border-blue-500 bg-blue-50' 
                      : isDisabled
                        ? 'border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed'
                        : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                    }
                  `}
                >
                  {/* Checkbox */}
                  <div className="absolute top-3 right-3">
                    <div className={`
                      w-5 h-5 rounded border-2 flex items-center justify-center
                      ${isSelected 
                        ? 'bg-blue-500 border-blue-500' 
                        : 'bg-white border-gray-300'
                      }
                    `}>
                      {isSelected && (
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="pr-8">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">{section.icon}</span>
                      <h3 className="font-medium text-gray-900">
                        {section.title}
                      </h3>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">
                      {section.description}
                    </p>
                    <p className="text-xs text-gray-500">
                      <span className="font-medium">Business Value:</span> {section.businessValue}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Empty State Message */}
        {isExpanded && selectedSections.length === 0 && (
          <div className="mt-8 text-center py-12 bg-gray-50 rounded-lg">
            <div className="text-gray-400 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No Sections Selected
            </h3>
            <p className="text-gray-600 max-w-md mx-auto">
              Select up to {MAX_SECTIONS} sections from the options above to customize your magazine experience. 
              Each section provides unique content and business value.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}