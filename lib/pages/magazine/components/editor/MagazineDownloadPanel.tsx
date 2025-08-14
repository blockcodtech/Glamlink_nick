'use client';

import { useState, useEffect, useRef } from 'react';
import { EditorIssue } from '../../services/magazineEditorService';
import magazineEditorService from '../../services/magazineEditorService';
import { MagazineIssue, MagazinePage } from '../../types';
import { generateMagazineIssuePDF, generateMobileFriendlyExport } from '../../utils/pdfGenerator';
import { generateProgrammaticPDF } from '../../utils/programmaticPdfGenerator';
import jsPDF from 'jspdf';

interface DownloadProgress {
  current: number;
  total: number;
  message: string;
}

interface MagazineDownloadPanelProps {
  issue: EditorIssue | null;
  onProgress?: (progress: DownloadProgress) => void;
}

export default function MagazineDownloadPanel({ issue, onProgress }: MagazineDownloadPanelProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<DownloadProgress>({ current: 0, total: 0, message: '' });
  const [activeMethod, setActiveMethod] = useState<'static' | 'html2canvas' | 'programmatic' | 'test' | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [pdfInfo, setPdfInfo] = useState<{ hasPdf: boolean; pdfUrl?: string }>({ hasPdf: false });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load PDF info when issue changes
  useEffect(() => {
    if (issue) {
      loadPdfInfo();
    }
  }, [issue?.id]);

  const loadPdfInfo = async () => {
    if (!issue) return;
    const info = await magazineEditorService.getPdfInfo(issue.id);
    setPdfInfo(info);
  };

  // Convert EditorIssue to MagazineIssue format
  const convertToMagazineIssue = (editorIssue: EditorIssue): MagazineIssue => {
    const { visible, isEmpty, ...magazineIssue } = editorIssue;
    return magazineIssue as MagazineIssue;
  };

  // Create pages from sections for PDF generation
  const createPagesFromIssue = (issue: MagazineIssue): MagazinePage[] => {
    const pages: MagazinePage[] = [];
    let pageNumber = 1;
    
    // Cover page
    pages.push({
      pageNumber,
      isLeftPage: false,
      sections: [{
        section: {
          id: 'cover',
          type: 'featured-story',
          title: issue.title,
          subtitle: issue.subtitle,
          content: {
            type: 'featured-story',
            heroImage: issue.coverImage,
            heroImageAlt: issue.coverImageAlt || '',
            body: issue.description,
            author: issue.featuredPerson,
            readTime: ''
          }
        }
      }]
    });
    pageNumber++;
    
    // Table of Contents
    pages.push({
      pageNumber,
      isLeftPage: false,
      sections: [{
        section: {
          id: 'table-of-contents',
          type: 'table-of-contents',
          title: 'Table of Contents',
          content: {
            type: 'table-of-contents',
            body: ''
          }
        }
      }]
    });
    pageNumber++;
    
    // Editor's note if exists
    if (issue.editorNote) {
      pages.push({
        pageNumber,
        isLeftPage: false,
        sections: [{
          section: {
            id: 'editor-note',
            type: 'featured-story',
            title: "Editor's Note",
            content: {
              type: 'featured-story',
              heroImage: '',
              heroImageAlt: '',
              body: issue.editorNote
            }
          }
        }]
      });
      pageNumber++;
    }
    
    // Add each section as its own page
    issue.sections.forEach((section, sectionIndex) => {
      pages.push({
        pageNumber,
        isLeftPage: false,
        sections: [{
          section: {
            ...section,
            id: section.id || `section-page${pageNumber}-idx${sectionIndex}`
          }
        }]
      });
      pageNumber++;
    });
    
    return pages;
  };

  const updateProgress = (progress: DownloadProgress) => {
    setDownloadProgress(progress);
    if (onProgress) {
      onProgress(progress);
    }
  };

  // Handle PDF file upload
  const handlePdfUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!issue) return;
    
    const file = event.target.files?.[0];
    if (!file) return;
    
    // Validate file type
    if (file.type !== 'application/pdf') {
      setUploadError('Please select a PDF file');
      return;
    }
    
    // Validate file size (max 50MB)
    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      setUploadError('File size must be less than 50MB');
      return;
    }
    
    setIsUploading(true);
    setUploadError(null);
    setUploadSuccess(null);
    
    const result = await magazineEditorService.uploadPdf(issue.id, file);
    
    if (result.success) {
      setUploadSuccess('PDF uploaded successfully!');
      setPdfInfo({ hasPdf: true, pdfUrl: result.pdfUrl });
      // Clear file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } else {
      setUploadError(result.error || 'Failed to upload PDF');
    }
    
    setIsUploading(false);
  };

  // Handle PDF removal
  const handlePdfRemove = async () => {
    if (!issue || !pdfInfo.hasPdf) return;
    
    if (!confirm('Are you sure you want to remove the uploaded PDF?')) {
      return;
    }
    
    setIsUploading(true);
    setUploadError(null);
    setUploadSuccess(null);
    
    const result = await magazineEditorService.removePdf(issue.id);
    
    if (result.success) {
      setUploadSuccess('PDF removed successfully');
      setPdfInfo({ hasPdf: false });
    } else {
      setUploadError(result.error || 'Failed to remove PDF');
    }
    
    setIsUploading(false);
  };

  // Download pre-generated static PDF
  const handleDownloadStatic = () => {
    if (!issue) return;
    
    try {
      setIsDownloading(true);
      setActiveMethod('static');
      const pdfId = issue.urlId || issue.id;
      const pdfPath = `/glamlink-${pdfId}.pdf`;
      
      const link = document.createElement('a');
      link.href = pdfPath;
      link.download = `glamlink-magazine-${pdfId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setTimeout(() => {
        setIsDownloading(false);
        setActiveMethod(null);
      }, 500);
    } catch (error) {
      console.error('Static download failed:', error);
      setIsDownloading(false);
      setActiveMethod(null);
      alert('Failed to download PDF. The file may not exist.');
    }
  };

  // Generate PDF using HTML2Canvas (old method)
  const handleGeneratePDF = async () => {
    if (!issue) return;
    
    try {
      setIsGenerating(true);
      setActiveMethod('html2canvas');
      updateProgress({ current: 0, total: 0, message: 'Preparing magazine for generation...' });
      
      const magazineIssue = convertToMagazineIssue(issue);
      const pages = createPagesFromIssue(magazineIssue);
      
      await generateMagazineIssuePDF(
        magazineIssue,
        pages,
        updateProgress
      );
      
      updateProgress({ current: 0, total: 0, message: 'Generation complete!' });
      setTimeout(() => {
        setIsGenerating(false);
        setActiveMethod(null);
        updateProgress({ current: 0, total: 0, message: '' });
      }, 2000);
    } catch (error) {
      console.error('Generation failed:', error);
      updateProgress({ current: 0, total: 0, message: 'Generation failed. Please try again.' });
      setTimeout(() => {
        setIsGenerating(false);
        setActiveMethod(null);
        updateProgress({ current: 0, total: 0, message: '' });
      }, 3000);
    }
  };

  // Generate Programmatic PDF (new method with proper text flow)
  const handleProgrammaticPDF = async () => {
    if (!issue) return;
    
    try {
      setIsGenerating(true);
      setActiveMethod('programmatic');
      updateProgress({ current: 0, total: 0, message: 'Preparing programmatic PDF generation...' });
      
      const magazineIssue = convertToMagazineIssue(issue);
      const pages = createPagesFromIssue(magazineIssue);
      
      await generateProgrammaticPDF(
        magazineIssue,
        pages,
        updateProgress
      );
      
      updateProgress({ current: 0, total: 0, message: 'PDF generated successfully!' });
      setTimeout(() => {
        setIsGenerating(false);
        setActiveMethod(null);
        updateProgress({ current: 0, total: 0, message: '' });
      }, 2000);
    } catch (error) {
      console.error('Programmatic PDF generation failed:', error);
      updateProgress({ current: 0, total: 0, message: 'Generation failed. Please try again.' });
      setTimeout(() => {
        setIsGenerating(false);
        setActiveMethod(null);
        updateProgress({ current: 0, total: 0, message: '' });
      }, 3000);
    }
  };

  // Test PDF with Firebase image proxy
  const handleTestPDF = async () => {
    if (!issue) return;
    
    try {
      setActiveMethod('test');
      console.log('=== Starting test PDF generation ===');
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      // Page 1: Issue Information
      pdf.setFontSize(16);
      pdf.text('Magazine Issue Test PDF', 20, 20);
      pdf.setFontSize(12);
      pdf.text(`Issue: ${issue.title}`, 20, 35);
      pdf.text(`Number: #${issue.issueNumber}`, 20, 42);
      pdf.text(`Date: ${issue.issueDate}`, 20, 49);
      pdf.text(`Sections: ${issue.sections.length}`, 20, 56);
      
      // Test local image
      pdf.setFontSize(10);
      pdf.text('Testing local image loading...', 20, 70);
      
      // Page 2: Firebase Image Test
      pdf.addPage();
      pdf.setFontSize(14);
      pdf.text('Firebase Image Test', 20, 20);
      
      // Find a Firebase image from the issue
      let firebaseImageUrl = '';
      for (const section of issue.sections) {
        if (section.content && 'heroImage' in section.content && section.content.heroImage) {
          const img = section.content.heroImage as string;
          if (img.includes('firebasestorage.googleapis.com')) {
            firebaseImageUrl = img;
            break;
          }
        }
      }
      
      if (firebaseImageUrl) {
        pdf.text('Found Firebase image in sections', 20, 35);
        pdf.setFontSize(8);
        pdf.text(firebaseImageUrl.substring(0, 80) + '...', 20, 42);
      } else {
        pdf.text('No Firebase images found in this issue', 20, 35);
      }
      
      // Save the test PDF
      const fileName = `test-magazine-${issue.id}-${Date.now()}.pdf`;
      pdf.save(fileName);
      
      console.log('Test PDF saved as:', fileName);
      setActiveMethod(null);
      
    } catch (error) {
      console.error('Test PDF generation failed:', error);
      alert('Test PDF generation failed. Check console for details.');
      setActiveMethod(null);
    }
  };

  if (!issue) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center p-6">
          <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-gray-500 text-lg">No issue selected</p>
          <p className="text-gray-400 text-sm mt-2">Select an issue from the dropdown to access download options</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6">
      {/* Issue Information */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Magazine Download Options</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <p className="text-sm text-gray-500">Issue Title</p>
            <p className="text-lg font-medium">{issue.title}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Issue Number</p>
            <p className="text-lg font-medium">#{issue.issueNumber}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Issue Date</p>
            <p className="text-lg font-medium">{issue.issueDate}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Visibility</p>
            <p className="text-lg font-medium">
              <span className={`inline-flex px-2 py-1 text-xs rounded-full ${
                issue.visible ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
              }`}>
                {issue.visible ? 'Visible' : 'Hidden'}
              </span>
            </p>
          </div>
        </div>

        {/* PDF Upload Section */}
        <div className="border-t pt-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Magazine PDF Upload</h3>
          
          {/* Current PDF Status */}
          <div className="mb-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">PDF Status</p>
                {pdfInfo.hasPdf ? (
                  <div className="mt-1">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      PDF Uploaded
                    </span>
                    {pdfInfo.pdfUrl && (
                      <p className="mt-2 text-xs text-gray-500 truncate max-w-md">
                        {pdfInfo.pdfUrl}
                      </p>
                    )}
                  </div>
                ) : (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 mt-1">
                    No PDF uploaded
                  </span>
                )}
              </div>
              {pdfInfo.hasPdf && (
                <button
                  onClick={handlePdfRemove}
                  disabled={isUploading}
                  className="px-3 py-1 text-sm font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
                >
                  Remove PDF
                </button>
              )}
            </div>
          </div>

          {/* Upload Form */}
          <div className="space-y-4">
            <div>
              <label htmlFor="pdf-upload" className="block text-sm font-medium text-gray-700 mb-2">
                Upload Magazine PDF
              </label>
              <input
                ref={fileInputRef}
                id="pdf-upload"
                type="file"
                accept="application/pdf"
                onChange={handlePdfUpload}
                disabled={isUploading}
                className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 focus:outline-none disabled:opacity-50"
              />
              <p className="mt-1 text-xs text-gray-500">PDF files only, max 50MB</p>
            </div>

            {/* Upload Status Messages */}
            {uploadError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{uploadError}</p>
              </div>
            )}
            {uploadSuccess && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-600">{uploadSuccess}</p>
              </div>
            )}
            {isUploading && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center">
                  <svg className="animate-spin h-4 w-4 text-blue-600 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <p className="text-sm text-blue-600">Uploading PDF...</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Download Buttons */}
        <div className="space-y-4 border-t pt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Generate PDF Methods</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Download Static PDF */}
            <button
              onClick={handleDownloadStatic}
              disabled={isDownloading || isGenerating}
              className={`flex items-center justify-center px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                isDownloading && activeMethod === 'static'
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed' 
                  : 'bg-glamlink-teal text-white hover:bg-glamlink-teal-dark'
              }`}
            >
              {isDownloading && activeMethod === 'static' ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Downloading...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Download PDF
                </span>
              )}
            </button>

            {/* Generate PDF (HTML2Canvas) */}
            <button
              onClick={handleGeneratePDF}
              disabled={isDownloading || isGenerating}
              className={`flex items-center justify-center px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                isGenerating && activeMethod === 'html2canvas'
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed' 
                  : 'bg-purple-600 text-white hover:bg-purple-700'
              }`}
            >
              {isGenerating && activeMethod === 'html2canvas' ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Generate PDF
                </span>
              )}
            </button>

            {/* Smart PDF (Programmatic) */}
            <button
              onClick={handleProgrammaticPDF}
              disabled={isDownloading || isGenerating}
              className={`flex items-center justify-center px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                isGenerating && activeMethod === 'programmatic'
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed' 
                  : 'bg-green-600 text-white hover:bg-green-700'
              }`}
            >
              {isGenerating && activeMethod === 'programmatic' ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                  Smart PDF
                </span>
              )}
            </button>

            {/* Test PDF */}
            <button
              onClick={handleTestPDF}
              disabled={isDownloading || isGenerating}
              className={`flex items-center justify-center px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                activeMethod === 'test'
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                  : 'bg-yellow-500 text-white hover:bg-yellow-600'
              }`}
            >
              <span className="flex items-center gap-2">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Test PDF
              </span>
            </button>
          </div>
        </div>

        {/* Progress Indicator */}
        {downloadProgress.message && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <svg className="animate-spin h-5 w-5 text-glamlink-teal" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">{downloadProgress.message}</p>
                {downloadProgress.total > 0 && (
                  <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-glamlink-teal h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(downloadProgress.current / downloadProgress.total) * 100}%` }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h4 className="text-sm font-semibold text-blue-900 mb-2">How It Works:</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• <strong>Upload PDF:</strong> Upload a finished magazine PDF file that readers will download</li>
            <li>• <strong>Download PDF:</strong> Downloads a pre-generated static PDF (legacy method)</li>
            <li>• <strong>Generate PDF:</strong> Creates PDF from HTML using screenshot method</li>
            <li>• <strong>Smart PDF:</strong> Generates PDF with proper text flow and no cut-offs</li>
            <li>• <strong>Test PDF:</strong> Creates a test PDF for debugging image loading</li>
          </ul>
          <p className="text-sm text-blue-700 mt-3 font-medium">
            ⚡ Recommended: Upload a professionally designed PDF for the best reader experience
          </p>
        </div>
      </div>
    </div>
  );
}