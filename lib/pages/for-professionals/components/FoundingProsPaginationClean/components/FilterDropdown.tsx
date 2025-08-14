"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface FilterDropdownProps {
  selectedSpecialties: string[];
  selectedLocations: string[];
  selectedCertLevels: string[];
  selectedExperience: string[];
  uniqueSpecialties: string[];
  uniqueLocations: string[];
  toggleSpecialty: (specialty: string) => void;
  toggleLocation: (location: string) => void;
  toggleCertLevel: (level: string) => void;
  toggleExperience: (range: string) => void;
}

export default function FilterDropdown({
  selectedSpecialties,
  selectedLocations,
  selectedCertLevels,
  selectedExperience,
  uniqueSpecialties,
  uniqueLocations,
  toggleSpecialty,
  toggleLocation,
  toggleCertLevel,
  toggleExperience,
}: FilterDropdownProps) {
  const [showDropdown, setShowDropdown] = useState(false);
  const experienceRanges = ["1-3 years", "3-5 years", "5-10 years", "10+ years"];
  
  const totalFilters = selectedSpecialties.length + selectedLocations.length + 
                      selectedCertLevels.length + selectedExperience.length;

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 hover:border-glamlink-teal transition-all shadow-sm"
      >
        <span>Filter by</span>
        {totalFilters > 0 && (
          <span className="bg-glamlink-teal text-white text-xs px-2 py-1 rounded-full font-medium">
            {totalFilters}
          </span>
        )}
        <ChevronDown className={`w-4 h-4 transition-transform ${showDropdown ? "rotate-180" : ""}`} />
      </button>
      
      {showDropdown && (
        <div className="absolute top-full mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-xl z-20 max-h-96 overflow-y-auto scrollbar-hide">
          {/* Specialty Filter */}
          <div className="p-4 border-b border-gray-200">
            <h4 className="text-gray-900 font-semibold mb-2">Specialty</h4>
            <div className="space-y-2 max-h-32 overflow-y-auto scrollbar-hide">
              {uniqueSpecialties.map(specialty => (
                <label key={specialty} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedSpecialties.includes(specialty)}
                    onChange={() => toggleSpecialty(specialty)}
                    className="w-4 h-4 rounded border-gray-300 text-glamlink-teal focus:ring-glamlink-teal accent-glamlink-teal"
                  />
                  <span className="text-gray-700 text-sm">{specialty}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Location Filter */}
          <div className="p-4 border-b border-gray-200">
            <h4 className="text-gray-900 font-semibold mb-2">Location</h4>
            <div className="space-y-2 max-h-32 overflow-y-auto scrollbar-hide">
              {uniqueLocations.map(location => (
                <label key={location} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedLocations.includes(location)}
                    onChange={() => toggleLocation(location)}
                    className="w-4 h-4 rounded border-gray-300 text-glamlink-teal focus:ring-glamlink-teal accent-glamlink-teal"
                  />
                  <span className="text-gray-700 text-sm">{location}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Certification Level Filter */}
          <div className="p-4 border-b border-gray-200">
            <h4 className="text-gray-900 font-semibold mb-2">Certification Level</h4>
            <div className="space-y-2">
              {["Bronze", "Silver", "Gold", "Platinum"].map(level => (
                <label key={level} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedCertLevels.includes(level)}
                    onChange={() => toggleCertLevel(level)}
                    className="w-4 h-4 rounded border-gray-300 text-glamlink-teal focus:ring-glamlink-teal accent-glamlink-teal"
                  />
                  <span className="text-gray-700 text-sm">{level}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Experience Filter */}
          <div className="p-4">
            <h4 className="text-gray-900 font-semibold mb-2">Experience</h4>
            <div className="space-y-2">
              {experienceRanges.map(range => (
                <label key={range} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedExperience.includes(range)}
                    onChange={() => toggleExperience(range)}
                    className="w-4 h-4 rounded border-gray-300 text-glamlink-teal focus:ring-glamlink-teal accent-glamlink-teal"
                  />
                  <span className="text-gray-700 text-sm">{range}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}
      
      <style jsx>{`
        .scrollbar-hide {
          -ms-overflow-style: none;  /* IE and Edge */
          scrollbar-width: none;  /* Firefox */
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;  /* Chrome, Safari and Opera */
        }
      `}</style>
    </div>
  );
}