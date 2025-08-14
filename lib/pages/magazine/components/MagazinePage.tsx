'use client';

import { useState, useEffect } from 'react';
import magazineService from '@/lib/services/firebase/magazineService';
import { ExtendedMagazineContent, MagazineSectionId } from '../types';
import TrendingProfiles from './TrendingProfiles';
import NewProducts from './NewProducts';
import ProductHighlights from './ProductHighlights';
import FilterTabs from './FilterTabs';
import { LoadingSpinner } from '@/lib/components/ui';
import { DEFAULT_SECTIONS } from '../config/sections';
import { 
  BeautyLab, 
  UGCSpotlight, 
  BeautyBox,
  GenZTrends,
  AIBeautyAdvisor,
  SustainableBeauty,
  BeautyInvestment,
  LiveCommerce,
  BeautyScience,
  MultiGenerational
} from './sections';

interface MagazinePageProps {
  initialContent?: ExtendedMagazineContent;
}

export default function MagazinePage({ initialContent }: MagazinePageProps) {
  const [content, setContent] = useState<ExtendedMagazineContent | null>(initialContent || null);
  const [isLoading, setIsLoading] = useState(!initialContent);
  const [error, setError] = useState<string | null>(null);
  const [selectedSections, setSelectedSections] = useState<MagazineSectionId[]>(DEFAULT_SECTIONS);

  useEffect(() => {
    // If we have initial content, don't fetch again
    if (initialContent) return;

    const fetchContent = async () => {
      try {
        setIsLoading(true);
        const magazineContent = await magazineService.getMagazineContent();
        setContent(magazineContent);
      } catch (err) {
        setError('Failed to load magazine content');
        console.error('Error loading magazine content:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchContent();
  }, [initialContent]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-20">
          <div className="flex justify-center">
            <LoadingSpinner />
          </div>
        </div>
      </div>
    );
  }

  if (error || !content) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-20">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Unable to load magazine content
            </h2>
            <p className="text-gray-600">
              {error || 'Please try again later'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const renderSection = (sectionId: MagazineSectionId, index: number) => {
    const bgColor = index % 2 === 0 ? 'bg-gray-50' : 'bg-white';
    
    const sectionContent = (() => {
      switch (sectionId) {
        case 'trending-profiles':
          return <TrendingProfiles providers={content.trendingProviders} />;
        case 'new-products':
          return <NewProducts products={content.newProducts} />;
        case 'product-highlights':
          return <ProductHighlights products={content.productHighlights} />;
        case 'beauty-lab':
          return content.clinicalTrials ? <BeautyLab trials={content.clinicalTrials} /> : null;
        case 'ugc-spotlight':
          return content.userContent ? <UGCSpotlight content={content.userContent} /> : null;
        case 'beauty-box':
          return content.beautyBoxes ? <BeautyBox subscriptions={content.beautyBoxes} /> : null;
        case 'gen-z-trends':
          return <GenZTrends />;
        case 'ai-advisor':
          return <AIBeautyAdvisor />;
        case 'sustainable':
          return <SustainableBeauty />;
        case 'investment':
          return <BeautyInvestment />;
        case 'live-commerce':
          return <LiveCommerce />;
        case 'science':
          return <BeautyScience />;
        case 'multi-gen':
          return <MultiGenerational />;
        default:
          return null;
      }
    })();

    if (!sectionContent) return null;

    return (
      <section key={sectionId} className={`py-20 ${bgColor}`}>
        <div className="container mx-auto px-4">
          {sectionContent}
        </div>
      </section>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-grey shadow-sm">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Magazine
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Discover the latest trends, featured professionals, and must-have products 
              in the beauty industry
            </p>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <FilterTabs 
        selectedSections={selectedSections}
        onSectionChange={setSelectedSections}
      />

      {/* Content Sections */}
      {selectedSections.length > 0 ? (
        selectedSections.map((sectionId, index) => renderSection(sectionId, index))
      ) : (
        <div className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center py-16">
              <div className="text-gray-400 mb-6">
                <svg className="w-20 h-20 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-3">
                No Sections Selected
              </h2>
              <p className="text-gray-600 max-w-md mx-auto mb-6">
                Use the filter tabs above to select up to 3 sections you'd like to display. 
                Each section provides unique content tailored to different aspects of the beauty industry.
              </p>
              <button 
                onClick={() => setSelectedSections(DEFAULT_SECTIONS)}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Show default sections
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}