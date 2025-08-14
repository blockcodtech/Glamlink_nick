'use client';

import { useState, useRef, useEffect, CSSProperties } from 'react';

interface DraggableTextOverlayProps {
  id: string;
  text: string;
  initialPosition: { top?: string; left?: string; width?: string; textAlign?: string };
  onPositionChange: (position: { top: string; left: string; width?: string; textAlign?: string }) => void;
  style?: CSSProperties;
  centered?: boolean;
}

export default function DraggableTextOverlay({
  id,
  text,
  initialPosition,
  onPositionChange,
  style = {},
  centered = false
}: DraggableTextOverlayProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({
    top: initialPosition.top || '50%',
    left: initialPosition.left || '50%'
  });
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const elementRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  
  // Track the current textAlign separately to ensure reactivity
  const currentTextAlign = initialPosition.textAlign || (centered ? 'center' : 'left');

  useEffect(() => {
    // Find the parent container (the cover image container)
    if (elementRef.current) {
      containerRef.current = elementRef.current.parentElement as HTMLDivElement;
    }
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    setIsDragging(true);
    setDragStart({
      x: e.clientX,
      y: e.clientY
    });
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging || !containerRef.current) return;

    const container = containerRef.current;
    const containerRect = container.getBoundingClientRect();
    
    // Calculate new position based on mouse movement
    const deltaX = e.clientX - dragStart.x;
    const deltaY = e.clientY - dragStart.y;
    
    // Convert current percentage position to pixels
    const currentTopPercent = parseFloat(position.top);
    const currentLeftPercent = parseFloat(position.left);
    const currentTopPx = (currentTopPercent / 100) * containerRect.height;
    const currentLeftPx = (currentLeftPercent / 100) * containerRect.width;
    
    // Calculate new position in pixels
    let newTopPx = currentTopPx + deltaY;
    let newLeftPx = currentLeftPx + deltaX;
    
    // Constrain within container bounds
    newTopPx = Math.max(0, Math.min(containerRect.height, newTopPx));
    newLeftPx = Math.max(0, Math.min(containerRect.width, newLeftPx));
    
    // Convert back to percentages
    const newTopPercent = (newTopPx / containerRect.height) * 100;
    const newLeftPercent = (newLeftPx / containerRect.width) * 100;
    
    const newPosition = {
      top: `${newTopPercent.toFixed(1)}%`,
      left: `${newLeftPercent.toFixed(1)}%`
    };
    
    setPosition(newPosition);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => {
    if (isDragging) {
      setIsDragging(false);
      // Preserve width and textAlign when updating position
      onPositionChange({
        ...position,
        width: initialPosition.width,
        textAlign: initialPosition.textAlign
      });
    }
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragStart, position]);

  // Update position when initial position changes (e.g., switching breakpoints)
  useEffect(() => {
    setPosition({
      top: initialPosition.top || '50%',
      left: initialPosition.left || '50%'
    });
  }, [initialPosition.top, initialPosition.left]);

  if (!text) return null;

  return (
    <div
      ref={elementRef}
      className={`absolute cursor-move select-none`}
      style={{
        ...position,
        width: initialPosition.width,
        zIndex: isDragging ? 1000 : 10,
        outline: isDragging ? '2px dashed rgba(255, 255, 255, 0.8)' : undefined,
        outlineOffset: '4px',
      }}
      onMouseDown={handleMouseDown}
    >
      <div
        style={{
          ...style,
          textAlign: currentTextAlign as any,
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        {text}
      </div>
      
      {/* Position indicator */}
      {isDragging && (
        <div
          className="absolute -top-8 left-0 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded whitespace-nowrap"
          style={{ pointerEvents: 'none' }}
        >
          Top: {position.top}, Left: {position.left}
        </div>
      )}
      
      {/* Drag handle indicator */}
      <div
        className="absolute -top-2 -left-2 w-4 h-4 bg-white border-2 border-glamlink-teal rounded-full opacity-75"
        style={{ display: isDragging ? 'block' : 'none' }}
      />
    </div>
  );
}