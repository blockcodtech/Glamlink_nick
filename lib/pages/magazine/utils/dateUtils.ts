/**
 * Date utilities for magazine components
 * Handles proper date formatting to avoid timezone issues
 */

/**
 * Format a date string for display in magazine components
 * Properly handles YYYY-MM-DD format to avoid timezone conversion issues
 * 
 * @param dateString - The date string to format
 * @returns Formatted date string like "September 30, 2025"
 */
export function formatMagazineDate(dateString: string | undefined | null): string {
  if (!dateString) return '';
  
  try {
    // ONLY handle YYYY-MM-DD format - this is the only format we want to convert
    // Everything else should be returned as-is (raw text)
    if (dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
      const [year, month, day] = dateString.split('-').map(Number);
      // Create date in local timezone by passing year, month-1, day
      const date = new Date(year, month - 1, day);
      
      return date.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
    }
    
    // Handle ISO datetime format (with time component)
    // These are typically already in the correct timezone
    if (dateString.includes('T') && dateString.match(/^\d{4}-\d{2}-\d{2}T/)) {
      const date = new Date(dateString);
      
      // Check if date is valid
      if (isNaN(date.getTime())) {
        return dateString;
      }
      
      return date.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      });
    }
    
    // For ALL other formats (including "2025", "Q4 2026", "Coming Soon", etc.)
    // Return the string as-is without trying to parse it as a date
    return dateString;
  } catch {
    // Return original string if any error occurs
    return dateString;
  }
}

/**
 * Format a date for short display (e.g., "Sep 30")
 * 
 * @param dateString - The date string to format
 * @returns Formatted short date string
 */
export function formatMagazineDateShort(dateString: string | undefined | null): string {
  if (!dateString) return '';
  
  try {
    // Handle YYYY-MM-DD format specifically
    if (dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
      const [year, month, day] = dateString.split('-').map(Number);
      const date = new Date(year, month - 1, day);
      
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });
    }
    
    // Handle other formats
    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      });
    }
    
    return dateString;
  } catch {
    return dateString;
  }
}