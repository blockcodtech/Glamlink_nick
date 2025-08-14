import { Filter, X } from "lucide-react";
import { useState } from "react";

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
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"specialty" | "location" | "certification" | "experience">("specialty");

  const certificationLevels = ["Bronze", "Silver", "Gold", "Platinum"];
  const experienceRanges = ["1-3 years", "3-5 years", "5-10 years", "10+ years"];

  const activeFiltersCount = 
    selectedSpecialties.length + 
    selectedLocations.length + 
    selectedCertLevels.length + 
    selectedExperience.length;

  const clearAllFilters = () => {
    selectedSpecialties.forEach(s => toggleSpecialty(s));
    selectedLocations.forEach(l => toggleLocation(l));
    selectedCertLevels.forEach(c => toggleCertLevel(c));
    selectedExperience.forEach(e => toggleExperience(e));
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors relative"
      >
        <Filter className="w-4 h-4" />
        <span>Filters</span>
        {activeFiltersCount > 0 && (
          <span className="absolute -top-2 -right-2 bg-glamlink-teal text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
            {activeFiltersCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50 w-[400px]">
          {/* Filter Tabs */}
          <div className="border-b border-gray-200 flex">
            <button
              onClick={() => setActiveTab("specialty")}
              className={`flex-1 px-4 py-2 text-sm font-medium ${
                activeTab === "specialty" 
                  ? "text-glamlink-teal border-b-2 border-glamlink-teal" 
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Specialty ({selectedSpecialties.length})
            </button>
            <button
              onClick={() => setActiveTab("location")}
              className={`flex-1 px-4 py-2 text-sm font-medium ${
                activeTab === "location" 
                  ? "text-glamlink-teal border-b-2 border-glamlink-teal" 
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Location ({selectedLocations.length})
            </button>
            <button
              onClick={() => setActiveTab("certification")}
              className={`flex-1 px-4 py-2 text-sm font-medium ${
                activeTab === "certification" 
                  ? "text-glamlink-teal border-b-2 border-glamlink-teal" 
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Level ({selectedCertLevels.length})
            </button>
            <button
              onClick={() => setActiveTab("experience")}
              className={`flex-1 px-4 py-2 text-sm font-medium ${
                activeTab === "experience" 
                  ? "text-glamlink-teal border-b-2 border-glamlink-teal" 
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Experience ({selectedExperience.length})
            </button>
          </div>

          {/* Filter Content */}
          <div className="max-h-[300px] overflow-y-auto p-4">
            {activeTab === "specialty" && (
              <div className="space-y-2">
                {uniqueSpecialties.map(specialty => (
                  <label key={specialty} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                    <input
                      type="checkbox"
                      checked={selectedSpecialties.includes(specialty)}
                      onChange={() => toggleSpecialty(specialty)}
                      className="w-4 h-4 text-glamlink-teal border-gray-300 rounded focus:ring-glamlink-teal"
                    />
                    <span className="text-sm">{specialty}</span>
                  </label>
                ))}
              </div>
            )}

            {activeTab === "location" && (
              <div className="space-y-2">
                {uniqueLocations.map(location => (
                  <label key={location} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                    <input
                      type="checkbox"
                      checked={selectedLocations.includes(location)}
                      onChange={() => toggleLocation(location)}
                      className="w-4 h-4 text-glamlink-teal border-gray-300 rounded focus:ring-glamlink-teal"
                    />
                    <span className="text-sm">{location}</span>
                  </label>
                ))}
              </div>
            )}

            {activeTab === "certification" && (
              <div className="space-y-2">
                {certificationLevels.map(level => (
                  <label key={level} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                    <input
                      type="checkbox"
                      checked={selectedCertLevels.includes(level)}
                      onChange={() => toggleCertLevel(level)}
                      className="w-4 h-4 text-glamlink-teal border-gray-300 rounded focus:ring-glamlink-teal"
                    />
                    <span className="text-sm">{level}</span>
                  </label>
                ))}
              </div>
            )}

            {activeTab === "experience" && (
              <div className="space-y-2">
                {experienceRanges.map(range => (
                  <label key={range} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                    <input
                      type="checkbox"
                      checked={selectedExperience.includes(range)}
                      onChange={() => toggleExperience(range)}
                      className="w-4 h-4 text-glamlink-teal border-gray-300 rounded focus:ring-glamlink-teal"
                    />
                    <span className="text-sm">{range}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Clear Filters */}
          {activeFiltersCount > 0 && (
            <div className="border-t border-gray-200 p-3">
              <button
                onClick={clearAllFilters}
                className="w-full flex items-center justify-center gap-2 text-sm text-red-600 hover:text-red-700"
              >
                <X className="w-4 h-4" />
                Clear All Filters
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}