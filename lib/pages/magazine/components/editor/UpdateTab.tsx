'use client';

import { useState, useRef } from 'react';
import { EditorIssue } from '../../services/magazineEditorService';
import magazineEditorService from '../../services/magazineEditorService';

interface UpdateTabProps {
  issues: EditorIssue[];
  onSuccess: () => void;
}

export default function UpdateTab({ issues, onSuccess }: UpdateTabProps) {
  const [selectedIssueId, setSelectedIssueId] = useState<string>('');
  const [jsonContent, setJsonContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.json')) {
      setError('Please select a JSON file');
      return;
    }

    try {
      const text = await file.text();
      setJsonContent(text);
      setError(null);
      
      // Validate JSON
      JSON.parse(text);
    } catch (error) {
      setError('Invalid JSON file format');
      setJsonContent('');
    }
  };

  const handleUpdate = async () => {
    if (!selectedIssueId) {
      setError('Please select an issue to update');
      return;
    }

    if (!jsonContent.trim()) {
      setError('Please provide JSON content');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const issueData = JSON.parse(jsonContent);
      
      // Replace the issue with new data
      await magazineEditorService.replaceIssue(selectedIssueId, issueData);
      onSuccess();
    } catch (error: any) {
      setError(error.message || 'Failed to update issue');
    } finally {
      setIsLoading(false);
    }
  };

  const selectedIssue = issues.find(i => i.id === selectedIssueId);

  return (
    <div className="space-y-6">
      {/* Issue Selector */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Issue to Update
        </label>
        <select
          value={selectedIssueId}
          onChange={(e) => {
            setSelectedIssueId(e.target.value);
            setError(null);
            setJsonContent('');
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
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
          <h3 className="text-sm font-medium text-blue-900 mb-2">Current Issue Information</h3>
          <div className="text-sm text-blue-700 space-y-1">
            <p><strong>ID:</strong> {selectedIssue.id}</p>
            <p><strong>Title:</strong> {selectedIssue.title}</p>
            <p><strong>Date:</strong> {selectedIssue.issueDate}</p>
            <p><strong>Sections:</strong> {selectedIssue.sections?.length || 0}</p>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* File Upload Section */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Upload Replacement JSON File
        </label>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileUpload}
          disabled={!selectedIssueId}
          className="block w-full text-sm text-gray-900 border border-gray-300 rounded-md cursor-pointer bg-gray-50 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
        />
        {!selectedIssueId && (
          <p className="mt-1 text-xs text-gray-500">Select an issue first</p>
        )}
      </div>

      {/* JSON Content */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Or Paste Replacement JSON Content
        </label>
        <textarea
          value={jsonContent}
          onChange={(e) => {
            setJsonContent(e.target.value);
            setError(null);
          }}
          disabled={!selectedIssueId}
          rows={12}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal font-mono text-sm disabled:opacity-50 disabled:bg-gray-50"
          placeholder={selectedIssueId ? `{\n  "id": "${selectedIssueId}",\n  "title": "Updated Title",\n  "subtitle": "Updated Subtitle",\n  "sections": []\n}` : 'Select an issue first'}
        />
      </div>

      {/* Warning Message */}
      {selectedIssueId && jsonContent && (
        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
          <p className="text-sm text-yellow-800">
            <strong>Warning:</strong> This will completely replace all data for the selected issue. The existing content will be overwritten.
          </p>
        </div>
      )}

      {/* Update Button */}
      <button
        onClick={handleUpdate}
        disabled={isLoading || !selectedIssueId || !jsonContent.trim()}
        className={`w-full px-4 py-2 rounded-md font-medium transition-colors ${
          isLoading || !selectedIssueId || !jsonContent.trim()
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : 'bg-glamlink-teal text-white hover:bg-glamlink-teal-dark'
        }`}
      >
        {isLoading ? 'Updating...' : 'Replace Issue Content'}
      </button>
    </div>
  );
}