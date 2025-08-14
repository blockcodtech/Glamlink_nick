'use client';

import { useState, useRef } from 'react';

interface UploadIssueModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadSuccess: () => void;
}

export default function UploadIssueModal({ isOpen, onClose, onUploadSuccess }: UploadIssueModalProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    type: 'success' | 'error' | 'info' | null;
    message: string;
  }>({ type: null, message: '' });
  const [jsonContent, setJsonContent] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.name.endsWith('.json')) {
      setUploadStatus({
        type: 'error',
        message: 'Please select a JSON file'
      });
      return;
    }

    try {
      const text = await file.text();
      setJsonContent(text);
      
      // Try to parse to validate JSON
      const parsed = JSON.parse(text);
      
      // Show preview
      setUploadStatus({
        type: 'info',
        message: `File loaded: ${file.name}. Click "Upload to Database" to continue.`
      });
    } catch (error) {
      setUploadStatus({
        type: 'error',
        message: 'Invalid JSON file format'
      });
    }
  };

  const handleUpload = async () => {
    if (!jsonContent) {
      setUploadStatus({
        type: 'error',
        message: 'Please select a file first'
      });
      return;
    }

    setIsUploading(true);
    setUploadStatus({ type: null, message: '' });

    try {
      const parsed = JSON.parse(jsonContent);
      
      const response = await fetch('/api/magazine/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(parsed),
      });

      const result = await response.json();

      if (response.ok) {
        setUploadStatus({
          type: 'success',
          message: result.message || 'Issue uploaded successfully!'
        });
        
        // Clear the form
        setJsonContent('');
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        
        // Notify parent to refresh the list
        setTimeout(() => {
          onUploadSuccess();
          onClose();
        }, 2000);
      } else {
        setUploadStatus({
          type: 'error',
          message: result.error || 'Failed to upload issue'
        });
      }
    } catch (error) {
      setUploadStatus({
        type: 'error',
        message: `Upload failed: ${error}`
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handlePasteJson = () => {
    try {
      // Validate the pasted JSON
      if (jsonContent) {
        JSON.parse(jsonContent);
        setUploadStatus({
          type: 'info',
          message: 'JSON validated. Click "Upload to Database" to continue.'
        });
      }
    } catch (error) {
      setUploadStatus({
        type: 'error',
        message: 'Invalid JSON format'
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full mx-4 p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Upload Magazine Issue from JSON</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded"
            disabled={isUploading}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* File Upload Section */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload JSON File
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="hidden"
              id="json-file-input"
              disabled={isUploading}
            />
            <label
              htmlFor="json-file-input"
              className="cursor-pointer"
            >
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <p className="mt-2 text-sm text-gray-600">
                Click to upload or drag and drop
              </p>
              <p className="text-xs text-gray-500">
                JSON files only (e.g., 2025-08-04.json)
              </p>
            </label>
          </div>
        </div>

        {/* OR Divider */}
        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">OR</span>
          </div>
        </div>

        {/* Paste JSON Section */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Paste JSON Content
          </label>
          <textarea
            value={jsonContent}
            onChange={(e) => setJsonContent(e.target.value)}
            onBlur={handlePasteJson}
            placeholder="Paste your magazine issue JSON here..."
            className="w-full h-48 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal font-mono text-sm"
            disabled={isUploading}
          />
        </div>

        {/* Status Messages */}
        {uploadStatus.type && (
          <div className={`mb-4 p-4 rounded-lg ${
            uploadStatus.type === 'success' ? 'bg-green-50 text-green-800' :
            uploadStatus.type === 'error' ? 'bg-red-50 text-red-800' :
            'bg-blue-50 text-blue-800'
          }`}>
            <div className="flex items-start">
              {uploadStatus.type === 'success' && (
                <svg className="w-5 h-5 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              )}
              {uploadStatus.type === 'error' && (
                <svg className="w-5 h-5 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              )}
              {uploadStatus.type === 'info' && (
                <svg className="w-5 h-5 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              )}
              <p className="text-sm">{uploadStatus.message}</p>
            </div>
          </div>
        )}

        {/* Helpful Info */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="text-sm font-medium text-gray-900 mb-2">Expected JSON Format:</h3>
          <ul className="text-xs text-gray-600 space-y-1">
            <li>• Must have: id (YYYY-MM-DD format), title, subtitle</li>
            <li>• Should include: issueNumber, issueDate, coverImage, sections array</li>
            <li>• Can include: featuredPerson, featuredTitle, description, etc.</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-3">
          <button
            onClick={onClose}
            disabled={isUploading}
            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleUpload}
            disabled={isUploading || !jsonContent}
            className="px-4 py-2 bg-glamlink-teal text-white rounded-md hover:bg-glamlink-teal-dark transition-colors disabled:opacity-50"
          >
            {isUploading ? 'Uploading...' : 'Upload to Database'}
          </button>
        </div>
      </div>
    </div>
  );
}