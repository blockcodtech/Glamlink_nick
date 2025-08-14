'use client';

import { useState } from 'react';
import { MagazineIssueSection } from '../../types';

interface SectionEditorProps {
  section: MagazineIssueSection;
  onUpdate: (section: MagazineIssueSection) => void;
  onClose: () => void;
}

const sectionTypes = [
  { value: 'featured-story', label: 'Featured Story' },
  { value: 'product-showcase', label: 'Product Showcase' },
  { value: 'provider-spotlight', label: 'Provider Spotlight' },
  { value: 'trend-report', label: 'Trend Report' },
  { value: 'beauty-tips', label: 'Beauty Tips' },
  { value: 'transformation', label: 'Transformation' },
  { value: 'cover-pro-feature', label: 'Cover Pro Feature' },
  { value: 'whats-new-glamlink', label: "What's New in Glamlink" },
  { value: 'top-treatment', label: 'Top Treatment' },
  { value: 'top-product-spotlight', label: 'Top Product Spotlight' },
  { value: 'maries-column', label: "Marie's Column" },
  { value: 'coin-drop', label: 'Coin Drop' },
  { value: 'glamlink-stories', label: 'Glamlink Stories' },
  { value: 'spotlight-city', label: 'Spotlight City' },
  { value: 'pro-tips', label: 'Pro Tips' },
  { value: 'event-roundup', label: 'Event Roundup' },
  { value: 'whats-hot-whats-out', label: "What's Hot, What's Out" },
  { value: 'quote-wall', label: 'Quote Wall' },
];

export default function SectionEditor({ section, onUpdate, onClose }: SectionEditorProps) {
  const [formData, setFormData] = useState(section);

  const handleFieldChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleContentFieldChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      content: {
        ...prev.content,
        [field]: value,
      } as any,
    }));
  };

  const handleSave = () => {
    onUpdate(formData);
    onClose();
  };

  const renderContentEditor = () => {
    const contentType = formData.type;

    switch (contentType) {
      case 'featured-story':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Hero Image URL</label>
              <input
                type="text"
                value={(formData.content as any).heroImage || ''}
                onChange={(e) => handleContentFieldChange('heroImage', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
                placeholder="/images/story-hero.jpg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Hero Image Alt Text</label>
              <input
                type="text"
                value={(formData.content as any).heroImageAlt || ''}
                onChange={(e) => handleContentFieldChange('heroImageAlt', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Author</label>
              <input
                type="text"
                value={(formData.content as any).author || ''}
                onChange={(e) => handleContentFieldChange('author', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Story Content</label>
              <textarea
                value={(formData.content as any).body || ''}
                onChange={(e) => handleContentFieldChange('body', e.target.value)}
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
                placeholder="Write your featured story here..."
              />
            </div>
          </div>
        );

      case 'cover-pro-feature':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Professional Name</label>
              <input
                type="text"
                value={(formData.content as any).professionalName || ''}
                onChange={(e) => handleContentFieldChange('professionalName', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Professional Title</label>
              <input
                type="text"
                value={(formData.content as any).professionalTitle || ''}
                onChange={(e) => handleContentFieldChange('professionalTitle', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pull Quote</label>
              <textarea
                value={(formData.content as any).pullQuote || ''}
                onChange={(e) => handleContentFieldChange('pullQuote', e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Journey Story</label>
              <textarea
                value={(formData.content as any).journey || ''}
                onChange={(e) => handleContentFieldChange('journey', e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Niche/Specialty</label>
              <input
                type="text"
                value={(formData.content as any).niche || ''}
                onChange={(e) => handleContentFieldChange('niche', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
              />
            </div>
          </div>
        );

      case 'top-product-spotlight':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
              <input
                type="text"
                value={(formData.content as any).productName || ''}
                onChange={(e) => handleContentFieldChange('productName', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Brand Name</label>
              <input
                type="text"
                value={(formData.content as any).brandName || ''}
                onChange={(e) => handleContentFieldChange('brandName', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                <input
                  type="number"
                  value={(formData.content as any).price || ''}
                  onChange={(e) => handleContentFieldChange('price', parseFloat(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Original Price</label>
                <input
                  type="number"
                  value={(formData.content as any).originalPrice || ''}
                  onChange={(e) => handleContentFieldChange('originalPrice', parseFloat(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product Image URL</label>
              <input
                type="text"
                value={(formData.content as any).productImage || ''}
                onChange={(e) => handleContentFieldChange('productImage', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={(formData.content as any).description || ''}
                onChange={(e) => handleContentFieldChange('description', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
              />
            </div>
          </div>
        );

      case 'maries-column':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Column Title</label>
              <input
                type="text"
                value={(formData.content as any).title || ''}
                onChange={(e) => handleContentFieldChange('title', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Opening Quote</label>
              <textarea
                value={(formData.content as any).openingQuote || ''}
                onChange={(e) => handleContentFieldChange('openingQuote', e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Main Content</label>
              <textarea
                value={(formData.content as any).mainContent || ''}
                onChange={(e) => handleContentFieldChange('mainContent', e.target.value)}
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Closing Thought</label>
              <textarea
                value={(formData.content as any).closingThought || ''}
                onChange={(e) => handleContentFieldChange('closingThought', e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
              />
            </div>
          </div>
        );

      default:
        return (
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">
              Content editor for "{contentType}" is not yet implemented.
              You can edit the JSON directly in the issue configuration file.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="space-y-4">
      <h4 className="text-lg font-medium text-gray-900">Edit Section</h4>
      
      {/* Basic Section Info */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Section Type</label>
          <select
            value={formData.type}
            onChange={(e) => handleFieldChange('type', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
          >
            {sectionTypes.map(type => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Section ID</label>
          <input
            type="text"
            value={formData.id}
            onChange={(e) => handleFieldChange('id', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
            placeholder="unique-section-id"
          />
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Section Title</label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => handleFieldChange('title', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
          placeholder="Enter section title"
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Section Subtitle</label>
        <input
          type="text"
          value={formData.subtitle || ''}
          onChange={(e) => handleFieldChange('subtitle', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
          placeholder="Optional subtitle"
        />
      </div>
      
      {/* Content Editor */}
      <div className="border-t pt-4">
        <h5 className="text-sm font-medium text-gray-700 mb-3">Section Content</h5>
        {renderContentEditor()}
      </div>
      
      {/* Actions */}
      <div className="flex justify-end space-x-3 pt-4 border-t">
        <button
          onClick={onClose}
          className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          className="px-4 py-2 bg-glamlink-teal text-white rounded-md hover:bg-glamlink-teal-dark transition-colors"
        >
          Save Section
        </button>
      </div>
    </div>
  );
}