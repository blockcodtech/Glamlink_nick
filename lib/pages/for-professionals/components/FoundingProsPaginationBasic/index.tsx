"use client";

import { useState, useMemo, useEffect } from "react";
import { FoundingProsPaginationProps, FoundingPro, SortBy, SortDirection } from "./types";
import { generateMockPros } from "./mockData";
import SearchBar from "./components/SearchBar";
import SortDropdown from "./components/SortDropdown";
import FilterDropdown from "./components/FilterDropdown";
import ProCard from "./components/ProCard";
import PaginationControls from "./components/PaginationControls";

export default function FoundingProsPagination({ 
  cardsPerPage: defaultCardsPerPage = 6,
  cardsPerRow = 3 
}: FoundingProsPaginationProps) {
  const [allPros] = useState<FoundingPro[]>(generateMockPros());
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState("1");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  
  // Responsive cards per page
  const [cardsPerPage, setCardsPerPage] = useState(defaultCardsPerPage);
  
  useEffect(() => {
    const handleResize = () => {
      // Show 3 cards on mobile (< 768px), 6 cards on desktop
      setCardsPerPage(window.innerWidth < 768 ? 3 : defaultCardsPerPage);
    };
    
    // Set initial value
    handleResize();
    
    // Add event listener
    window.addEventListener('resize', handleResize);
    
    // Cleanup
    return () => window.removeEventListener('resize', handleResize);
  }, [defaultCardsPerPage]);
  
  // Filter states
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
    console.log('=== FILTERING AND SORTING ===');
    console.log('Search query:', searchQuery);
    console.log('Sort by:', sortBy, 'Direction:', sortDirection);
    console.log('Selected filters:', {
      specialties: selectedSpecialties,
      locations: selectedLocations,
      certLevels: selectedCertLevels,
      experience: selectedExperience
    });
    
    let filtered = allPros;

    // Search filter - search across name, specialty, and location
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

    // Sort with direction - create new array to avoid mutation
    const sorted = [...filtered].sort((a, b) => {
      let comparison = 0;
      if (sortBy === "name") {
        comparison = a.name.localeCompare(b.name);
      } else if (sortBy === "location") {
        comparison = a.location.localeCompare(b.location);
      }
      return sortDirection === "asc" ? comparison : -comparison;
    });
    
    console.log('Filtered count:', filtered.length);
    console.log('First few results:', sorted.slice(0, 3).map(p => ({ name: p.name, location: p.location })));
    
    return sorted;
  }, [allPros, searchQuery, sortBy, sortDirection, selectedSpecialties, selectedLocations, selectedCertLevels, selectedExperience]);

  const totalPages = Math.ceil(filteredAndSortedPros.length / cardsPerPage);
  
  // Get current page pros
  const currentPros = useMemo(() => {
    const start = (currentPage - 1) * cardsPerPage;
    const end = start + cardsPerPage;
    const pagePros = filteredAndSortedPros.slice(start, end);
    console.log('Current page pros:', pagePros.map(p => ({ id: p.id, name: p.name })));
    return pagePros;
  }, [filteredAndSortedPros, currentPage, cardsPerPage]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
    setPageInput("1");
  }, [searchQuery, sortBy, sortDirection, selectedSpecialties, selectedLocations, selectedCertLevels, selectedExperience]);

  // Handle page adjustment when cards per page changes
  useEffect(() => {
    const newTotalPages = Math.ceil(filteredAndSortedPros.length / cardsPerPage);
    if (currentPage > newTotalPages && newTotalPages > 0) {
      setCurrentPage(newTotalPages);
      setPageInput(newTotalPages.toString());
    }
  }, [cardsPerPage, filteredAndSortedPros.length, currentPage]);

  // Debug state changes
  useEffect(() => {
    console.log('=== STATE CHANGED ===');
    console.log('Sort state:', { sortBy, sortDirection });
    console.log('Total pros:', allPros.length);
    console.log('Filtered pros:', filteredAndSortedPros.length);
  }, [sortBy, sortDirection, allPros.length, filteredAndSortedPros.length]);

  const handlePageInputChange = (value: string) => {
    setPageInput(value);
    const pageNum = parseInt(value);
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
      setCurrentPage(pageNum);
    }
  };

  const handlePageInputBlur = () => {
    const pageNum = parseInt(pageInput);
    if (isNaN(pageNum) || pageNum < 1 || pageNum > totalPages) {
      setPageInput(currentPage.toString());
    }
  };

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

  // Dynamic grid classes based on cardsPerRow
  const getGridCols = () => {
    switch (cardsPerRow) {
      case 3: return "lg:grid-cols-3";
      case 4: return "lg:grid-cols-4";
      case 5: return "lg:grid-cols-5";
      default: return "lg:grid-cols-3";
    }
  };

  return (
    <section className="relative py-20 bg-gradient-to-b from-gray-900 to-gray-800">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-glamlink-teal to-cyan-500 rounded-full filter blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full filter blur-3xl" />
      </div>

      <div className="container-custom relative z-10">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            <span className="bg-glamlink-teal px-4 py-2 rounded inline">CREATE. BUILD. DOMINATE.</span>
          </h2>
          <h3 className="text-2xl md:text-3xl font-semibold text-gray-300 mt-8">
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

        {/* Grid of professionals */}
        <div className={`grid grid-cols-1 md:grid-cols-2 ${getGridCols()} gap-6 mb-12`}>
          {currentPros.map((pro) => (
            <ProCard key={pro.id} pro={pro} />
          ))}
        </div>

        {/* Pagination */}
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          pageInput={pageInput}
          setCurrentPage={setCurrentPage}
          setPageInput={setPageInput}
          handlePageInputChange={handlePageInputChange}
          handlePageInputBlur={handlePageInputBlur}
        />

        {/* Bottom Section */}
        <div className="max-w-4xl mx-auto text-center mt-16">
          <h3 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Turn Your Passion Into Power
          </h3>
          <p className="text-lg md:text-xl text-gray-300 leading-relaxed">
            From viral content to e-commerce, Glamlink is where beauty meets technology. 
            With AI-driven discovery on the horizon, this is your chance to claim your space, 
            get discovered and thrive.
          </p>
        </div>
      </div>
    </section>
  );
}