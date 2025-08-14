import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { MagazineIssue, MagazinePage } from '../types';
import ReactDOM from 'react-dom/client';
import React from 'react';

interface DownloadProgress {
  current: number;
  total: number;
  message: string;
}

// New magazine-specific PDF generator that accepts pages data
export async function generateMagazineIssuePDF(
  issue: MagazineIssue,
  pages: MagazinePage[],
  onProgress?: (progress: DownloadProgress) => void
): Promise<void> {
  let tempContainer: HTMLElement | null = null;
  let root: any = null;
  
  try {
    console.log('Starting PDF generation for issue:', issue.id);
    
    // Initialize PDF with A4 size
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    // Create a temporary container for rendering
    tempContainer = document.createElement('div');
    tempContainer.id = 'temp-magazine-export';
    tempContainer.style.position = 'absolute';
    tempContainer.style.left = '-9999px';
    tempContainer.style.width = '210mm';
    tempContainer.style.backgroundColor = 'white';
    document.body.appendChild(tempContainer);

    console.log('Temporary container created');

    // Import and render the export component
    const MagazineExportRenderer = (await import('../components/magazine/MagazineExportRenderer')).default;
    
    console.log('MagazineExportRenderer imported');
    
    // Create React root and render
    root = ReactDOM.createRoot(tempContainer);
    await new Promise<void>((resolve, reject) => {
      try {
        root.render(
          React.createElement(MagazineExportRenderer, {
            issue,
            pages
          })
        );
        // Give React more time to render complex content
        setTimeout(resolve, 2000);
      } catch (error) {
        console.error('Error rendering React component:', error);
        reject(error);
      }
    });
    
    console.log('React component rendered');

    // Load images in batches to avoid freezing
    const images = tempContainer.querySelectorAll('img');
    const imageArray = Array.from(images) as HTMLImageElement[];
    const batchSize = 5;
    const totalImages = imageArray.length;
    
    console.log(`Starting to load ${totalImages} images in batches of ${batchSize}`);
    
    // Convert blob to Base64 data URL for jsPDF compatibility
    function blobToBase64(blob: Blob): Promise<string> {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    }
    
    // Convert Firebase URLs to Base64 data URLs for jsPDF
    async function loadImageSafely(img: HTMLImageElement): Promise<string | null> {
      if (!img.src || img.src.startsWith('data:')) {
        console.log(`Image already Base64: ${img.alt || 'unnamed'} - ${img.src.substring(0, 50)}...`);
        return img.src; // Already a data URL
      }
      
      try {
        // Store original URL for logging
        const originalUrl = img.src;
        let fetchUrl = img.src;
        
        // For Firebase Storage images, use our proxy to bypass CORS
        if (img.src.includes('firebasestorage.googleapis.com')) {
          console.log(`=== Firebase Image Detected ===`);
          console.log(`Original URL: ${originalUrl.substring(0, 100)}...`);
          fetchUrl = `/api/magazine/image-proxy?url=${encodeURIComponent(img.src)}`;
          console.log(`Proxy URL: ${fetchUrl}`);
          console.log(`Using proxy for Firebase image: ${img.alt || 'Firebase image'}`);
        } else {
          console.log(`Local image detected: ${img.alt || fetchUrl.substring(0, 50)}`);
        }
        
        // Fetch and convert to Base64
        console.log(`Fetching image...`);
        const response = await fetch(fetchUrl);
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const blob = await response.blob();
        console.log(`✓ Image blob received: type=${blob.type}, size=${blob.size} bytes`);
        
        // Convert to Base64
        const base64 = await blobToBase64(blob);
        
        // Verify conversion
        if (!base64 || !base64.startsWith('data:')) {
          throw new Error('Failed to convert image to Base64');
        }
        
        // Update image source to Base64
        img.src = base64;
        
        console.log(`✓ Image converted to Base64: ${base64.substring(0, 50)}...`);
        console.log(`✓ Base64 length: ${base64.length} characters`);
        
        // For Firebase images, log success
        if (originalUrl.includes('firebasestorage.googleapis.com')) {
          console.log(`✓ Firebase image successfully proxied and converted!`);
        }
        
        return base64;
        
      } catch (error) {
        console.error(`✗ Error loading image ${img.src}:`, error);
        console.error(`Failed image details: alt="${img.alt}", width=${img.width}, height=${img.height}`);
        
        // Attempt retry for Firebase images
        if (img.src.includes('firebasestorage.googleapis.com') && !img.dataset.retried) {
          console.log('Retrying Firebase image with proxy...');
          img.dataset.retried = 'true';
          return loadImageSafely(img);
        }
        
        return null;
      }
    }
    
    // Load images in batches
    for (let i = 0; i < totalImages; i += batchSize) {
      const batch = imageArray.slice(i, Math.min(i + batchSize, totalImages));
      const batchEnd = Math.min(i + batchSize, totalImages);
      
      if (onProgress) {
        onProgress({
          current: i,
          total: totalImages,
          message: `Loading images: ${i}/${totalImages}...`
        });
      }
      
      console.log(`Loading batch: images ${i + 1}-${batchEnd} of ${totalImages}`);
      
      const results = await Promise.all(batch.map(loadImageSafely));
      
      // No need to track URLs since we're using Base64
      const validImages = results.filter(r => r !== null).length;
      console.log(`Batch complete: ${validImages}/${batch.length} images converted to Base64`);
    }
    
    console.log('All images loaded successfully');
    
    // Verify all images are now Base64 before proceeding
    console.log('=== Verifying Image Conversion ===');
    const verifyImages = tempContainer.querySelectorAll('img');
    let base64Count = 0;
    let firebaseCount = 0;
    let localCount = 0;
    
    verifyImages.forEach((img: any) => {
      if (img.src.startsWith('data:')) {
        base64Count++;
        console.log(`✓ Image verified as Base64: ${img.alt || 'unnamed'}`);
      } else if (img.src.includes('firebasestorage.googleapis.com')) {
        firebaseCount++;
        console.warn(`⚠ Firebase image not converted: ${img.src.substring(0, 100)}...`);
      } else {
        localCount++;
        console.warn(`⚠ Local image not converted: ${img.src}`);
      }
    });
    
    console.log(`=== Image Verification Summary ===`);
    console.log(`✓ Base64 converted: ${base64Count}/${verifyImages.length}`);
    if (firebaseCount > 0) {
      console.log(`⚠ Unconverted Firebase images: ${firebaseCount}`);
    }
    if (localCount > 0) {
      console.log(`⚠ Unconverted local images: ${localCount}`);
    }
    
    // Update progress to show all images loaded
    if (onProgress) {
      onProgress({
        current: totalImages,
        total: totalImages,
        message: `All ${totalImages} images loaded! Preparing pages...`
      });
    }

    // Get all page elements
    const pageElements = tempContainer.querySelectorAll('.magazine-export-page');
    const totalPages = pageElements.length;

    console.log(`Found ${totalPages} pages to export`);

    if (totalPages === 0) {
      throw new Error('No pages found to export - check if sections are rendering correctly');
    }

    // Process each page
    for (let i = 0; i < pageElements.length; i++) {
      const pageElement = pageElements[i] as HTMLElement;
      
      // Update progress
      if (onProgress) {
        onProgress({
          current: i + 1,
          total: totalPages,
          message: `Processing page ${i + 1} of ${totalPages}...`
        });
      }

      try {
        console.log(`Processing page ${i + 1}/${totalPages}`);
        
        // Capture the full page content without height restriction
        const canvas = await html2canvas(pageElement, {
          scale: 2, // Higher quality
          useCORS: false, // Disable CORS since we're using Base64
          allowTaint: true, // Allow tainted canvas since images are Base64
          logging: false,
          windowWidth: 794, // A4 width in pixels at 96 DPI
          windowHeight: pageElement.scrollHeight, // Capture full height of content
          backgroundColor: '#ffffff',
          foreignObjectRendering: false, // Disable for better compatibility
          imageTimeout: 15000, // 15 second timeout for images
          onclone: (clonedDoc) => {
            // Verify images in cloned document are Base64
            const clonedImages = clonedDoc.querySelectorAll('img');
            let clonedBase64Count = 0;
            clonedImages.forEach((img: any) => {
              if (img.src.startsWith('data:')) {
                clonedBase64Count++;
              } else {
                console.warn(`Cloned image not Base64: ${img.src.substring(0, 100)}...`);
                // Try to use the Base64 from the original if available
                const originalImg = pageElement.querySelector(`img[alt="${img.alt}"]`) as HTMLImageElement;
                if (originalImg && originalImg.src.startsWith('data:')) {
                  img.src = originalImg.src;
                  console.log(`Fixed cloned image with Base64 from original`);
                }
              }
            });
            console.log(`Page ${i + 1}: ${clonedBase64Count}/${clonedImages.length} cloned images are Base64`);
          }
        });

        console.log(`Canvas captured: ${canvas.width}x${canvas.height}px`);

        // Check if content needs to be split across multiple pages
        const pageHeightInPixels = 1123; // A4 height in pixels at 96 DPI
        const contentHeight = canvas.height;
        
        if (contentHeight > pageHeightInPixels) {
          // Content spans multiple pages
          const numPages = Math.ceil(contentHeight / pageHeightInPixels);
          console.log(`Content is tall (${contentHeight}px), splitting into ${numPages} pages`);
          
          for (let pageNum = 0; pageNum < numPages; pageNum++) {
            // Add new page if needed
            if (i > 0 || pageNum > 0) {
              pdf.addPage();
            }
            
            // Calculate slice position
            const yPosition = pageNum * pageHeightInPixels;
            const sliceHeight = Math.min(pageHeightInPixels, contentHeight - yPosition);
            
            // Create temporary canvas for this page slice
            const pageCanvas = document.createElement('canvas');
            const ctx = pageCanvas.getContext('2d');
            if (!ctx) {
              console.error('Failed to get canvas context');
              continue;
            }
            
            pageCanvas.width = canvas.width;
            pageCanvas.height = pageHeightInPixels;
            
            // Fill with white background
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
            
            // Draw the slice from the original canvas
            ctx.drawImage(
              canvas,
              0, yPosition, // Source position
              canvas.width, sliceHeight, // Source dimensions
              0, 0, // Destination position
              canvas.width, sliceHeight // Destination dimensions
            );
            
            // Convert to image and add to PDF
            const imgData = pageCanvas.toDataURL('image/jpeg', 0.95);
            pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297); // A4 dimensions in mm
            
            console.log(`Added page ${pageNum + 1}/${numPages} of section ${i + 1}`);
          }
        } else {
          // Content fits on one page
          if (i > 0) {
            pdf.addPage();
          }
          
          const imgData = canvas.toDataURL('image/jpeg', 0.95);
          pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297); // A4 dimensions in mm
          
          console.log(`Page ${i + 1} added to PDF (single page)`);
        }

      } catch (error) {
        console.error(`Error processing page ${i + 1}:`, error);
        // Continue processing other pages even if one fails
      }
    }

    console.log('All pages processed, cleaning up');

    // Update final progress
    if (onProgress) {
      onProgress({
        current: totalPages,
        total: totalPages,
        message: 'Generating PDF file...'
      });
    }

    console.log('Saving PDF file');

    // Save the PDF
    const fileName = `glamlink-magazine-${issue.id}-${new Date().getTime()}.pdf`;
    pdf.save(fileName);
    
    console.log('PDF saved successfully');

  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  } finally {
    // Clean up resources even if there's an error
    try {
      if (root) {
        console.log('Unmounting React root');
        root.unmount();
      }
      if (tempContainer && tempContainer.parentNode) {
        console.log('Removing temporary container');
        document.body.removeChild(tempContainer);
      }
    } catch (cleanupError) {
      console.error('Error during cleanup:', cleanupError);
    }
  }
}

