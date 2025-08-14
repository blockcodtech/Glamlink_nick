'use client';

import { useState, useEffect } from 'react';
import { EditorIssue } from '../../services/magazineEditorService';
import { MagazineIssueSection } from '../../types';
import TabbedSectionEditor from './TabbedSectionEditor';
import PositionEditor from './PositionEditor';
import TemplateSelector from './TemplateSelector';
import ImageUploadField from './ImageUploadField';
import ImageGallery from './ImageGallery';
import magazineTemplateService, { MagazineTemplate } from '../../services/magazineTemplateService';
import TiptapEditor from './TiptapEditor';

// Use the shared TiptapEditor component
function RichTextEditor({ value, onChange, placeholder }: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <TiptapEditor
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      minHeight={100}
    />
  );
}

interface IssueEditFormProps {
  issue?: EditorIssue;
  onChange?: (updates: Partial<EditorIssue>) => void;
  onSave: ((newIssue: Partial<EditorIssue>) => void) | (() => void);
  onCancel: () => void;
  isSaving: boolean;
  isMobile?: boolean;
  onBreakpointSelect?: (breakpoint: string) => void;
  onCoverModeChange?: () => void;
  onSectionNavigation?: () => void;
  onSectionEdit?: (sectionId: string, sectionIndex: number) => void;
}

