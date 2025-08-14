'use client';

import { useState } from 'react';
import { EditorIssue } from '../../services/magazineEditorService';
import magazineEditorService from '../../services/magazineEditorService';

interface DownloadTabProps {
  issues: EditorIssue[];
}

export default function DownloadTab({ issues }: DownloadTabProps) {
  const [selectedIssueId, setSelectedIssueId] = useState<string>('');
  const [isDownloading, setIsDownloading] = useState(false);
  const [jsonPreview, setJsonPreview] = useState<string>('');
  const [showPreview, setShowPreview] = useState(false);

  const handlePreview = async () => {
    if (!selectedIssueId) return;

    setIsDownloading(true);
    try {
      const issue = issues.find(i => i.id === selectedIssueId);
      if (issue) {
        const jsonString = JSON.stringify(issue, null, 2);
        setJsonPreview(jsonString);
        setShowPreview(true);
      }
    } catch (error) {
      console.error('Error generating preview:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownload = () => {
    if (!selectedIssueId) return;

    const issue = issues.find(i => i.id === selectedIssueId);
    if (!issue) return;

    // Use the service method to download
    magazineEditorService.downloadIssueAsJSON(issue);
  };

  const handleCopyToClipboard = () => {
    if (jsonPreview) {
      navigator.clipboard.writeText(jsonPreview).then(() => {
        // Could add a toast notification here
        console.log('Copied to clipboard!');
      }).catch(err => {
        console.error('Failed to copy:', err);
      });
    }
  };

  const selectedIssue = issues.find(i => i.id === selectedIssueId);

  return (
    <div className="space-y-6">
      {/* Issue Selector */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Issue to Download
        </label>
        <select
          value={selectedIssueId}
          onChange={(e) => {
            setSelectedIssueId(e.target.value);
            setShowPreview(false);
            setJsonPreview('');
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
        >
          <option value="">Choose an issue...</option>
          {issues.map(issue => (
            <option key={issue.id} value={issue.id}>
              Issue #{issue.issueNumber} - {issue.title}
              {issue.featured && ' ⭐'}
              {!issue.visible && ' (Hidden)'}
            </option>
          ))}
        </select>
      </div>

      {/* Selected Issue Info */}
      {selectedIssue && (
        <div className="p-4 bg-gray-50 border border-gray-200 rounded-md">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Issue Details</h3>
          <div className="text-sm text-gray-600 space-y-1">
            <p><strong>ID:</strong> {selectedIssue.id}</p>
            <p><strong>Title:</strong> {selectedIssue.title}</p>
            <p><strong>Subtitle:</strong> {selectedIssue.subtitle}</p>
            <p><strong>Date:</strong> {selectedIssue.issueDate}</p>
            <p><strong>Issue Number:</strong> {selectedIssue.issueNumber}</p>
            <p><strong>Sections:</strong> {selectedIssue.sections?.length || 0}</p>
            <p><strong>Status:</strong> 
              {selectedIssue.featured && <span className="ml-1 text-yellow-600">Featured</span>}
              {!selectedIssue.visible && <span className="ml-1 text-gray-500">(Hidden)</span>}
              {selectedIssue.isEmpty && <span className="ml-1 text-gray-500">(Empty)</span>}
              {selectedIssue.visible && !selectedIssue.isEmpty && <span className="ml-1 text-green-600">Published</span>}
            </p>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={handlePreview}
          disabled={!selectedIssueId || isDownloading}
          className={`flex-1 px-4 py-2 rounded-md font-medium transition-colors ${
            !selectedIssueId || isDownloading
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-gray-600 text-white hover:bg-gray-700'
          }`}
        >
          {isDownloading ? 'Generating...' : 'Preview JSON'}
        </button>
        <button
          onClick={handleDownload}
          disabled={!selectedIssueId}
          className={`flex-1 px-4 py-2 rounded-md font-medium transition-colors ${
            !selectedIssueId
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-glamlink-teal text-white hover:bg-glamlink-teal-dark'
          }`}
        >
          Download as JSON
        </button>
      </div>

      {/* JSON Preview */}
      {showPreview && jsonPreview && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-700">JSON Preview</h3>
            <button
              onClick={handleCopyToClipboard}
              className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
            >
              Copy to Clipboard
            </button>
          </div>
          <div className="relative">
            <pre className="w-full p-4 bg-gray-900 text-gray-100 rounded-md overflow-x-auto max-h-96 text-xs font-mono">
              {jsonPreview}
            </pre>
          </div>
        </div>
      )}

      {/* Help Text */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
        <h3 className="text-sm font-medium text-blue-900 mb-2">Download Options</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• <strong>Preview JSON:</strong> View the issue data in JSON format</li>
          <li>• <strong>Download as JSON:</strong> Save the issue as a .json file</li>
          <li>• <strong>Copy to Clipboard:</strong> Copy the JSON to paste elsewhere</li>
        </ul>
        <p className="mt-2 text-xs text-blue-600">
          Downloaded files will be named: {selectedIssueId || '[issue-id]'}.json
        </p>
      </div>
    </div>
  );
}