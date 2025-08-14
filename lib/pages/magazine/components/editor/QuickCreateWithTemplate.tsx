'use client';

import { useState } from 'react';
import magazineTemplateService from '../../services/magazineTemplateService';
import { EditorIssue } from '../../services/magazineEditorService';

interface QuickCreateWithTemplateProps {
  onCreateIssue: (issue: Partial<EditorIssue>) => void;
  onClose: () => void;
}

export default function QuickCreateWithTemplate({ onCreateIssue, onClose }: QuickCreateWithTemplateProps) {
  const [formData, setFormData] = useState({
    id: '',
    title: 'The Glamlink Edit',
    subtitle: '',
    issueNumber: 1,
    issueDate: '',
    description: '',
    useStandardTemplate: true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.id || !formData.title || !formData.subtitle || !formData.issueDate) {
      alert('Please fill in all required fields');
      return;
    }

    if (formData.useStandardTemplate) {
      // Create issue with standard template
      const newIssue = magazineTemplateService.createIssueFromTemplate(
        'standard',
        {
          id: formData.id,
          title: formData.title,
          subtitle: formData.subtitle,
          issueNumber: formData.issueNumber,
          issueDate: formData.issueDate,
          description: formData.description,
        }
      );
      
      // Apply standard template cover config
      const template = magazineTemplateService.getStandardTemplate();
      if (template.coverConfig) {
        Object.assign(newIssue, template.coverConfig);
      }
      
      onCreateIssue(newIssue as Partial<EditorIssue>);
    } else {
      // Create blank issue
      onCreateIssue({
        id: formData.id,
        title: formData.title,
        subtitle: formData.subtitle,
        issueNumber: formData.issueNumber,
        issueDate: formData.issueDate,
        description: formData.description,
        coverImage: '/images/cover_1_transparent.png',
        coverImageAlt: `${formData.title} Cover`,
        featured: false,
        editorNote: '',
        sections: [],
      });
    }
  };

  // Generate default ID based on date
  const generateId = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full mx-4 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Quick Create Magazine Issue</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Template Selection */}
          <div className="bg-blue-50 rounded-lg p-4">
            <label className="flex items-start space-x-3">
              <input
                type="checkbox"
                checked={formData.useStandardTemplate}
                onChange={(e) => setFormData(prev => ({ ...prev, useStandardTemplate: e.target.checked }))}
                className="mt-1"
              />
              <div>
                <p className="font-medium text-gray-900">Use Standard Template</p>
                <p className="text-sm text-gray-600 mt-1">
                  Automatically create issue with the proven 10-section layout from Issue #1 (2025-08-04).
                  You can customize the content after creation.
                </p>
              </div>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Issue ID (YYYY-MM-DD) *
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={formData.id}
                  onChange={(e) => setFormData(prev => ({ ...prev, id: e.target.value }))}
                  placeholder="2025-08-25"
                  pattern="^\d{4}-\d{2}-\d{2}$"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
                  required
                />
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, id: generateId() }))}
                  className="px-3 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 text-sm"
                >
                  Today
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Issue Number *
              </label>
              <input
                type="number"
                value={formData.issueNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, issueNumber: parseInt(e.target.value) }))}
                min="1"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="The Glamlink Edit"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Subtitle *
            </label>
            <input
              type="text"
              value={formData.subtitle}
              onChange={(e) => setFormData(prev => ({ ...prev, subtitle: e.target.value }))}
              placeholder="Issue #2: Fall Beauty Edition"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Issue Date *
            </label>
            <input
              type="date"
              value={formData.issueDate}
              onChange={(e) => setFormData(prev => ({ ...prev, issueDate: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
              placeholder="Brief description of this issue..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
              required
            />
          </div>

          {formData.useStandardTemplate && (
            <div className="bg-green-50 rounded-lg p-4">
              <h4 className="text-sm font-medium text-green-900 mb-2">Standard Template Sections:</h4>
              <div className="grid grid-cols-2 gap-2 text-xs text-green-700">
                <div>• Cover Pro Feature</div>
                <div>• What's New in Glamlink</div>
                <div>• Top Treatment</div>
                <div>• Top Product Spotlight</div>
                <div>• Marie's Column</div>
                <div>• Coin Drop</div>
                <div>• Glamlink Stories</div>
                <div>• Spotlight City</div>
                <div>• Pro Tips</div>
                <div>• Quote Wall</div>
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-glamlink-teal text-white rounded-md hover:bg-glamlink-teal-dark transition-colors"
            >
              Create Issue {formData.useStandardTemplate ? 'with Template' : ''}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}