export default function IssueEditForm({ issue, onChange, onSave, onCancel, isSaving, isMobile = false, onBreakpointSelect, onCoverModeChange, onSectionNavigation, onSectionEdit }: IssueEditFormProps) {
  const [formData, setFormData] = useState<Partial<EditorIssue>>({
    id: '',
    urlId: '',
    title: '',
    subtitle: '',
    featuredPerson: '',
    featuredTitle: '',
    issueNumber: 1,
    issueDate: '',
    coverImage: '/images/cover_1_transparent.png',
    coverImageAlt: '',
    description: '',
    editorNote: '',
    featured: false,
    sections: [],
  });

  const [showPositionEditor, setShowPositionEditor] = useState(false);
  const [editingSectionIndex, setEditingSectionIndex] = useState<number | null>(null);
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [isNewIssue, setIsNewIssue] = useState(!issue);
  const [formSection, setFormSection] = useState<string>('basic-info'); // Default to basic info
  const [showImageGallery, setShowImageGallery] = useState(false);
  const [galleryTargetField, setGalleryTargetField] = useState<'cover' | 'background'>('cover');

  useEffect(() => {
    if (issue) {
      setFormData(issue);
      setIsNewIssue(false);
      // Don't reset form section when just switching tabs
      // The form section should persist across tab changes
    } else {
      setIsNewIssue(true);
      // Only reset when creating a new issue
      setFormSection('basic-info');
      setEditingSectionIndex(null);
    }
  }, [issue]);

  const handleInputChange = (field: keyof EditorIssue, value: any) => {
    const updates = { [field]: value };
    setFormData(prev => ({ ...prev, ...updates }));
    // Call onChange for live updates if provided
    if (onChange && issue) {
      onChange(updates);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.id || !formData.title || !formData.subtitle) {
      alert('Please fill in all required fields');
      return;
    }
    
    // If creating new issue, pass formData
    if (!issue) {
      (onSave as (newIssue: Partial<EditorIssue>) => void)(formData);
    } else {
      // If editing, just call onSave
      (onSave as () => void)();
    }
  };

  const handleAddSection = () => {
    const newSection: MagazineIssueSection = {
      id: `section-${Date.now()}`,
      type: 'featured-story',
      title: 'New Section',
      subtitle: '',
      content: {
        type: 'featured-story',
        heroImage: '/images/placeholder.png',
        heroImageAlt: '',
        body: '',
      },
    };
    
    const sections = [...(formData.sections || []), newSection];
    const updates = { sections };
    setFormData(prev => ({ ...prev, ...updates }));
    
    const newIndex = sections.length - 1;
    setEditingSectionIndex(newIndex);
    setFormSection(`edit-section-${newIndex}`);
    
    // Call onChange for live updates if provided
    if (onChange && issue) {
      onChange(updates);
    }
  };

  const handleUpdateSection = (index: number, updatedSection: MagazineIssueSection) => {
    // For Marie's Corner, ensure title is in content
    if (updatedSection.type === 'maries-corner' && updatedSection.title) {
      updatedSection.content = {
        ...updatedSection.content,
        title: updatedSection.title
      } as any;
    }
    
    const sections = [...(formData.sections || [])];
    sections[index] = updatedSection;
    const updates = { sections };
    setFormData(prev => ({ ...prev, ...updates }));
    
    // Call onChange for live updates if provided
    if (onChange && issue) {
      onChange(updates);
    }
  };

  const handleDeleteSection = (index: number) => {
    const sections = [...(formData.sections || [])];
    sections.splice(index, 1);
    const updates = { sections };
    setFormData(prev => ({ ...prev, ...updates }));
    
    // If we're deleting the section being edited, reset to sections view
    if (editingSectionIndex === index) {
      setEditingSectionIndex(null);
      setFormSection('sections');
    } else if (editingSectionIndex !== null && editingSectionIndex > index) {
      // Adjust the editing index if we deleted a section before it
      setEditingSectionIndex(editingSectionIndex - 1);
      setFormSection(`edit-section-${editingSectionIndex - 1}`);
    }
    
    // Call onChange for live updates if provided
    if (onChange && issue) {
      onChange(updates);
    }
  };

  const handleMoveSection = (index: number, direction: 'up' | 'down') => {
    const sections = [...(formData.sections || [])];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (newIndex < 0 || newIndex >= sections.length) return;
    
    [sections[index], sections[newIndex]] = [sections[newIndex], sections[index]];
    const updates = { sections };
    setFormData(prev => ({ ...prev, ...updates }));
    
    // Call onChange for live updates if provided
    if (onChange && issue) {
      onChange(updates);
    }
  };

  const handleApplyTemplate = (template: MagazineTemplate) => {
    // Apply the template to the current form data
    const templateData = magazineTemplateService.applyTemplateToIssue(template, {
      id: formData.id,
      title: formData.title,
      subtitle: formData.subtitle,
      issueNumber: formData.issueNumber,
      issueDate: formData.issueDate,
      description: formData.description,
      coverImage: formData.coverImage,
      coverImageAlt: formData.coverImageAlt,
      featured: formData.featured,
      editorNote: formData.editorNote,
      featuredPerson: formData.featuredPerson,
      featuredTitle: formData.featuredTitle,
    });
    
    setFormData(templateData);
    setShowTemplateSelector(false);
    
    // Show success message
    alert(`Applied "${template.name}" template with ${template.sections.length} sections`);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Form Section Selector */}
      <div className="bg-white rounded-lg p-4">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-gray-700">
            Form Section
          </label>
          <select
            value={formSection}
            onChange={(e) => {
              setFormSection(e.target.value);
              // If switching away from edit mode, clear the editing index
              if (!e.target.value.startsWith('edit-section-')) {
                setEditingSectionIndex(null);
              }
              // Navigate to Cover preview when Cover Configuration is selected
              if (e.target.value === 'cover-config' && onCoverModeChange) {
                onCoverModeChange();
              }
              // Navigate to Magazine Pages preview when Sections is selected
              if (e.target.value === 'sections' && onSectionNavigation) {
                onSectionNavigation();
              }
            }}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
          >
            <option value="basic-info">Basic Info</option>
            <option value="cover-config">Cover Configuration</option>
            {isNewIssue && <option value="template">Template</option>}
            <option value="sections">Sections</option>
            {/* Dynamic edit option when editing a section */}
            {editingSectionIndex !== null && formData.sections && formData.sections[editingSectionIndex] && (
              <option value={`edit-section-${editingSectionIndex}`}>
                Edit Section: {formData.sections[editingSectionIndex].title || `Section ${editingSectionIndex + 1}`}
              </option>
            )}
            <option value="all">All Fields</option>
          </select>
        </div>
      </div>

      {/* Basic Information */}
      {(formSection === 'basic-info' || formSection === 'all') && (
      <div className="bg-white rounded-lg">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Issue ID (YYYY-MM-DD) *
            </label>
            <input
              type="text"
              value={formData.id || ''}
              onChange={(e) => handleInputChange('id', e.target.value)}
              placeholder="2025-08-25"
              pattern="^\d{4}-\d{2}-\d{2}$"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
              required
              disabled={!!issue}
            />
          </div>

          {/* URL ID */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              URL ID (e.g., issue-1)
            </label>
            <input
              type="text"
              value={formData.urlId || ''}
              onChange={(e) => handleInputChange('urlId', e.target.value)}
              placeholder="issue-1"
              pattern="^[a-z0-9-]+$"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
            />
            <p className="text-xs text-gray-500 mt-1">
              URL-friendly identifier for this issue (optional). Will be used in URLs like /magazine/issue-1
            </p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Issue Number *
            </label>
            <input
              type="number"
              value={formData.issueNumber || 1}
              onChange={(e) => handleInputChange('issueNumber', parseInt(e.target.value))}
              min="1"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
              required
            />
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title *
            </label>
            <input
              type="text"
              value={formData.title || ''}
              onChange={(e) => handleInputChange('title', e.target.value)}
              placeholder="Summer Beauty Edition"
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
              value={formData.subtitle || ''}
              onChange={(e) => handleInputChange('subtitle', e.target.value)}
              placeholder="Your guide to radiant summer beauty"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
              required
            />
          </div>
        </div>
        
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Issue Date *
          </label>
          <input
            type="date"
            value={formData.issueDate || ''}
            onChange={(e) => handleInputChange('issueDate', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
            required
          />
        </div>
        
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description *
          </label>
          <RichTextEditor
            value={formData.description || ''}
            onChange={(value) => handleInputChange('description', value)}
            placeholder="Enter magazine issue description..."
          />
        </div>
        
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Editor's Note
          </label>
          <RichTextEditor
            value={formData.editorNote || ''}
            onChange={(value) => handleInputChange('editorNote', value)}
            placeholder="Enter editor's note..."
          />
        </div>
        
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Cover Quote
          </label>
          <RichTextEditor
            value={formData.coverQuote || ''}
            onChange={(value) => handleInputChange('coverQuote', value)}
            placeholder="Enter cover quote..."
          />
          <p className="text-xs text-gray-500 mt-1">
            Optional quote to display on the cover page. Style it like a pull quote from the featured person.
          </p>
        </div>
        
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Quote Position
          </label>
          <select
            value={formData.coverQuotePosition || 'above-description'}
            onChange={(e) => handleInputChange('coverQuotePosition', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
          >
            <option value="in-image">In Image (After subtitle, white text)</option>
            <option value="above-description">Above Description (After featuring text)</option>
          </select>
          <p className="text-xs text-gray-500 mt-1">
            Choose where the quote appears on the cover page.
          </p>
        </div>
      </div>
      )}

      {/* Cover Configuration */}
      {(formSection === 'cover-config' || formSection === 'all') && (
      <div className="bg-white rounded-lg">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Cover Configuration</h3>
        
        {/* Single Cover Display Selector */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cover Display to use
          </label>
          <select
            value={formData.coverDisplayMode || (formData.useCoverBackground ? 'background' : 'html')}
            onChange={(e) => {
              const mode = e.target.value as 'html' | 'background';
              // Update both coverDisplayMode and useCoverBackground
              handleInputChange('coverDisplayMode', mode);
              handleInputChange('useCoverBackground', mode === 'background');
              // Switch to Cover preview tab when changing cover mode
              if (onCoverModeChange) {
                onCoverModeChange();
              }
            }}
            className="w-full md:w-auto px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
          >
            <option value="html">HTML Cover (Magazine frame with dynamic text)</option>
            <option value="background">Background Image Cover (Full image without frame)</option>
          </select>
          <p className="text-xs text-gray-500 mt-1">
            This determines both what fields you can edit and what readers see on the magazine page.
          </p>
        </div>
        
        {/* HTML Cover Mode */}
        {(formData.coverDisplayMode === 'html' || (!formData.coverDisplayMode && !formData.useCoverBackground)) && (
          <div className="space-y-6">
            {/* Cover Image Upload */}
            <div>
              <ImageUploadField
                value={formData.coverImage || ''}
                onChange={(url) => handleInputChange('coverImage', url)}
                onGalleryClick={() => {
                  setGalleryTargetField('cover');
                  setShowImageGallery(true);
                }}
                issueId={formData.id || 'temp'}
                imageType="cover"
                label="Cover Image"
                placeholder="/images/cover.png"
                required
              />
            </div>
            
            {/* Alt Text */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cover Image Alt Text *
              </label>
              <input
                type="text"
                value={formData.coverImageAlt || ''}
                onChange={(e) => handleInputChange('coverImageAlt', e.target.value)}
                placeholder="Description of cover image"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
                required
              />
            </div>
            
            {/* Featured Person and Title */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Featured Person
                </label>
                <input
                  type="text"
                  value={formData.featuredPerson || ''}
                  onChange={(e) => handleInputChange('featuredPerson', e.target.value)}
                  placeholder="MELANIE MARKS"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Featured Title
                </label>
                <input
                  type="text"
                  value={formData.featuredTitle || ''}
                  onChange={(e) => handleInputChange('featuredTitle', e.target.value)}
                  placeholder="Founder & CEO"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
                />
              </div>
            </div>
            
            {/* Position Editor - Always visible for HTML mode */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="text-sm font-semibold text-gray-900 mb-3">Text Position Editor</h4>
              <PositionEditor
                issueId={formData.id || ''}
                initialConfig={(formData as any)}
                onUpdate={(config) => {
                  setFormData(prev => ({ ...prev, ...config }));
                  // Call onChange for live updates if provided
                  if (onChange && issue) {
                    onChange(config);
                  }
                }}
                onBreakpointSelect={onBreakpointSelect}
              />
            </div>
          </div>
        )}
        
        {/* Background Image Mode */}
        {(formData.coverDisplayMode === 'background' || (!formData.coverDisplayMode && formData.useCoverBackground)) && (
          <div className="space-y-4">
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-sm text-amber-800">
                <strong>Background Image Mode:</strong> Upload a complete magazine cover with all text embedded in the image. 
                Text positioning controls are disabled in this mode.
              </p>
            </div>
            
            <ImageUploadField
              value={formData.coverBackgroundImage || ''}
              onChange={(url) => handleInputChange('coverBackgroundImage', url)}
              onGalleryClick={() => {
                setGalleryTargetField('background');
                setShowImageGallery(true);
              }}
              issueId={formData.id || 'temp'}
              imageType="background"
              label="Cover Background Image"
              placeholder="/images/magazine-cover-with-text.png"
            />
            
            {/* Alt Text for Background Image */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cover Background Image Alt Text *
              </label>
              <input
                type="text"
                value={formData.coverImageAlt || ''}
                onChange={(e) => handleInputChange('coverImageAlt', e.target.value)}
                placeholder="Description of cover image for accessibility"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
                required
              />
            </div>
          </div>
        )}
      </div>
      )}

      {/* Template Selector for New Issues */}
      {isNewIssue && (formSection === 'template' || formSection === 'all') && (
        <div className="bg-white rounded-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Template</h3>
            <button
              type="button"
              onClick={() => setShowTemplateSelector(!showTemplateSelector)}
              className="text-sm text-glamlink-teal hover:text-glamlink-teal-dark"
            >
              {showTemplateSelector ? 'Hide Templates' : 'Choose Template'}
            </button>
          </div>
          
          {showTemplateSelector && (
            <TemplateSelector
              onSelectTemplate={handleApplyTemplate}
              currentTemplateId={formData.sections && formData.sections.length === 10 ? 'standard' : undefined}
            />
          )}
          
          {!showTemplateSelector && formData.sections && formData.sections.length > 0 && (
            <div className="p-3 bg-green-50 rounded-lg">
              <p className="text-sm text-green-800">
                Template applied with {formData.sections.length} sections. You can customize them below.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Section Editor - Shows when editing a specific section */}
      {formSection.startsWith('edit-section-') && editingSectionIndex !== null && formData.sections && formData.sections[editingSectionIndex] && (
        <div className="bg-white rounded-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Editing: {formData.sections[editingSectionIndex].title || `Section ${editingSectionIndex + 1}`}
            </h3>
            <button
              type="button"
              onClick={() => {
                setEditingSectionIndex(null);
                setFormSection('sections');
              }}
              className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
            >
              ← Back to Sections
            </button>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <TabbedSectionEditor
              section={formData.sections[editingSectionIndex]}
              onUpdate={(updatedSection) => handleUpdateSection(editingSectionIndex, updatedSection)}
              onClose={() => {
                setEditingSectionIndex(null);
                setFormSection('sections');
              }}
            />
          </div>
        </div>
      )}

      {/* Sections Management */}
      {(formSection === 'sections' || formSection === 'all') && (
      <div className="bg-white rounded-lg">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Sections</h3>
          <div className="flex items-center space-x-2">
            {isNewIssue && (
              <button
                type="button"
                onClick={() => setShowTemplateSelector(!showTemplateSelector)}
                className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-md hover:bg-gray-200 transition-colors"
              >
                Use Template
              </button>
            )}
            <button
              type="button"
              onClick={handleAddSection}
              className="px-3 py-1 bg-glamlink-teal text-white text-sm rounded-md hover:bg-glamlink-teal-dark transition-colors"
            >
              Add Section
            </button>
          </div>
        </div>
        
        {formData.sections && formData.sections.length > 0 ? (
          <div className="space-y-2">
            {formData.sections.map((section, index) => (
              <div
                key={section.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-medium text-gray-500">#{index + 1}</span>
                    <span className="text-sm font-medium text-gray-900">{section.title}</span>
                    <span className="text-xs px-2 py-1 bg-gray-200 text-gray-600 rounded">
                      {section.type}
                    </span>
                  </div>
                  {section.subtitle && (
                    <p className="text-sm text-gray-600 mt-1">{section.subtitle}</p>
                  )}
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => handleMoveSection(index, 'up')}
                    disabled={index === 0}
                    className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                    title="Move up"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveSection(index, 'down')}
                    disabled={index === formData.sections!.length - 1}
                    className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                    title="Move down"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSectionIndex(index);
                      setFormSection(`edit-section-${index}`);
                      // Navigate to Sections preview and select this section
                      if (onSectionEdit && section.id) {
                        onSectionEdit(section.id, index);
                      }
                    }}
                    className="px-2 py-1 text-sm text-blue-600 hover:text-blue-800"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSection(index)}
                    className="px-2 py-1 text-sm text-red-600 hover:text-red-800"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 text-center py-8">
            No sections added yet. Click "Add Section" to create content.
          </p>
        )}
      </div>
      )}

      {/* Form Actions */}
      <div className="flex justify-end space-x-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="px-4 py-2 bg-glamlink-teal text-white rounded-md hover:bg-glamlink-teal-dark transition-colors disabled:opacity-50"
        >
          {isSaving ? 'Saving...' : issue ? 'Update Issue' : 'Create Issue'}
        </button>
      </div>

      {/* Image Gallery Modal */}
      <ImageGallery
        isOpen={showImageGallery}
        onClose={() => setShowImageGallery(false)}
        onSelect={(url) => {
          if (galleryTargetField === 'cover') {
            handleInputChange('coverImage', url);
          } else if (galleryTargetField === 'background') {
            handleInputChange('coverBackgroundImage', url);
          }
          setShowImageGallery(false);
        }}
        currentImageType={galleryTargetField}
      />
    </form>
  );
}