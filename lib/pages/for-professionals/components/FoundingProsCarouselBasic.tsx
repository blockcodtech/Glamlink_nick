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

export default function FoundingProsCarousel() {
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
    <section className="relative py-20 bg-gradient-to-b from-gray-900 to-gray-800 overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-glamlink-teal to-cyan-500 rounded-full filter blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full filter blur-3xl" />
      </div>

      <div className="container-custom relative z-10">
        {/* Header Section */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            <span className="bg-glamlink-teal px-4 py-2 rounded inline">CREATE. BUILD. DOMINATE.</span>
          </h2>
          <h3 className="text-2xl md:text-3xl font-semibold text-gray-300 mt-8">
            Meet The Founding Pros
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
                      <div className={`relative bg-gray-800/50 backdrop-blur-sm rounded-2xl overflow-hidden transition-all duration-500 ease-in-out ${
                        isCenterCard 
                          ? 'transform -translate-y-4 shadow-2xl shadow-glamlink-teal/30' 
                          : ''
                      }`}>
                        {/* Overlay for lighting effect */}
                        <div className={`absolute inset-0 z-20 pointer-events-none transition-all duration-500 ${
                          isCenterCard 
                            ? 'bg-gradient-to-br from-glamlink-teal/10 to-cyan-500/10' 
                            : 'bg-black/60'
                        }`} />
                        
                        <div className="relative h-80 overflow-hidden">
                          <Image
                            src="/images/cover_1_edited.png"
                            alt={pro.name}
                            fill
                            className="object-cover"
                          />
                          
                          {pro.isFounder && (
                            <div className="absolute top-4 right-4 z-30 bg-gradient-to-r from-glamlink-teal to-cyan-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                              Founder
                            </div>
                          )}
                        </div>

                        <div className="relative z-30 p-6">
                          <h4 className={`text-2xl font-bold mb-2 transition-colors duration-500 ${
                            isCenterCard ? 'text-white' : 'text-gray-400'
                          }`}>
                            {pro.name}
                          </h4>
                          <p className={`mb-1 transition-colors duration-500 ${
                            isCenterCard ? 'text-gray-300' : 'text-gray-500'
                          }`}>
                            {pro.title}
                          </p>
                          <p className={`text-sm transition-colors duration-500 ${
                            isCenterCard ? 'text-gray-400' : 'text-gray-600'
                          }`}>
                            {pro.location}
                          </p>
                        </div>

                        {isCenterCard && (
                          <div className="absolute inset-0 rounded-2xl border border-glamlink-teal/50 transition-opacity duration-500" />
                        )}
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
                  ? "bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 hover:scale-110 cursor-pointer" 
                  : "bg-white/5 backdrop-blur-sm text-white/30 cursor-not-allowed"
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
                  ? "bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 hover:scale-110 cursor-pointer" 
                  : "bg-white/5 backdrop-blur-sm text-white/30 cursor-not-allowed"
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
                        <div className="absolute top-4 right-4 z-20 bg-gradient-to-r from-glamlink-teal to-cyan-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                          Founder
                        </div>
                      )}
                    </div>

                    <div 
                      className="relative bg-gray-800/80 backdrop-blur-sm border border-glamlink-teal/30 p-6 rounded-b-2xl"
                      style={{
                        boxShadow: '0 8px 20px rgba(20, 184, 166, 0.15), 0 0 15px rgba(20, 184, 166, 0.1)'
                      }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-glamlink-teal/10 to-cyan-500/10 rounded-b-2xl"></div>
                      <h4 className="relative text-2xl font-bold text-white mb-2">
                        {pro.name}
                      </h4>
                      <p className="relative text-gray-300 mb-1">{pro.title}</p>
                      <p className="relative text-gray-400 text-sm">{pro.location}</p>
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
                  ? "bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 cursor-pointer" 
                  : "bg-white/5 backdrop-blur-sm text-white/30 cursor-not-allowed"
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
                      : "bg-gray-600 hover:bg-gray-500"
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
                  ? "bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 cursor-pointer" 
                  : "bg-white/5 backdrop-blur-sm text-white/30 cursor-not-allowed"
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