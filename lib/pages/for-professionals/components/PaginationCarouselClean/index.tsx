"use client";

import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PaginationCarouselCleanProps, FoundingPro, SortBy, SortDirection } from "./types";
import { generateMockPros } from "./mockData";
import SearchBar from "./components/SearchBar";
import SortDropdown from "./components/SortDropdown";
import FilterDropdown from "./components/FilterDropdown";
import PaginationControls from "./components/PaginationControls";

// Feature flags
const ENABLE_DRAG = false; // Set to true to enable drag navigation

export default function PaginationCarouselClean({ 
  cardsPerPage = 6,
}: PaginationCarouselCleanProps) {
  const [allPros] = useState<FoundingPro[]>(generateMockPros());
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState("1");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visibleGroupIndex, setVisibleGroupIndex] = useState(0); // 0 for cards 0-2, 1 for cards 3-5
  const [tabletIndex, setTabletIndex] = useState(0); // Current index for tablet view
  const [tabletGroupIndex, setTabletGroupIndex] = useState(0); // 0: cards 0-1, 1: cards 2-3, 2: cards 4-5
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isTabletTransitioning, setIsTabletTransitioning] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragCurrentX, setDragCurrentX] = useState(0);
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [selectedCertLevels, setSelectedCertLevels] = useState<string[]>([]);
  const [selectedExperience, setSelectedExperience] = useState<string[]>([]);

  // Get unique values for filters
  const uniqueSpecialties = useMemo(() => 
    [...new Set(allPros.map(pro => pro.specialty))].sort(),
    [allPros]
  );
  
  const uniqueLocations = useMemo(() => 
    [...new Set(allPros.map(pro => pro.location))].sort(),
    [allPros]
  );

  // Filter and sort pros
  const filteredAndSortedPros = useMemo(() => {
    let filtered = allPros;

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(pro => 
        pro.name.toLowerCase().includes(query) ||
        pro.specialty.toLowerCase().includes(query) ||
        pro.location.toLowerCase().includes(query)
      );
    }

    // Specialty filter
    if (selectedSpecialties.length > 0) {
      filtered = filtered.filter(pro => selectedSpecialties.includes(pro.specialty));
    }

    // Location filter
    if (selectedLocations.length > 0) {
      filtered = filtered.filter(pro => selectedLocations.includes(pro.location));
    }

    // Certification level filter
    if (selectedCertLevels.length > 0) {
      filtered = filtered.filter(pro => selectedCertLevels.includes(pro.certificationLevel));
    }

    // Experience filter
    if (selectedExperience.length > 0) {
      filtered = filtered.filter(pro => {
        const exp = pro.yearsExperience;
        return selectedExperience.some(range => {
          if (range === "1-3 years") return exp >= 1 && exp <= 3;
          if (range === "3-5 years") return exp > 3 && exp <= 5;
          if (range === "5-10 years") return exp > 5 && exp <= 10;
          if (range === "10+ years") return exp > 10;
          return false;
        });
      });
    }

    // Sort
    const sorted = [...filtered].sort((a, b) => {
      let comparison = 0;
      if (sortBy === "name") {
        comparison = a.name.localeCompare(b.name);
      } else if (sortBy === "location") {
        comparison = a.location.localeCompare(b.location);
      }
      return sortDirection === "asc" ? comparison : -comparison;
    });
    
    return sorted;
  }, [allPros, searchQuery, sortBy, sortDirection, selectedSpecialties, selectedLocations, selectedCertLevels, selectedExperience]);

  const totalPages = Math.ceil(filteredAndSortedPros.length / cardsPerPage);
  
  // Get current page pros
  const currentPagePros = useMemo(() => {
    const start = (currentPage - 1) * cardsPerPage;
    const end = start + cardsPerPage;
    return filteredAndSortedPros.slice(start, end);
  }, [filteredAndSortedPros, currentPage, cardsPerPage]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
    setPageInput("1");
    setCurrentIndex(0);
    setVisibleGroupIndex(0);
    setTabletIndex(0);
    setTabletGroupIndex(0);
  }, [searchQuery, sortBy, sortDirection, selectedSpecialties, selectedLocations, selectedCertLevels, selectedExperience]);

  // Carousel navigation handlers
  const handlePrevious = () => {
    if (isTransitioning || currentIndex <= 0) return;
    
    setIsTransitioning(true);
    
    // Check if we need to shift the carousel
    if (currentIndex === 3) {
      // Moving from the 4th card (index 3) back to 3rd card (index 2)
      // Shift carousel back to show cards 0-2
      setVisibleGroupIndex(0);
      setCurrentIndex(2);
    } else {
      // Just move to the previous card without shifting
      setCurrentIndex((prev) => prev - 1);
    }
    
    setTimeout(() => {
      setIsTransitioning(false);
    }, 500);
  };

  const handleNext = () => {
    if (isTransitioning || currentIndex >= currentPagePros.length - 1) return;
    
    setIsTransitioning(true);
    
    // Check if we need to shift the carousel
    if (currentIndex === 2 && currentPagePros.length > 3) {
      // Moving from the 3rd card (index 2) to 4th card (index 3)
      // Shift carousel to show cards 3-5
      setVisibleGroupIndex(1);
      setCurrentIndex(3);
    } else {
      // Just move to the next card without shifting
      setCurrentIndex((prev) => prev + 1);
    }
    
    setTimeout(() => {
      setIsTransitioning(false);
    }, 500);
  };

  // Page input handlers
  const handlePageInputChange = (value: string) => {
    setPageInput(value);
    const pageNum = parseInt(value);
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
      setCurrentPage(pageNum);
      setCurrentIndex(0); // Reset carousel to first item of new page
      setVisibleGroupIndex(0); // Reset to show first group
    }
  };

  const handlePageInputBlur = () => {
    const pageNum = parseInt(pageInput);
    if (isNaN(pageNum) || pageNum < 1 || pageNum > totalPages) {
      setPageInput(currentPage.toString());
    }
  };

  // Tablet navigation handlers
  const handleTabletPrevious = () => {
    if (isTabletTransitioning || tabletIndex <= 0) return;
    
    setIsTabletTransitioning(true);
    
    // Check if we need to shift the carousel
    if (tabletIndex === 2) {
      // Moving from card 2 back to card 1
      // Shift carousel back to show cards 0-1
      setTabletGroupIndex(0);
      setTabletIndex(1);
    } else if (tabletIndex === 4) {
      // Moving from card 4 back to card 3
      // Shift carousel back to show cards 2-3
      setTabletGroupIndex(1);
      setTabletIndex(3);
    } else {
      // Just move to the previous card without shifting
      setTabletIndex((prev) => prev - 1);
    }
    
    setTimeout(() => {
      setIsTabletTransitioning(false);
    }, 500);
  };

  const handleTabletNext = () => {
    if (isTabletTransitioning || tabletIndex >= currentPagePros.length - 1) return;
    
    setIsTabletTransitioning(true);
    
    // Check if we need to shift the carousel
    if (tabletIndex === 1 && currentPagePros.length > 2) {
      // Moving from card 1 to card 2
      // Shift carousel to show cards 2-3
      setTabletGroupIndex(1);
      setTabletIndex(2);
    } else if (tabletIndex === 3 && currentPagePros.length > 4) {
      // Moving from card 3 to card 4
      // Shift carousel to show cards 4-5
      setTabletGroupIndex(2);
      setTabletIndex(4);
    } else {
      // Just move to the next card without shifting
      setTabletIndex((prev) => prev + 1);
    }
    
    setTimeout(() => {
      setIsTabletTransitioning(false);
    }, 500);
  };

  // Navigation states
  const canGoPrevious = currentIndex > 0;
  const canGoNext = currentIndex < currentPagePros.length - 1;
  const canTabletGoPrevious = tabletIndex > 0;
  const canTabletGoNext = tabletIndex < currentPagePros.length - 1;

  // Drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStartX(e.clientX);
    setDragCurrentX(e.clientX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    
    const currentX = e.clientX;
    setDragCurrentX(currentX);
    
    const dragDistance = currentX - dragStartX;
    const threshold = 172;
    
    if (dragDistance > threshold && canGoPrevious) {
      handlePrevious();
      setDragStartX(currentX);
    } else if (dragDistance < -threshold && canGoNext) {
      handleNext();
      setDragStartX(currentX);
    }
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const getDragOffset = () => {
    if (!isDragging) return 0;
    return dragCurrentX - dragStartX;
  };

  // Filter toggle functions
  const toggleSpecialty = (specialty: string) => {
    setSelectedSpecialties(prev =>
      prev.includes(specialty)
        ? prev.filter(s => s !== specialty)
        : [...prev, specialty]
    );
  };

  const toggleLocation = (location: string) => {
    setSelectedLocations(prev =>
      prev.includes(location)
        ? prev.filter(l => l !== location)
        : [...prev, location]
    );
  };

  const toggleCertLevel = (level: string) => {
    setSelectedCertLevels(prev =>
      prev.includes(level)
        ? prev.filter(l => l !== level)
        : [...prev, level]
    );
  };

  const toggleExperience = (range: string) => {
    setSelectedExperience(prev =>
      prev.includes(range)
        ? prev.filter(r => r !== range)
        : [...prev, range]
    );
  };

  return (
    <section className="relative py-20 bg-white overflow">
      <div className="container-custom relative z-10">
        {/* Header Section */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            <span className="text-glamlink-teal">CREATE. BUILD. DOMINATE.</span>
          </h2>
          <h3 className="text-2xl md:text-3xl font-semibold text-gray-700 mt-8">
            Meet The Founding Pros
          </h3>
        </div>

        {/* Filters and Search */}
        <div className="mb-8 flex flex-wrap gap-4 items-center justify-center">
          <SortDropdown 
            sortBy={sortBy} 
            sortDirection={sortDirection}
            setSortBy={setSortBy}
            setSortDirection={setSortDirection}
          />
          <FilterDropdown
            selectedSpecialties={selectedSpecialties}
            selectedLocations={selectedLocations}
            selectedCertLevels={selectedCertLevels}
            selectedExperience={selectedExperience}
            uniqueSpecialties={uniqueSpecialties}
            uniqueLocations={uniqueLocations}
            toggleSpecialty={toggleSpecialty}
            toggleLocation={toggleLocation}
            toggleCertLevel={toggleCertLevel}
            toggleExperience={toggleExperience}
          />
          <SearchBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
        </div>

        {/* Results count */}
        <div className="text-center mb-6">
          <p className="text-gray-600">
            Showing {currentPagePros.length} of {filteredAndSortedPros.length} professionals
            {searchQuery && ` matching "${searchQuery}"`}
          </p>
        </div>

        {/* Desktop Carousel Container - xl and above */}
        <div 
          className="hidden xl:block relative max-w-6xl mx-auto"
          {...(ENABLE_DRAG ? {
            onMouseDown: handleMouseDown,
            onMouseMove: handleMouseMove,
            onMouseUp: handleMouseUp,
            onMouseLeave: handleMouseLeave,
            style: { 
              cursor: isDragging ? 'grabbing' : 'grab',
              userSelect: isDragging ? 'none' : 'auto'
            }
          } : {})}
        >
          <div className="mx-auto px-8 pt-12 pb-2 xl:max-w-[1080px]">
            {/* 3-Card Viewport - show exactly 3 cards */}
            <div className="relative overflow-hidden -mt-4">
              <div 
                className={`flex gap-6 pt-4 ${
                  ENABLE_DRAG && isDragging 
                    ? '' 
                    : 'transition-transform duration-500 ease-in-out'
                }`}
                style={{
                  transform: visibleGroupIndex === 0 
                    ? 'translateX(0)' 
                    : typeof window !== 'undefined' && window.innerWidth >= 1280
                      ? `translateX(-${visibleGroupIndex * 1032}px)` // xl: fixed cards (3 * 320px + 2 * 24px)
                      : `translateX(calc(-100% - 24px))` // md-lg: responsive cards
                }}
              >
                {/* Current page professional cards */}
                {currentPagePros.map((pro, index) => {
                  const isCenterCard = index === currentIndex;
                  
                  return (
                    <div key={`carousel-${pro.id}`} className="w-full md:w-[calc((100%-48px)/3)] xl:w-80 flex-shrink-0">
                      <div className={`relative bg-white rounded-2xl overflow transition-all duration-500 ease-in-out ${
                        isCenterCard 
                          ? 'transform -translate-y-4 shadow-2xl border-2 border-glamlink-teal' 
                          : 'shadow-md border border-gray-200'
                      }`}>
                        <div className="relative h-80 overflow">
                          <Image
                            src="/images/cover_1_edited.png"
                            alt={pro.name}
                            fill
                            className="object-cover"
                          />
                          
                          {pro.isFounder && (
                            <div className="absolute top-4 right-4 z-30 bg-glamlink-teal text-white px-3 py-1 rounded-full text-sm font-semibold shadow-lg">
                              Founder
                            </div>
                          )}
                          
                          <div className="absolute bottom-4 left-4 z-30">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${
                              pro.certificationLevel === 'Platinum' ? 'bg-purple-600 text-white' :
                              pro.certificationLevel === 'Gold' ? 'bg-yellow-500 text-white' :
                              pro.certificationLevel === 'Silver' ? 'bg-gray-400 text-white' :
                              'bg-orange-600 text-white'
                            }`}>
                              {pro.certificationLevel}
                            </span>
                          </div>
                        </div>

                        <div className="relative z-30 p-6">
                          <h4 className={`text-2xl font-bold mb-2 transition-colors duration-500 ${
                            isCenterCard ? 'text-gray-900' : 'text-gray-700'
                          }`}>
                            {pro.name}
                          </h4>
                          <p className={`mb-1 transition-colors duration-500 ${
                            isCenterCard ? 'text-gray-700' : 'text-gray-600'
                          }`}>
                            {pro.title}
                          </p>
                          <p className={`text-sm transition-colors duration-500 ${
                            isCenterCard ? 'text-glamlink-teal font-medium' : 'text-gray-500'
                          }`}>
                            {pro.location} • {pro.yearsExperience} years exp.
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
                
                {/* Add empty cards to ensure we always have at least 6 slots for proper shifting */}
                {currentPagePros.length < 6 && Array.from({ length: 6 - currentPagePros.length }).map((_, i) => (
                  <div key={`empty-${i}`} className="w-full md:w-[calc((100%-48px)/3)] xl:w-80 flex-shrink-0"></div>
                ))}
              </div>
            </div>
          </div>

          {/* Carousel Navigation Buttons */}
          <div className="flex justify-center items-center gap-2 mt-8">
            <button
              onClick={handlePrevious}
              disabled={!canGoPrevious}
              className={`${
                canGoPrevious 
                  ? "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 hover:scale-110 cursor-pointer shadow-sm" 
                  : "bg-gray-100 text-gray-400 cursor-not-allowed"
              } p-3 rounded-full transition-all duration-300`}
              aria-label="Previous card"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={handleNext}
              disabled={!canGoNext}
              className={`${
                canGoNext 
                  ? "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 hover:scale-110 cursor-pointer shadow-sm" 
                  : "bg-gray-100 text-gray-400 cursor-not-allowed"
              } p-3 rounded-full transition-all duration-300`}
              aria-label="Next card"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Page Navigation Controls */}
          {totalPages > 1 && (
            <div className="mt-8 pt-4 border-t border-gray-200">
              <PaginationControls
                currentPage={currentPage}
                totalPages={totalPages}
                pageInput={pageInput}
                setCurrentPage={(page) => {
                  setCurrentPage(page);
                  setCurrentIndex(0); // Reset carousel when changing pages
                  setVisibleGroupIndex(0); // Reset to show first group
                }}
                setPageInput={setPageInput}
                handlePageInputChange={handlePageInputChange}
                handlePageInputBlur={handlePageInputBlur}
              />
            </div>
          )}
        </div>

        {/* Tablet Carousel - md to lg */}
        <div className="hidden md:block xl:hidden relative max-w-4xl mx-auto">
          <div className="mx-auto px-8 pt-12 pb-2">
            {/* 2-Card Viewport - show exactly 2 cards */}
            <div className="relative overflow-hidden -mt-4">
              <div 
                className="flex gap-6 pt-4 transition-transform duration-500 ease-in-out"
                style={{
                  transform: tabletGroupIndex === 0 
                    ? 'translateX(0)' 
                    : `translateX(calc(-${tabletGroupIndex * 100}% - ${tabletGroupIndex * 24}px))`
                }}
              >
                {/* Current page professional cards */}
                {currentPagePros.map((pro, index) => {
                  const isActiveCard = index === tabletIndex;
                  
                  return (
                    <div key={`tablet-${pro.id}`} className="w-[calc((100%-24px)/2)] flex-shrink-0">
                      <div className={`relative bg-white rounded-2xl overflow transition-all duration-500 ease-in-out ${
                        isActiveCard 
                          ? 'transform -translate-y-4 shadow-2xl border-2 border-glamlink-teal' 
                          : 'shadow-md border border-gray-200'
                      }`}>
                        <div className="relative h-80 overflow">
                          <Image
                            src="/images/cover_1_edited.png"
                            alt={pro.name}
                            fill
                            className="object-cover"
                          />
                          
                          {pro.isFounder && (
                            <div className="absolute top-4 right-4 z-30 bg-glamlink-teal text-white px-3 py-1 rounded-full text-sm font-semibold shadow-lg">
                              Founder
                            </div>
                          )}
                          
                          <div className="absolute bottom-4 left-4 z-30">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${
                              pro.certificationLevel === 'Platinum' ? 'bg-purple-600 text-white' :
                              pro.certificationLevel === 'Gold' ? 'bg-yellow-500 text-white' :
                              pro.certificationLevel === 'Silver' ? 'bg-gray-400 text-white' :
                              'bg-orange-600 text-white'
                            }`}>
                              {pro.certificationLevel}
                            </span>
                          </div>
                        </div>

                        <div className="relative z-30 p-6">
                          <h4 className={`text-2xl font-bold mb-2 transition-colors duration-500 ${
                            isActiveCard ? 'text-gray-900' : 'text-gray-700'
                          }`}>
                            {pro.name}
                          </h4>
                          <p className={`mb-1 transition-colors duration-500 ${
                            isActiveCard ? 'text-gray-700' : 'text-gray-600'
                          }`}>
                            {pro.title}
                          </p>
                          <p className={`text-sm transition-colors duration-500 ${
                            isActiveCard ? 'text-glamlink-teal font-medium' : 'text-gray-500'
                          }`}>
                            {pro.location} • {pro.yearsExperience} years exp.
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
                
                {/* Add empty cards to ensure we always have at least 6 slots for proper shifting */}
                {currentPagePros.length < 6 && Array.from({ length: 6 - currentPagePros.length }).map((_, i) => (
                  <div key={`tablet-empty-${i}`} className="w-[calc((100%-24px)/2)] flex-shrink-0"></div>
                ))}
              </div>
            </div>
          </div>

          {/* Tablet Carousel Navigation Buttons */}
          <div className="flex justify-center items-center gap-2 mt-8">
            <button
              onClick={handleTabletPrevious}
              disabled={!canTabletGoPrevious}
              className={`${
                canTabletGoPrevious 
                  ? "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 hover:scale-110 cursor-pointer shadow-sm" 
                  : "bg-gray-100 text-gray-400 cursor-not-allowed"
              } p-3 rounded-full transition-all duration-300`}
              aria-label="Previous card"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={handleTabletNext}
              disabled={!canTabletGoNext}
              className={`${
                canTabletGoNext 
                  ? "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 hover:scale-110 cursor-pointer shadow-sm" 
                  : "bg-gray-100 text-gray-400 cursor-not-allowed"
              } p-3 rounded-full transition-all duration-300`}
              aria-label="Next card"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Tablet Page Navigation Controls */}
          {totalPages > 1 && (
            <div className="mt-8 pt-4 border-t border-gray-200">
              <PaginationControls
                currentPage={currentPage}
                totalPages={totalPages}
                pageInput={pageInput}
                setCurrentPage={(page) => {
                  setCurrentPage(page);
                  setTabletIndex(0); // Reset carousel when changing pages
                  setTabletGroupIndex(0); // Reset to show first group
                }}
                setPageInput={setPageInput}
                handlePageInputChange={handlePageInputChange}
                handlePageInputBlur={handlePageInputBlur}
              />
            </div>
          )}
        </div>

        {/* Mobile Carousel */}
        <div className="md:hidden relative">
          <div className="overflow">
            <div 
              className="flex transition-transform duration-500 ease-in-out"
              style={{
                transform: `translateX(-${currentIndex * 100}%)`,
              }}
            >
              {currentPagePros.map((pro) => (
                <div
                  key={`mobile-${pro.id}`}
                  className="w-full flex-shrink-0 px-4"
                >
                  <div className="relative">
                    <div className="relative h-80 overflow rounded-t-2xl">
                      <Image
                        src="/images/cover_1_edited.png"
                        alt={pro.name}
                        fill
                        className="object-cover"
                      />
                      
                      {pro.isFounder && (
                        <div className="absolute top-4 right-4 z-20 bg-glamlink-teal text-white px-3 py-1 rounded-full text-sm font-semibold shadow-lg">
                          Founder
                        </div>
                      )}
                      
                      <div className="absolute bottom-4 left-4 z-20">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          pro.certificationLevel === 'Platinum' ? 'bg-purple-600 text-white' :
                          pro.certificationLevel === 'Gold' ? 'bg-yellow-500 text-white' :
                          pro.certificationLevel === 'Silver' ? 'bg-gray-400 text-white' :
                          'bg-orange-600 text-white'
                        }`}>
                          {pro.certificationLevel}
                        </span>
                      </div>
                    </div>

                    <div 
                      className="relative bg-white border-2 border-glamlink-teal p-6 rounded-b-2xl shadow-lg"
                    >
                      <h4 className="relative text-2xl font-bold text-gray-900 mb-2">
                        {pro.name}
                      </h4>
                      <p className="relative text-gray-700 mb-1">{pro.title}</p>
                      <p className="relative text-glamlink-teal text-sm font-medium">
                        {pro.location} • {pro.yearsExperience} years exp.
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile Navigation - Centered Below */}
          <div className="flex justify-center items-center gap-2 mt-6">
            <button
              onClick={handlePrevious}
              disabled={!canGoPrevious}
              className={`${
                canGoPrevious 
                  ? "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 cursor-pointer shadow-sm" 
                  : "bg-gray-100 text-gray-400 cursor-not-allowed"
              } p-2 rounded-full transition-all duration-300`}
              aria-label="Previous"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleNext}
              disabled={!canGoNext}
              className={`${
                canGoNext 
                  ? "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 cursor-pointer shadow-sm" 
                  : "bg-gray-100 text-gray-400 cursor-not-allowed"
              } p-2 rounded-full transition-all duration-300`}
              aria-label="Next"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          
          {/* Mobile Page Navigation Controls */}
          {totalPages > 1 && (
            <div className="mt-6 pt-4 border-t border-gray-200">
              <PaginationControls
                currentPage={currentPage}
                totalPages={totalPages}
                pageInput={pageInput}
                setCurrentPage={(page) => {
                  setCurrentPage(page);
                  setCurrentIndex(0); // Reset carousel when changing pages
                  setVisibleGroupIndex(0); // Reset to show first group
                }}
                setPageInput={setPageInput}
                handlePageInputChange={handlePageInputChange}
                handlePageInputBlur={handlePageInputBlur}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}