'use client';

import { useState, useEffect } from 'react';
import { MagazineIssueSection } from '../../types';
import { getSectionSchema, getDefaultValues, sectionSchemas } from '../../config/sectionSchemas';
import DynamicFieldRenderer from './DynamicFieldRenderer';
import SectionLibrary from './SectionLibrary';
import { validateSectionContent, formatJSON, parseJSON } from '../../utils/jsonValidator';
import { getFormattedExample } from '../../utils/sectionExamples';

interface SectionEditorProps {
  section: MagazineIssueSection;
  onUpdate: (section: MagazineIssueSection) => void;
  onClose: () => void;
}

export default function SectionEditor({ section, onUpdate, onClose }: SectionEditorProps) {
  const [formData, setFormData] = useState(section);
  const [showLibrary, setShowLibrary] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [editorMode, setEditorMode] = useState<'form' | 'json'>('form');
  const [jsonText, setJsonText] = useState('');
  const [jsonError, setJsonError] = useState('');
  const [showExample, setShowExample] = useState(false);

  // Get schema for current section type
  const schema = getSectionSchema(formData.type);

  useEffect(() => {
    // When section type changes, update content with default values
    if (schema) {
      const defaults = getDefaultValues(schema);
      setFormData(prev => {
        // Merge defaults with existing content, but ensure defaults for undefined fields
        const existingContent = prev.content || {};
        const mergedContent: any = { ...existingContent };
        
        // Apply defaults only for undefined fields
        Object.keys(defaults).forEach(key => {
          if (mergedContent[key] === undefined) {
            mergedContent[key] = defaults[key];
          }
        });
        
        mergedContent.type = formData.type;
        
        return {
          ...prev,
          content: mergedContent
        };
      });
    }
  }, [formData.type]);

  // Sync JSON text when switching to JSON mode
  useEffect(() => {
    if (editorMode === 'json') {
      const contentOnly = formData.content || {};
      setJsonText(JSON.stringify(contentOnly, null, 2));
      setJsonError('');
    }
  }, [editorMode, formData.content]);

  const handleFieldChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleContentFieldChange = (field: string, value: any) => {
    setFormData(prev => {
      const newContent = {
        ...prev.content,
        [field]: value,
      } as any;
      
      // Clear conditional fields when their condition changes
      if (schema) {
        // Handle top-level conditional fields (like heroVideoType)
        if (field === 'heroVideoType' || field === 'articleVideoType') {
          schema.fields.forEach(schemaField => {
            if (schemaField.condition && schemaField.condition.field === field) {
              // If this field's condition doesn't match the new value, clear it
              if (schemaField.condition.value !== value) {
                delete newContent[schemaField.name];
              }
            }
          });
        }
        
        // Handle nested object fields (like mainStory.articleVideoType)
        if (field === 'mainStory') {
          const mainStoryValue = value as any;
          if (mainStoryValue && mainStoryValue.articleVideoType !== undefined) {
            // Find the mainStory field schema
            const mainStoryField = schema.fields.find(f => f.name === 'mainStory');
            if (mainStoryField && mainStoryField.fields) {
              mainStoryField.fields.forEach(nestedField => {
                if (nestedField.condition && nestedField.condition.field === 'articleVideoType') {
                  // If this nested field's condition doesn't match the new value, clear it
                  if (nestedField.condition.value !== mainStoryValue.articleVideoType) {
                    delete mainStoryValue[nestedField.name];
                  }
                }
              });
              // Update the newContent with the cleaned mainStory
              newContent.mainStory = mainStoryValue;
            }
          }
        }
      }
      
      return {
        ...prev,
        content: newContent,
      };
    });
  };

  const handleSave = () => {
    // Basic validation
    const newErrors: Record<string, string> = {};
    
    if (!formData.id) {
      newErrors.id = 'Section ID is required';
    }
    if (!formData.title) {
      newErrors.title = 'Section title is required';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    onUpdate(formData);
    onClose();
  };

  const handleSelectFromLibrary = (sectionType: string) => {
    const newSchema = getSectionSchema(sectionType);
    if (newSchema) {
      const defaults = getDefaultValues(newSchema);
      setFormData(prev => ({
        ...prev,
        type: sectionType as any,
        content: {
          ...defaults,
          type: sectionType
        } as any
      }));
      setShowLibrary(false);
    }
  };

  // Handle JSON text changes
  const handleJsonChange = (value: string) => {
    setJsonText(value);
    setJsonError(''); // Clear error while typing
  };

  // Format JSON
  const handleFormatJson = () => {
    const formatted = formatJSON(jsonText);
    if (formatted) {
      setJsonText(formatted);
      setJsonError('');
    } else {
      setJsonError('Invalid JSON format');
    }
  };

  // Apply JSON to form
  const handleApplyJson = () => {
    const { data, error } = parseJSON(jsonText);
    
    if (error) {
      setJsonError(error);
      return;
    }

    // Validate the JSON structure
    const validation = validateSectionContent(data, formData.type);
    if (!validation.valid) {
      setJsonError(validation.error || 'Invalid content structure');
      return;
    }

    // Apply the valid JSON to form data
    setFormData(prev => ({
      ...prev,
      content: data as any
    }));
    
    setJsonError('');
    setEditorMode('form'); // Switch back to form view
  };

  // Copy JSON to clipboard
  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(jsonText);
      // You could add a toast notification here
    } catch (err) {
      console.error('Failed to copy JSON:', err);
    }
  };

  // Load example JSON
  const handleLoadExample = () => {
    const example = getFormattedExample(formData.type);
    setJsonText(example);
    setJsonError('');
    setShowExample(false);
  };

  return (
    <div className="space-y-4 max-h-[80vh] overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between sticky top-0 bg-white pb-2 border-b z-10">
        <h4 className="text-lg font-medium text-gray-900">Edit Section</h4>
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => setEditorMode(editorMode === 'form' ? 'json' : 'form')}
            className="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded-md hover:bg-purple-200 font-medium"
          >
            {editorMode === 'form' ? '{ } Update JSON' : '📝 Form View'}
          </button>
          <button
            type="button"
            onClick={() => setShowLibrary(!showLibrary)}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
          >
            {showLibrary ? 'Hide Library' : 'Section Library'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Section Library */}
      {showLibrary && (
        <div className="mb-4">
          <SectionLibrary
            onSelect={handleSelectFromLibrary}
            currentType={formData.type}
          />
        </div>
      )}

      {/* JSON Editor Mode */}
      {editorMode === 'json' ? (
        <div className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h5 className="text-sm font-medium text-gray-700">
                JSON Editor - {schema?.label || formData.type}
              </h5>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={handleLoadExample}
                  className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                  title="Load example JSON for this section type"
                >
                  📋 Example
                </button>
                <button
                  type="button"
                  onClick={handleFormatJson}
                  className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                  title="Format JSON"
                >
                  ✨ Format
                </button>
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                  title="Copy to clipboard"
                >
                  📋 Copy
                </button>
              </div>
            </div>
            
            <div className="text-xs text-gray-600 mb-2">
              Edit the content JSON below. The structure must match the expected format for "{formData.type}" section type.
            </div>

            <textarea
              value={jsonText}
              onChange={(e) => handleJsonChange(e.target.value)}
              className="w-full h-96 p-3 font-mono text-sm bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
              placeholder="Enter JSON content here..."
              spellCheck={false}
            />

            {/* JSON Error Display */}
            {jsonError && (
              <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-700 font-medium">❌ Validation Error</p>
                <p className="text-xs text-red-600 mt-1">{jsonError}</p>
              </div>
            )}

            {/* JSON Actions */}
            <div className="mt-4 flex justify-between items-center">
              <div className="text-xs text-gray-500">
                💡 Tip: Use the "Example" button to see the expected structure
              </div>
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => setEditorMode('form')}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApplyJson}
                  disabled={!!jsonError}
                  className={`px-3 py-1 text-sm rounded-md ${
                    jsonError
                      ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                      : 'bg-glamlink-teal text-white hover:bg-glamlink-teal-dark'
                  }`}
                >
                  Apply JSON
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
      {/* Basic Section Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Section Type
          </label>
          <select
            value={formData.type}
            onChange={(e) => handleSelectFromLibrary(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
          >
            {Object.entries(sectionSchemas).map(([key, schema]) => (
              <option key={key} value={key}>
                {schema.label}
              </option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Section ID *
          </label>
          <input
            type="text"
            value={formData.id}
            onChange={(e) => handleFieldChange('id', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
            placeholder="unique-section-id"
          />
          {errors.id && <p className="mt-1 text-xs text-red-600">{errors.id}</p>}
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Section Title *
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => handleFieldChange('title', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
          placeholder="Enter section title"
        />
        {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title}</p>}
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Section Subtitle
        </label>
        <input
          type="text"
          value={formData.subtitle || ''}
          onChange={(e) => handleFieldChange('subtitle', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
          placeholder="Optional subtitle"
        />
      </div>
      
      {/* Dynamic Content Fields */}
      {schema && (
        <div className="border-t pt-4">
          <h5 className="text-sm font-medium text-gray-700 mb-3">
            Section Content - {schema.label}
          </h5>
          {schema.description && (
            <p className="text-sm text-gray-500 mb-4">{schema.description}</p>
          )}
          
          <div className="space-y-4">
            {schema.fields
              .filter(field => {
                // Filter fields based on conditions
                if (!field.condition) return true;
                
                // Get the condition field value
                let conditionFieldValue = (formData.content as any)[field.condition.field];
                
                // If the condition field is undefined, use its default value from the schema
                if (conditionFieldValue === undefined) {
                  const conditionField = schema.fields.find(f => f.name === field.condition!.field);
                  if (conditionField && conditionField.defaultValue !== undefined) {
                    conditionFieldValue = conditionField.defaultValue;
                  }
                }
                
                return conditionFieldValue === field.condition.value;
              })
              .map(field => (
                <DynamicFieldRenderer
                  key={field.name}
                  field={field}
                  value={(formData.content as any)[field.name]}
                  onChange={(value) => handleContentFieldChange(field.name, value)}
                  error={errors[`content.${field.name}`]}
                  sectionType={formData.type}
                  formData={formData.content}
                />
              ))}
          </div>
        </div>
      )}
      
      {/* No Schema Warning */}
      {!schema && (
        <div className="p-4 bg-yellow-50 rounded-lg">
          <p className="text-sm text-yellow-800">
            No schema defined for section type "{formData.type}". 
            You can still edit basic properties, but content fields won't be available.
          </p>
        </div>
      )}
      </>
      )}
      
      {/* Actions */}
      <div className="flex justify-end space-x-3 pt-4 border-t sticky bottom-0 bg-white">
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