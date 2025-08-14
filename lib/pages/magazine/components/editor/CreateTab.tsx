'use client';

import { useState, useRef } from 'react';
import IssueEditForm from './IssueEditForm';
import magazineEditorService from '../../services/magazineEditorService';
import { MagazineIssue } from '../../types';

interface CreateTabProps {
  onSuccess: () => void;
}

type CreateMethod = 'form' | 'json';

export default function CreateTab({ onSuccess }: CreateTabProps) {
  const [method, setMethod] = useState<CreateMethod>('form');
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

  const handleJsonSubmit = async () => {
    if (!jsonContent.trim()) {
      setError('Please provide JSON content');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const issueData = JSON.parse(jsonContent);
      
      // Validate required fields
      if (!issueData.id || !issueData.title) {
        throw new Error('JSON must include "id" and "title" fields');
      }

      // Create the issue
      await magazineEditorService.createIssue(issueData);
      onSuccess();
    } catch (error: any) {
      setError(error.message || 'Failed to create issue');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = async (issueData: Partial<MagazineIssue>) => {
    setIsLoading(true);
    setError(null);

    try {
      await magazineEditorService.createIssue(issueData as MagazineIssue);
      onSuccess();
    } catch (error: any) {
      setError(error.message || 'Failed to create issue');
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Method Selector */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Creation Method
        </label>
        <select
          value={method}
          onChange={(e) => {
            setMethod(e.target.value as CreateMethod);
            setError(null);
            setJsonContent('');
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
        >
          <option value="form">Form (Recommended)</option>
          <option value="json">JSON Upload</option>
        </select>
      </div>

      {/* Error Display */}
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Form Method */}
      {method === 'form' && (
        <div>
          <IssueEditForm
            onSave={handleFormSubmit}
            onCancel={() => {}}
            isSaving={isLoading}
          />
        </div>
      )}

      {/* JSON Method */}
      {method === 'json' && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload JSON File
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="block w-full text-sm text-gray-900 border border-gray-300 rounded-md cursor-pointer bg-gray-50 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Or Paste JSON Content
            </label>
            <textarea
              value={jsonContent}
              onChange={(e) => {
                setJsonContent(e.target.value);
                setError(null);
              }}
              rows={12}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal font-mono text-sm"
              placeholder={`{
  "id": "2025-08-11",
  "title": "Issue Title",
  "subtitle": "Issue Subtitle",
  "issueNumber": 5,
  "issueDate": "2025-08-11",
  "coverImage": "/images/cover.jpg",
  "featured": false,
  "sections": []
}`}
            />
          </div>

          <button
            onClick={handleJsonSubmit}
            disabled={isLoading || !jsonContent.trim()}
            className={`w-full px-4 py-2 rounded-md font-medium transition-colors ${
              isLoading || !jsonContent.trim()
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-glamlink-teal text-white hover:bg-glamlink-teal-dark'
            }`}
          >
            {isLoading ? 'Creating...' : 'Create Issue from JSON'}
          </button>
        </div>
      )}
    </div>
  );
}