// Keep the original function for backward compatibility but update it to use the new approach
export async function generateMagazinePDF(
  issueTitle: string,
  issueId: string,
  onProgress?: (progress: DownloadProgress) => void
): Promise<void> {
  try {
    // Initialize PDF with A4 size
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    // Get all magazine sections
    const magazineContainer = document.getElementById('magazine-content');
    if (!magazineContainer) {
      throw new Error('Magazine content not found');
    }

    // Get all section elements
    const sections = magazineContainer.querySelectorAll('.magazine-section');
    const totalSections = sections.length;

    if (totalSections === 0) {
      throw new Error('No sections found to export');
    }

    // Process each section
    for (let i = 0; i < sections.length; i++) {
      const section = sections[i] as HTMLElement;
      
      // Update progress
      if (onProgress) {
        onProgress({
          current: i + 1,
          total: totalSections,
          message: `Processing section ${i + 1} of ${totalSections}...`
        });
      }

      // Temporarily modify styles for better PDF rendering
      const originalStyles = {
        height: section.style.height,
        overflow: section.style.overflow,
        position: section.style.position
      };

      // Ensure full content is visible for canvas
      section.style.height = 'auto';
      section.style.overflow = 'visible';
      section.style.position = 'relative';

      try {
        // Capture the section as canvas
        const canvas = await html2canvas(section, {
          scale: 2, // Higher quality
          useCORS: true, // Allow cross-origin images
          logging: false,
          windowWidth: 1024, // Fixed width for consistency
          scrollY: -window.scrollY, // Prevent scroll offset issues
          backgroundColor: '#ffffff'
        });

        // Restore original styles
        section.style.height = originalStyles.height;
        section.style.overflow = originalStyles.overflow;
        section.style.position = originalStyles.position;

        // Calculate dimensions to fit A4
        const imgWidth = 210; // A4 width in mm
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
        // Check if we need to add a new page
        if (i > 0) {
          // Add new page for sections after the first
          if (imgHeight > 297) {
            // If content is taller than A4, we need to split it
            const pageHeight = (canvas.width * 297) / imgWidth;
            let position = 0;
            
            while (position < canvas.height) {
              if (position > 0) {
                pdf.addPage();
              }
              
              // Create a temporary canvas for this page portion
              const pageCanvas = document.createElement('canvas');
              const pageCtx = pageCanvas.getContext('2d');
              if (!pageCtx) continue;
              
              pageCanvas.width = canvas.width;
              pageCanvas.height = Math.min(pageHeight, canvas.height - position);
              
              pageCtx.drawImage(
                canvas,
                0, position,
                canvas.width, pageCanvas.height,
                0, 0,
                canvas.width, pageCanvas.height
              );
              
              const pageData = pageCanvas.toDataURL('image/jpeg', 0.95);
              const pageImgHeight = (pageCanvas.height * imgWidth) / canvas.width;
              
              pdf.addImage(pageData, 'JPEG', 0, 0, imgWidth, pageImgHeight);
              position += pageHeight;
            }
          } else {
            pdf.addPage();
            const imgData = canvas.toDataURL('image/jpeg', 0.95);
            pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight);
          }
        } else {
          // First page
          const imgData = canvas.toDataURL('image/jpeg', 0.95);
          if (imgHeight > 297) {
            // Handle tall first page
            const pageHeight = (canvas.width * 297) / imgWidth;
            pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, 297);
            
            // Add remaining content to next page
            if (imgHeight > 297) {
              pdf.addPage();
              const remainingHeight = imgHeight - 297;
              pdf.addImage(imgData, 'JPEG', 0, -297, imgWidth, imgHeight);
            }
          } else {
            pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight);
          }
        }
      } catch (error) {
        console.error(`Error processing section ${i + 1}:`, error);
        // Restore styles even on error
        section.style.height = originalStyles.height;
        section.style.overflow = originalStyles.overflow;
        section.style.position = originalStyles.position;
      }
    }

    // Update final progress
    if (onProgress) {
      onProgress({
        current: totalSections,
        total: totalSections,
        message: 'Generating PDF file...'
      });
    }

    // Save the PDF
    const fileName = `glamlink-magazine-${issueId}-${new Date().getTime()}.pdf`;
    pdf.save(fileName);

  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
}

