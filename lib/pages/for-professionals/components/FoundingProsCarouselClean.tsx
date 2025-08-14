"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Feature flags
const ENABLE_DRAG = false; // Set to true to enable drag navigation

interface FoundingPro {
  name: string;
  title: string;
  specialty: string;
  location: string;
  isFounder?: boolean;
}

const foundingPros: FoundingPro[] = [
  {
    name: "Melanie",
    title: "Founder Of Glamlink",
    specialty: "Founder Of Glamlink",
    location: "Las Vegas",
    isFounder: true,
  },
  {
    name: "Marie",
    title: "Professional Skincare Founder",
    specialty: "Professional Skincare",
    location: "Las Vegas",
  },
  {
    name: "Jackie",
    title: "Lymphatic Detox Specialist",
    specialty: "Lymphatic Detox",
    location: "Las Vegas",
  },
  {
    name: "Trang",
    title: "Nail Technician",
    specialty: "Nail Art & Design",
    location: "Las Vegas",
  },
  {
    name: "Kassandra",
    title: "Medspa",
    specialty: "Medical Aesthetics",
    location: "Las Vegas",
  },
];

export default function FoundingProsCarouselClean() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragCurrentX, setDragCurrentX] = useState(0);

  const handlePrevious = () => {
    if (isTransitioning || currentIndex <= 0) return;
    
    setIsTransitioning(true);
    setCurrentIndex((prev) => prev - 1);
    
    // Clear transitioning state after animation completes
    setTimeout(() => {
      setIsTransitioning(false);
    }, 500);
  };

  const handleNext = () => {
    if (isTransitioning || currentIndex >= foundingPros.length - 1) return;
    
    setIsTransitioning(true);
    setCurrentIndex((prev) => prev + 1);
    
    // Clear transitioning state after animation completes
    setTimeout(() => {
      setIsTransitioning(false);
    }, 500);
  };

  // Navigation states for 5 total positions (0-4)
  const canGoPrevious = currentIndex > 0;
  const canGoNext = currentIndex < foundingPros.length - 1;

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
    
    // Check for threshold crossing for real-time navigation
    const dragDistance = currentX - dragStartX;
    const threshold = 172; // 50% of card width (344/2)
    
    if (dragDistance > threshold && canGoPrevious) {
      // Dragged right enough to go to previous
      handlePrevious();
      setDragStartX(currentX); // Reset drag start for next threshold
    } else if (dragDistance < -threshold && canGoNext) {
      // Dragged left enough to go to next
      handleNext();
      setDragStartX(currentX); // Reset drag start for next threshold
    }
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  // Calculate real-time drag offset
  const getDragOffset = () => {
    if (!isDragging) return 0;
    return dragCurrentX - dragStartX;
  };

  return (
    <section className="relative py-20 bg-white overflow-hidden">
      <div className="container-custom relative z-10">
        {/* Header Section */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            <span className="text-glamlink-teal">SPOTLIGHT PROFESSIONALS</span>
          </h2>
          <h3 className="text-2xl md:text-3xl font-semibold text-gray-700 mt-8">
            Featured Beauty Experts
          </h3>
        </div>

        {/* Desktop Carousel Container */}
        <div 
          className="hidden md:block relative max-w-6xl mx-auto"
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
          <div className="mx-8 pt-8 pb-2">
            {/* 3-Card Viewport */}
            <div className="overflow">
              <div 
                className={`flex gap-6 ${
                  ENABLE_DRAG && isDragging 
                    ? '' 
                    : 'transition-transform duration-500 ease-in-out'
                }`}
                style={{
                  transform: `translateX(-${
                    ENABLE_DRAG 
                      ? (currentIndex * 344) - getDragOffset()
                      : currentIndex * 344
                  }px)`
                }}
              >
                {/* Empty space at start - hidden below lg */}
                <div className="w-80 flex-shrink-0 hidden lg:block"></div>
                
                {/* All professional cards */}
                {foundingPros.map((pro, index) => {
                  const isCenterCard = index === currentIndex;
                  
                  return (
                    <div key={`carousel-${pro.name}-${index}`} className="w-80 flex-shrink-0">
                      <div className={`relative bg-white rounded-2xl overflow-hidden transition-all duration-500 ease-in-out ${
                        isCenterCard 
                          ? 'transform -translate-y-4 shadow-2xl border-2 border-glamlink-teal' 
                          : 'shadow-md border border-gray-200'
                      }`}>
                        <div className="relative h-80 overflow-hidden">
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
                            {pro.location}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
                
                {/* Empty space at end */}
                <div className="w-80 flex-shrink-0"></div>
              </div>
            </div>
          </div>

          {/* Navigation Buttons - Centered Below */}
          <div className="flex justify-center items-center gap-2 mt-8">
            <button
              onClick={handlePrevious}
              disabled={!canGoPrevious}
              className={`${
                canGoPrevious 
                  ? "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 hover:scale-110 cursor-pointer shadow-sm" 
                  : "bg-gray-100 text-gray-400 cursor-not-allowed"
              } p-3 rounded-full transition-all duration-300`}
              aria-label="Previous"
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
              aria-label="Next"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Mobile Carousel */}
        <div className="md:hidden relative">
          <div className="overflow-hidden">
            <div 
              className="flex transition-transform duration-500 ease-in-out"
              style={{
                transform: `translateX(-${currentIndex * 100}%)`,
              }}
            >
              {foundingPros.map((pro, idx) => (
                <div
                  key={`mobile-${pro.name}-${idx}`}
                  className="w-full flex-shrink-0 px-4"
                >
                  <div className="relative">
                    <div className="relative h-80 overflow-hidden rounded-t-2xl">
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
                    </div>

                    <div 
                      className="relative bg-white border-2 border-glamlink-teal p-6 rounded-b-2xl shadow-lg"
                    >
                      <h4 className="relative text-2xl font-bold text-gray-900 mb-2">
                        {pro.name}
                      </h4>
                      <p className="relative text-gray-700 mb-1">{pro.title}</p>
                      <p className="relative text-glamlink-teal text-sm font-medium">{pro.location}</p>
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
            
            {/* Dots indicator */}
            <div className="flex space-x-2 mx-4">
              {foundingPros.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    index === currentIndex
                      ? "bg-glamlink-teal w-6"
                      : "bg-gray-400 hover:bg-gray-500"
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
            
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
        </div>
      </div>
    </section>
  );
}