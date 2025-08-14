'use client';

import { useState } from 'react';
import { getSchemasByCategory, sectionSchemas } from '../../config/sectionSchemas';

interface SectionLibraryProps {
  onSelect: (sectionType: string) => void;
  currentType?: string;
}

const categoryIcons = {
  content: '📄',
  commerce: '🛍️',
  social: '👥',
  interactive: '✨',
  editorial: '✏️',
  special: '⭐'
};

const categoryLabels = {
  content: 'Content',
  commerce: 'Commerce',
  social: 'Social',
  interactive: 'Interactive',
  editorial: 'Editorial',
  special: 'Special'
};

export default function SectionLibrary({ onSelect, currentType }: SectionLibraryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Filter sections based on search and category
  const filteredSections = Object.entries(sectionSchemas).filter(([key, schema]) => {
    const matchesSearch = searchTerm === '' || 
      schema.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
      schema.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = !selectedCategory || schema.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  // Group sections by category
  const groupedSections = filteredSections.reduce((acc, [key, schema]) => {
    if (!acc[schema.category]) {
      acc[schema.category] = [];
    }
    acc[schema.category].push({ key, schema });
    return acc;
  }, {} as Record<string, Array<{ key: string; schema: typeof sectionSchemas[string] }>>);

  return (
    <div className="bg-gray-50 rounded-lg p-4">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-2">Section Library</h3>
        
        {/* Search Bar */}
        <div className="relative mb-3">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search sections..."
            className="w-full px-3 py-2 pl-9 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal text-sm"
          />
          <svg className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        
        {/* Category Filters */}
        <div className="flex flex-wrap gap-2 mb-3">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-3 py-1 text-xs rounded-full transition-colors ${
              !selectedCategory
                ? 'bg-glamlink-teal text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            All
          </button>
          {Object.entries(categoryLabels).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setSelectedCategory(key)}
              className={`px-3 py-1 text-xs rounded-full transition-colors flex items-center space-x-1 ${
                selectedCategory === key
                  ? 'bg-glamlink-teal text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              <span>{categoryIcons[key as keyof typeof categoryIcons]}</span>
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>
      
      {/* Section Grid */}
      <div className="max-h-96 overflow-y-auto">
        {Object.entries(groupedSections).map(([category, sections]) => (
          <div key={category} className="mb-4">
            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center">
              <span className="mr-1">{categoryIcons[category as keyof typeof categoryIcons]}</span>
              {categoryLabels[category as keyof typeof categoryLabels]}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {sections.map(({ key, schema }) => (
                <button
                  key={key}
                  onClick={() => onSelect(key)}
                  className={`text-left p-3 bg-white rounded-md border transition-all hover:shadow-md ${
                    currentType === key
                      ? 'border-glamlink-teal bg-glamlink-teal/5'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h5 className="text-sm font-medium text-gray-900">{schema.label}</h5>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">{schema.description}</p>
                    </div>
                    {currentType === key && (
                      <span className="ml-2 text-glamlink-teal">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
        
        {filteredSections.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <p className="text-sm">No sections found matching your criteria.</p>
          </div>
        )}
      </div>
      
      {/* Section Count */}
      <div className="mt-3 pt-3 border-t text-xs text-gray-500 text-center">
        {filteredSections.length} sections available
      </div>
    </div>
  );
}