// Alternative lightweight export for mobile
export async function generateMobileFriendlyExport(
  issueTitle: string,
  issueId: string,
  onProgress?: (progress: DownloadProgress) => void
): Promise<void> {
  try {
    const magazineContainer = document.getElementById('magazine-content');
    if (!magazineContainer) {
      throw new Error('Magazine content not found');
    }

    // Clone the content
    const clonedContent = magazineContainer.cloneNode(true) as HTMLElement;
    
    // Remove unnecessary elements and optimize for mobile
    const elementsToRemove = clonedContent.querySelectorAll('.navigation, .no-print, button, .interactive');
    elementsToRemove.forEach(el => el.remove());

    // Create a simple HTML document
    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${issueTitle} - Glamlink Magazine</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 100%;
      margin: 0;
      padding: 20px;
      background: white;
    }
    img {
      max-width: 100%;
      height: auto;
      display: block;
      margin: 20px auto;
    }
    h1, h2, h3 {
      color: #111;
      margin-top: 30px;
    }
    .section {
      margin-bottom: 50px;
      page-break-after: always;
    }
    @media print {
      .section {
        page-break-after: always;
      }
    }
  </style>
</head>
<body>
  <h1>${issueTitle}</h1>
  ${clonedContent.innerHTML}
</body>
</html>`;

    // Create a blob and download
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `glamlink-magazine-${issueId}-${new Date().getTime()}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    if (onProgress) {
      onProgress({
        current: 1,
        total: 1,
        message: 'Export complete!'
      });
    }
  } catch (error) {
    console.error('Error generating mobile export:', error);
    throw error;
  }
}