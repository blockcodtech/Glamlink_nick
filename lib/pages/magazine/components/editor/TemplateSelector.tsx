'use client';

import { useState } from 'react';
import magazineTemplateService, { MagazineTemplate } from '../../services/magazineTemplateService';

interface TemplateSelectorProps {
  onSelectTemplate: (template: MagazineTemplate) => void;
  currentTemplateId?: string;
}

export default function TemplateSelector({ onSelectTemplate, currentTemplateId }: TemplateSelectorProps) {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(currentTemplateId || 'standard');
  const templates = magazineTemplateService.getAllTemplates();

  const handleSelectTemplate = (template: MagazineTemplate) => {
    setSelectedTemplateId(template.id);
    onSelectTemplate(template);
  };

  return (
    <div className="bg-white rounded-lg p-4">
      <h3 className="text-sm font-semibold text-gray-900 mb-4">Choose a Template</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {templates.map((template) => (
          <button
            key={template.id}
            onClick={() => handleSelectTemplate(template)}
            className={`relative p-4 rounded-lg border-2 transition-all text-left ${
              selectedTemplateId === template.id
                ? 'border-glamlink-teal bg-glamlink-teal/5'
                : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
            }`}
          >
            {/* Default Badge */}
            {template.isDefault && (
              <span className="absolute top-2 right-2 px-2 py-1 bg-glamlink-teal text-white text-xs rounded-full">
                Default
              </span>
            )}
            
            {/* Template Info */}
            <div className="space-y-2">
              <h4 className="font-medium text-gray-900">{template.name}</h4>
              <p className="text-sm text-gray-600">{template.description}</p>
              
              {/* Section Count */}
              <div className="flex items-center justify-between pt-2 border-t">
                <span className="text-xs text-gray-500">
                  {template.sections.length} sections
                </span>
                {selectedTemplateId === template.id && (
                  <svg className="w-5 h-5 text-glamlink-teal" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
              
              {/* Preview of sections */}
              {template.sections.length > 0 && (
                <div className="pt-2">
                  <p className="text-xs text-gray-500 mb-1">Includes:</p>
                  <div className="flex flex-wrap gap-1">
                    {template.sections.slice(0, 3).map((section, idx) => (
                      <span 
                        key={idx} 
                        className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded"
                      >
                        {section.title}
                      </span>
                    ))}
                    {template.sections.length > 3 && (
                      <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                        +{template.sections.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </button>
        ))}
      </div>
      
      {/* Template Details */}
      {selectedTemplateId === 'standard' && (
        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
          <div className="flex items-start space-x-2">
            <svg className="w-5 h-5 text-blue-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <div className="flex-1">
              <p className="text-sm text-blue-900 font-medium">Standard Template</p>
              <p className="text-sm text-blue-700 mt-1">
                This template is based on the successful format of Issue #1 (2025-08-04). 
                It includes all 10 essential sections that have proven to engage readers and 
                drive business results.
              </p>
            </div>
          </div>
        </div>
      )}
      
      {/* Action Buttons */}
      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={() => {
            const template = templates.find(t => t.id === selectedTemplateId);
            if (template) onSelectTemplate(template);
          }}
          className="px-4 py-2 bg-glamlink-teal text-white rounded-md hover:bg-glamlink-teal-dark transition-colors text-sm"
        >
          Apply Template
        </button>
      </div>
    </div>
  );
}