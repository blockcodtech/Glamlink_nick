"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { SortBy, SortDirection } from "../types";

interface SortDropdownProps {
  sortBy: SortBy;
  sortDirection: SortDirection;
  setSortBy: (sortBy: SortBy) => void;
  setSortDirection: (direction: SortDirection) => void;
}

export default function SortDropdown({ 
  sortBy, 
  sortDirection, 
  setSortBy, 
  setSortDirection 
}: SortDropdownProps) {
  const [showDropdown, setShowDropdown] = useState(false);

  const handleSort = (newSortBy: SortBy, newDirection: SortDirection) => {
    console.log(`Sort clicked: ${newSortBy} ${newDirection === 'asc' ? 'A-Z' : 'Z-A'}`);
    setSortBy(newSortBy);
    setSortDirection(newDirection);
    setShowDropdown(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 hover:border-glamlink-teal transition-all shadow-sm"
      >
        <span>Sort: {sortBy === "name" ? "Name" : "Location"} ({sortDirection === "asc" ? "A-Z" : "Z-A"})</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${showDropdown ? "rotate-180" : ""}`} />
      </button>
      
      {showDropdown && (
        <div className="absolute top-full mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-xl z-20">
          <button
            onClick={() => handleSort("name", "asc")}
            className={`w-full px-4 py-2 text-left hover:bg-gray-50 transition-colors ${
              sortBy === "name" && sortDirection === "asc" ? "text-glamlink-teal font-medium" : "text-gray-700"
            }`}
          >
            Name (A-Z)
          </button>
          <button
            onClick={() => handleSort("name", "desc")}
            className={`w-full px-4 py-2 text-left hover:bg-gray-50 transition-colors ${
              sortBy === "name" && sortDirection === "desc" ? "text-glamlink-teal font-medium" : "text-gray-700"
            }`}
          >
            Name (Z-A)
          </button>
          <button
            onClick={() => handleSort("location", "asc")}
            className={`w-full px-4 py-2 text-left hover:bg-gray-50 transition-colors ${
              sortBy === "location" && sortDirection === "asc" ? "text-glamlink-teal font-medium" : "text-gray-700"
            }`}
          >
            Location (A-Z)
          </button>
          <button
            onClick={() => handleSort("location", "desc")}
            className={`w-full px-4 py-2 text-left hover:bg-gray-50 transition-colors ${
              sortBy === "location" && sortDirection === "desc" ? "text-glamlink-teal font-medium" : "text-gray-700"
            }`}
          >
            Location (Z-A)
          </button>
        </div>
      )}
    </div>
  );
}