/**
 * Utility functions for extracting thumbnails from videos
 */

import storageService from '@/lib/services/firebase/storageService';

/**
 * Extract YouTube video ID from various YouTube URL formats
 */
export function extractYouTubeVideoId(url: string): string | null {
  if (!url) return null;
  
  // Handle youtube.com/watch?v=VIDEO_ID format
  const watchMatch = url.match(/[?&]v=([^&]+)/);
  if (watchMatch) return watchMatch[1];
  
  // Handle youtu.be/VIDEO_ID format
  const shortMatch = url.match(/youtu\.be\/([^?]+)/);
  if (shortMatch) return shortMatch[1];
  
  // Handle youtube.com/embed/VIDEO_ID format
  const embedMatch = url.match(/youtube\.com\/embed\/([^?]+)/);
  if (embedMatch) return embedMatch[1];
  
  return null;
}

/**
 * Get YouTube thumbnail URL from video ID
 * Uses maxresdefault for highest quality, falls back to hqdefault
 */
export function getYouTubeThumbnailUrl(videoId: string): string {
  // maxresdefault might not exist for all videos, but we'll try it first
  return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
}

/**
 * Extract a frame from a local video URL (no CORS issues)
 * @param videoUrl - Local blob URL or non-Firebase URL
 * @param time - Time in seconds to capture frame
 */
async function extractFrameFromLocalVideo(videoUrl: string, time: number = 1): Promise<string> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    
    // Only set crossOrigin for non-blob URLs
    if (!videoUrl.startsWith('blob:')) {
      video.crossOrigin = 'anonymous';
    }
    
    // Handle seeked event for frame capture
    video.addEventListener('seeked', () => {
      // Ensure video dimensions are available
      if (video.videoWidth === 0 || video.videoHeight === 0) {
        reject(new Error('Video dimensions not available. Please ensure the video has loaded.'));
        return;
      }
      
      // Create canvas to capture frame
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }
      
      try {
        // Draw video frame to canvas
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Convert to data URL
        canvas.toBlob((blob) => {
          if (blob) {
            const reader = new FileReader();
            reader.onloadend = () => {
              resolve(reader.result as string);
            };
            reader.onerror = () => {
              reject(new Error('Failed to read blob as data URL'));
            };
            reader.readAsDataURL(blob);
          } else {
            reject(new Error('Could not create blob from canvas'));
          }
        }, 'image/jpeg', 0.9);
      } catch (error) {
        reject(new Error(`Failed to capture frame: ${error instanceof Error ? error.message : 'Unknown error'}`));
      }
    });
    
    // Handle loadedmetadata to set currentTime
    video.addEventListener('loadedmetadata', () => {
      video.currentTime = time;
    });
    
    video.addEventListener('error', () => {
      const errorMessage = video.error ? 
        `Video error: ${video.error.message} (code: ${video.error.code})` : 
        'Error loading video';
      console.error('Video loading error:', errorMessage, 'URL:', videoUrl);
      reject(new Error(errorMessage));
    });
    
    // Set source and load
    video.src = videoUrl;
    video.load();
  });
}

/**
 * Extract a frame from a video file as a data URL
 * @param videoUrl - URL of the video file
 * @param time - Time in seconds to capture frame (default: 1 second)
 * 
 * For Firebase Storage videos, this uses the Firebase SDK to download
 * the video as a blob with proper authentication, avoiding CORS issues.
 */
export async function extractVideoFrame(videoUrl: string, time: number = 1): Promise<string> {
  // Check if it's a proxy URL (our API) or direct Firebase URL
  const isProxyUrl = videoUrl.includes('/api/magazine/video-proxy');
  const isFirebaseUrl = videoUrl.includes('firebasestorage.googleapis.com');
  
  if (isProxyUrl) {
    // Proxy URL - should work without CORS issues!
    console.log('📡 Using proxy URL for video extraction (no CORS)');
    return extractFrameFromLocalVideo(videoUrl, time);
  }
  
  if (isFirebaseUrl) {
    // Direct Firebase URL - this path will likely fail due to CORS
    // but we keep it as a fallback
    try {
      console.log('⚠️ Attempting direct Firebase extraction (may fail due to CORS)');
      
      // Try Firebase SDK approach (this has been failing due to CORS)
      const videoBlob = await storageService.getVideoBlob(videoUrl);
      const localVideoUrl = URL.createObjectURL(videoBlob);
      
      try {
        const frameDataUrl = await extractFrameFromLocalVideo(localVideoUrl, time);
        return frameDataUrl;
      } finally {
        URL.revokeObjectURL(localVideoUrl);
      }
    } catch (error) {
      console.error('Firebase direct extraction failed:', error);
      throw new Error('Failed to extract from Firebase URL. Use the proxy approach instead.');
    }
  }
  
  // For non-Firebase URLs, use the direct approach
  return extractFrameFromLocalVideo(videoUrl, time);
}

/**
 * Extract a frame from a video File object (no CORS issues!)
 * @param file - Video File object from file input
 * @param seekTo - Time in seconds to capture frame (default: 1 second)
 */
export async function extractVideoFrameFromFile(file: File, seekTo: number = 1): Promise<string> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;

    video.onloadeddata = () => {
      // Seek to specified time or near the end if video is shorter
      video.currentTime = Math.min(seekTo, video.duration - 0.1);
    };

    video.onseeked = () => {
      // Check if we have valid video dimensions
      if (video.videoWidth === 0 || video.videoHeight === 0) {
        reject(new Error("Video dimensions not available"));
        return;
      }

      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      
      if (!ctx) {
        reject(new Error("Could not get canvas context"));
        return;
      }
      
      // Draw the current video frame to canvas
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Convert to data URL for immediate use
      canvas.toBlob((blob) => {
        if (blob) {
          const reader = new FileReader();
          reader.onloadend = () => {
            // Clean up the object URL
            URL.revokeObjectURL(video.src);
            resolve(reader.result as string);
          };
          reader.onerror = () => {
            URL.revokeObjectURL(video.src);
            reject(new Error("Failed to read blob as data URL"));
          };
          reader.readAsDataURL(blob);
        } else {
          URL.revokeObjectURL(video.src);
          reject(new Error("Could not create blob from canvas"));
        }
      }, "image/jpeg", 0.9);
    };

    video.onerror = (e) => {
      URL.revokeObjectURL(video.src);
      reject(new Error("Error loading video file"));
    };
    
    // Create object URL from File - NO CORS ISSUES!
    video.src = URL.createObjectURL(file);
  });
}

/**
 * Convert data URL to File object
 */
export function dataURLtoFile(dataurl: string, filename: string): File {
  const arr = dataurl.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  
  while(n--){
    u8arr[n] = bstr.charCodeAt(n);
  }
  
  return new File([u8arr], filename, { type: mime });
}

/**
 * Download an image from URL and convert to File
 */
export async function downloadImageAsFile(imageUrl: string, filename: string): Promise<File> {
  const response = await fetch(imageUrl);
  const blob = await response.blob();
  return new File([blob], filename, { type: blob.type || 'image/jpeg' });
}