'use client';

import { useState, useEffect } from 'react';
import { MagazineIssueSection } from '../../types';
import { getSectionSchema, getDefaultValues } from '../../config/sectionSchemas';
import DynamicFieldRenderer from './DynamicFieldRenderer';
import StyleFieldRow, { PresetSelector } from './StyleFieldRow';
import { CompactStylePreview } from './StylePreview';
import SectionLibrary from './SectionLibrary';
import BackgroundSettings from './BackgroundSettings';
import BackgroundSettingsMulti from './BackgroundSettingsMulti';
import { validateSectionContent, formatJSON, parseJSON } from '../../utils/jsonValidator';
import { getFormattedExample } from '../../utils/sectionExamples';
import { 
  getUniversalLayoutPreset, 
  mergeUniversalStyleSettings,
  universalLayoutPresets 
} from '../../config/universalStyles';
import { Toast } from '@/lib/components/ui';

interface TabbedSectionEditorProps {
  section: MagazineIssueSection;
  onUpdate: (section: MagazineIssueSection) => void;
  onClose: () => void;
}

type TabType = 'header-style' | 'content' | 'json';

// Helper function to get friendly section names
const getSectionTypeName = (type: string): string => {
  const typeNames: Record<string, string> = {
    'featured-story': 'Featured Story',
    'product-showcase': 'Product Showcase',
    'provider-spotlight': 'Provider Spotlight',
    'trend-report': 'Trend Report',
    'beauty-tips': 'Beauty Tips',
    'transformation': 'Transformation',
    'catalog-section': 'Catalog Section',
    'founder-story': 'Founder Story',
    'table-of-contents': 'Table of Contents',
    'cover-pro-feature': 'Cover Pro Feature',
    'whats-new-glamlink': "What's New in Glamlink",
    'top-treatment': 'Top Treatment',
    'top-product-spotlight': 'Top Product Spotlight',
    'maries-column': "Marie's Column",
    'maries-corner': "Marie's Corner",
    'coin-drop': 'Coin Drop',
    'glamlink-stories': 'Glamlink Stories',
    'spotlight-city': 'Spotlight City',
    'pro-tips': 'Pro Tips',
    'event-roundup': 'Event Roundup',
    'whats-hot-whats-out': "What's Hot, What's Out",
    'quote-wall': 'Quote Wall',
    'rising-star': 'Rising Star',
    'magazine-closing': 'Closing Spread'
  };
  return typeNames[type] || type;
};

export default function TabbedSectionEditor({ section, onUpdate, onClose }: TabbedSectionEditorProps) {
  // Ensure Marie's Corner sections have title in content
  const initialData = { ...section };
  if (section.type === 'maries-corner' && section.title && (!section.content || !(section.content as any).title)) {
    initialData.content = {
      ...section.content,
      title: section.title
    } as any;
  }
  
  // Migrate Rising Star accolades from strings to objects if needed
  if (section.type === 'rising-star' && section.content && (section.content as any).accolades) {
    const accolades = (section.content as any).accolades;
    if (Array.isArray(accolades) && accolades.length > 0 && typeof accolades[0] === 'string') {
      // Convert string array to object array with default trophy icon
      initialData.content = {
        ...section.content,
        accolades: accolades.map((title: string) => ({
          title,
          description: '',
          icon: '🏆'
        }))
      } as any;
    }
  }
  
  const [formData, setFormData] = useState(initialData);
  const [activeTab, setActiveTab] = useState<TabType>('content');
  const [showLibrary, setShowLibrary] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [jsonText, setJsonText] = useState('');
  const [jsonError, setJsonError] = useState('');
  const [contentSubSection, setContentSubSection] = useState<string>(''); // For dropdown navigation
  const [activeContentTab, setActiveContentTab] = useState<string>(''); // For tabbed sections
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error' | 'info' | 'warning'>('success');

  // Get schema for current section type
  const schema = getSectionSchema(formData.type);

  // Get current style settings
  const currentStyles = mergeUniversalStyleSettings(
    formData.content || {},
    getUniversalLayoutPreset((formData.content as any)?.headerLayout)
  );

  useEffect(() => {
    // When section type changes, update content with default values
    if (schema) {
      const defaults = getDefaultValues(schema);
      setFormData(prev => ({
        ...prev,
        content: {
          ...defaults,
          ...(prev.content || {}),
          type: formData.type
        } as any
      }));
      
      // Initialize activeContentTab for sections with tabs
      if (schema.tabs && schema.tabs.length > 0 && !activeContentTab) {
        setActiveContentTab(schema.tabs[0].id);
      }
    }
    
    // Initialize contentSubSection to first option (not 'all')
    const getFirstOption = (sectionType: string): string => {
      switch (sectionType) {
        case 'maries-corner':
          return 'settings';
        case 'featured-story':
          return 'hero';
        case 'product-showcase':
          return 'theme';
        case 'provider-spotlight':
          return 'profile';
        case 'beauty-tips':
          return 'basic';
        case 'transformation':
          return 'images';
        case 'coin-drop':
          return 'main';
        case 'whats-new-glamlink':
          return 'features';
        default:
          return 'all';
      }
    };
    
    setContentSubSection(getFirstOption(formData.type));
  }, [formData.type]);

  // Sync JSON text when switching to JSON tab
  useEffect(() => {
    if (activeTab === 'json') {
      const contentOnly = formData.content || {};
      setJsonText(JSON.stringify(contentOnly, null, 2));
      setJsonError('');
    }
  }, [activeTab, formData.content]);

  const handleFieldChange = (field: string, value: any) => {
    setFormData(prev => {
      const updated = {
        ...prev,
        [field]: value,
      };
      
      // For Marie's Corner, sync title to content
      if (field === 'title' && prev.type === 'maries-corner') {
        updated.content = {
          ...prev.content,
          title: value
        } as any;
      }
      
      return updated;
    });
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

  const handleStyleFieldChange = (field: string, value: any) => {
    handleContentFieldChange(field, value);
  };

  const handlePresetChange = (preset: string) => {
    if (preset === 'custom') {
      handleContentFieldChange('headerLayout', 'custom');
    } else {
      const presetSettings = getUniversalLayoutPreset(preset);
      setFormData(prev => ({
        ...prev,
        content: {
          ...prev.content,
          headerLayout: preset,
          ...presetSettings
        } as any
      }));
    }
  };

  const handleJsonChange = (value: string) => {
    setJsonText(value);
    
    // Try to parse and validate
    const result = parseJSON(value);
    if (result.error) {
      setJsonError(result.error);
      return;
    }
    
    // Validate against schema
    const validation = validateSectionContent(formData.type, result.data);
    if (!validation.valid) {
      setJsonError(validation.error || 'Invalid JSON structure');
      return;
    }
    
    setJsonError('');
  };

  const handleApplyJson = () => {
    const result = parseJSON(jsonText);
    if (!result.error && result.data) {
      setFormData(prev => ({
        ...prev,
        content: result.data as any
      }));
      setActiveTab('content');
    }
  };

  const handleFormatJson = () => {
    const formatted = formatJSON(jsonText);
    if (formatted) {
      setJsonText(formatted);
    }
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(jsonText);
    } catch (err) {
      console.error('Failed to copy JSON:', err);
    }
  };

  const handleLoadExample = () => {
    const example = getFormattedExample(formData.type);
    setJsonText(example);
    setJsonError('');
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

  const handleSave = () => {
    // Basic validation
    const newErrors: Record<string, string> = {};
    
    if (!formData.id) {
      newErrors.id = 'Section ID is required';
    }
    if (!formData.title) {
      newErrors.title = 'Section title is required';
    }
    
    // Validate URL fields in content
    if (schema?.fields && formData.content) {
      const validateUrlField = (field: any, value: any, fieldPath: string) => {
        if (field.type === 'url' && value) {
          try {
            const url = new URL(value);
            if (url.protocol !== 'http:' && url.protocol !== 'https:') {
              newErrors[fieldPath] = 'URL must start with http:// or https://';
            }
          } catch {
            newErrors[fieldPath] = 'Invalid URL format';
          }
        }
      };
      
      // Check all fields recursively
      const checkFields = (fields: any[], content: any, prefix = '') => {
        fields.forEach(field => {
          const fieldPath = prefix ? `${prefix}.${field.name}` : field.name;
          const value = content?.[field.name];
          
          // Check URL fields
          validateUrlField(field, value, fieldPath);
          
          // Check nested object fields
          if (field.type === 'object' && field.fields && value) {
            checkFields(field.fields, value, fieldPath);
          }
          
          // Check array fields
          if (field.type === 'array' && field.fields && Array.isArray(value)) {
            value.forEach((item, index) => {
              if (field.itemType === 'object' && field.fields) {
                checkFields(field.fields, item, `${fieldPath}[${index}]`);
              }
            });
          }
        });
      };
      
      checkFields(schema.fields, formData.content);
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      const urlErrors = Object.keys(newErrors).filter(key => key.includes('url') || key.includes('link') || key.includes('qrCode'));
      if (urlErrors.length > 0) {
        setToastMessage('Please enter valid URLs starting with http:// or https://');
      } else {
        setToastMessage('Please fix the errors before saving');
      }
      setToastType('error');
      setShowToast(true);
      return;
    }
    
    // For Marie's Corner, ensure the title is also in the content
    const dataToSave = { ...formData };
    if (formData.type === 'maries-corner' && formData.title) {
      dataToSave.content = {
        ...dataToSave.content,
        title: formData.title
      } as any;
    }
    
    onUpdate(dataToSave);
    
    // Show success toast
    setToastMessage('Section saved successfully!');
    setToastType('success');
    setShowToast(true);
    
    // Clear errors
    setErrors({});
  };

  // Render tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case 'header-style':
        return (
          <div className="space-y-4">
            {/* Preset Selector */}
            <PresetSelector
              value={(formData.content as any)?.headerLayout}
              onChange={handlePresetChange}
              presets={Object.entries(universalLayoutPresets).map(([key, preset]) => ({
                value: key,
                label: preset.name,
                description: preset.description
              }))}
            />

            {/* Section Title and Subtitle */}
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Section Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title || ''}
                  onChange={(e) => handleFieldChange('title', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal ${
                    errors.title ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter section title"
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-600">{errors.title}</p>
                )}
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

              {/* Subtitle 2 - Now available for all sections */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Section Subtitle 2
                </label>
                <input
                  type="text"
                  value={(formData.content as any)?.subtitle2 || ''}
                  onChange={(e) => handleContentFieldChange('subtitle2', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
                  placeholder="Additional subtitle (optional)"
                />
              </div>
            </div>

            {/* Typography Controls */}
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-gray-700 border-b pb-1">Typography Settings</h4>
              
              <StyleFieldRow
                label="Title Styling"
                sizeValue={(formData.content as any)?.titleFontSize}
                familyValue={(formData.content as any)?.titleFontFamily}
                weightValue={(formData.content as any)?.titleFontWeight}
                alignmentValue={(formData.content as any)?.titleAlignment}
                colorValue={(formData.content as any)?.titleColor}
                onSizeChange={(v) => handleStyleFieldChange('titleFontSize', v)}
                onFamilyChange={(v) => handleStyleFieldChange('titleFontFamily', v)}
                onWeightChange={(v) => handleStyleFieldChange('titleFontWeight', v)}
                onAlignmentChange={(v) => handleStyleFieldChange('titleAlignment', v)}
                onColorChange={(v) => handleStyleFieldChange('titleColor', v)}
                showColor={true}
              />

              <StyleFieldRow
                label="Subtitle Styling"
                sizeValue={(formData.content as any)?.subtitleFontSize}
                familyValue={(formData.content as any)?.subtitleFontFamily}
                weightValue={(formData.content as any)?.subtitleFontWeight}
                alignmentValue={(formData.content as any)?.subtitleAlignment}
                colorValue={(formData.content as any)?.subtitleColor}
                onSizeChange={(v) => handleStyleFieldChange('subtitleFontSize', v)}
                onFamilyChange={(v) => handleStyleFieldChange('subtitleFontFamily', v)}
                onWeightChange={(v) => handleStyleFieldChange('subtitleFontWeight', v)}
                onAlignmentChange={(v) => handleStyleFieldChange('subtitleAlignment', v)}
                onColorChange={(v) => handleStyleFieldChange('subtitleColor', v)}
                showColor={true}
              />

              {/* Subtitle 2 Styling - Now available for all sections */}
              <StyleFieldRow
                label="Subtitle 2 Styling"
                sizeValue={(formData.content as any)?.subtitle2FontSize}
                familyValue={(formData.content as any)?.subtitle2FontFamily}
                weightValue={(formData.content as any)?.subtitle2FontWeight}
                alignmentValue={(formData.content as any)?.subtitle2Alignment}
                colorValue={(formData.content as any)?.subtitle2Color}
                onSizeChange={(v) => handleStyleFieldChange('subtitle2FontSize', v)}
                onFamilyChange={(v) => handleStyleFieldChange('subtitle2FontFamily', v)}
                onWeightChange={(v) => handleStyleFieldChange('subtitle2FontWeight', v)}
                onAlignmentChange={(v) => handleStyleFieldChange('subtitle2Alignment', v)}
                onColorChange={(v) => handleStyleFieldChange('subtitle2Color', v)}
                showColor={true}
              />

              <StyleFieldRow
                label="Body Text Styling"
                sizeValue={(formData.content as any)?.bodyFontSize}
                familyValue={(formData.content as any)?.bodyFontFamily}
                weightValue={(formData.content as any)?.bodyFontWeight}
                lineHeightValue={(formData.content as any)?.bodyLineHeight}
                colorValue={(formData.content as any)?.bodyColor}
                onSizeChange={(v) => handleStyleFieldChange('bodyFontSize', v)}
                onFamilyChange={(v) => handleStyleFieldChange('bodyFontFamily', v)}
                onWeightChange={(v) => handleStyleFieldChange('bodyFontWeight', v)}
                onLineHeightChange={(v) => handleStyleFieldChange('bodyLineHeight', v)}
                onColorChange={(v) => handleStyleFieldChange('bodyColor', v)}
                showAlignment={false}
                showColor={true}
                showLineHeight={true}
              />
            </div>

            {/* Background Settings */}
            <BackgroundSettingsMulti
              backgroundColor={formData.backgroundColor}
              onChange={(color) => handleFieldChange('backgroundColor', color)}
              sectionType={formData.type}
            />

            {/* Preview */}
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-2">Preview</h4>
              <CompactStylePreview
                title={formData.title || 'Section Title'}
                subtitle={formData.subtitle}
                subtitle2={(formData.content as any)?.subtitle2}
                titleStyles={{
                  fontSize: (formData.content as any)?.titleFontSize || currentStyles.titleFontSize,
                  fontFamily: (formData.content as any)?.titleFontFamily || currentStyles.titleFontFamily,
                  weight: (formData.content as any)?.titleFontWeight || currentStyles.titleFontWeight,
                  alignment: (formData.content as any)?.titleAlignment || currentStyles.titleAlignment,
                  color: (formData.content as any)?.titleColor || currentStyles.titleColor
                }}
                subtitleStyles={{
                  fontSize: (formData.content as any)?.subtitleFontSize || currentStyles.subtitleFontSize,
                  fontFamily: (formData.content as any)?.subtitleFontFamily || currentStyles.subtitleFontFamily,
                  weight: (formData.content as any)?.subtitleFontWeight || currentStyles.subtitleFontWeight,
                  alignment: (formData.content as any)?.subtitleAlignment || currentStyles.subtitleAlignment,
                  color: (formData.content as any)?.subtitleColor || currentStyles.subtitleColor
                }}
                subtitle2Styles={{
                  fontSize: (formData.content as any)?.subtitle2FontSize || currentStyles.subtitle2FontSize,
                  fontFamily: (formData.content as any)?.subtitle2FontFamily || currentStyles.subtitle2FontFamily,
                  weight: (formData.content as any)?.subtitle2FontWeight || currentStyles.subtitle2FontWeight,
                  alignment: (formData.content as any)?.subtitle2Alignment || currentStyles.subtitle2Alignment,
                  color: (formData.content as any)?.subtitle2Color || currentStyles.subtitle2Color
                }}
              />
            </div>
          </div>
        );

      case 'content':
        // Check if schema has tabs - use those instead of hardcoded subsections
        if (schema?.tabs && schema.tabs.length > 0) {
          // For sections with tabs, render tab navigation
          const activeTabContent = schema.tabs.find(tab => tab.id === activeContentTab) || schema.tabs[0];
          
          return (
            <div className="space-y-4">
              {/* Tab navigation */}
              <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-4">
                  {schema.tabs.map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveContentTab(tab.id)}
                      className={`
                        whitespace-nowrap py-2 px-3 border-b-2 font-medium text-sm
                        ${activeContentTab === tab.id
                          ? 'border-glamlink-teal text-glamlink-teal'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }
                      `}
                    >
                      {tab.label}
                    </button>
                  ))}
                </nav>
              </div>
              
              {/* Tab content */}
              <div>
                {activeTabContent?.fields.map(field => (
                  <div key={field.name} className="mb-4">
                    <DynamicFieldRenderer
                      field={field}
                      value={(formData.content as any)?.[field.name]}
                      onChange={(value) => handleContentFieldChange(field.name, value)}
                      error={errors[field.name]}
                      sectionType={formData.type}
                      formData={formData.content}
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        }
        
        // Define subsections for different section types
        const getSectionOptions = (sectionType: string) => {
          switch (sectionType) {
            case 'maries-corner':
              return [
                { value: 'settings', label: 'Settings' },
                { value: 'author-badge', label: 'Author Badge' },
                { value: 'quote', label: 'Quote' },
                { value: 'maries-picks', label: "Marie's Picks" },
                { value: 'numbered-tips', label: 'Numbered Tips' },
                { value: 'photo-gallery', label: 'Photo Gallery' },
                { value: 'social-media', label: 'Social Media' },
                { value: 'all', label: 'All Fields' }
              ];
            case 'featured-story':
              return [
                { value: 'hero', label: 'Hero Image' },
                { value: 'content', label: 'Story Content' },
                { value: 'metadata', label: 'Metadata' },
                { value: 'all', label: 'All Fields' }
              ];
            case 'product-showcase':
              return [
                { value: 'theme', label: 'Theme & Styling' },
                { value: 'products', label: 'Products' },
                { value: 'all', label: 'All Fields' }
              ];
            case 'provider-spotlight':
              return [
                { value: 'profile', label: 'Provider Profile' },
                { value: 'services', label: 'Services & Rates' },
                { value: 'portfolio', label: 'Portfolio' },
                { value: 'all', label: 'All Fields' }
              ];
            case 'beauty-tips':
              return [
                { value: 'basic', label: 'Basic Info' },
                { value: 'steps', label: 'Steps' },
                { value: 'products', label: 'Products & Tools' },
                { value: 'all', label: 'All Fields' }
              ];
            case 'transformation':
              return [
                { value: 'images', label: 'Before/After Images' },
                { value: 'details', label: 'Transformation Details' },
                { value: 'testimonial', label: 'Testimonial' },
                { value: 'all', label: 'All Fields' }
              ];
            case 'coin-drop':
              return [
                { value: 'main', label: 'Main Rewards' },
                { value: 'challenges', label: 'Daily Challenges' },
                { value: 'featured', label: 'Featured Challenge' },
                { value: 'all', label: 'All Fields' }
              ];
            case 'whats-new-glamlink':
              return [
                { value: 'features', label: 'New Features' },
                { value: 'roadmap', label: 'Coming Soon' },
                { value: 'tips', label: 'Pro Tips & Usage Boosts' },
                { value: 'all', label: 'All Fields' }
              ];
            case 'rising-star':
              return [
                { value: 'basic', label: 'Basic Info' },
                { value: 'content', label: 'Content' },
                { value: 'quote', label: 'Quote' },
                { value: 'photo-gallery', label: 'Photo Gallery' },
                { value: 'accolades', label: 'Accolades & Social' },
                { value: 'all', label: 'All Fields' }
              ];
            case 'cover-pro-feature':
              return [
                { value: 'main', label: 'Main Content' },
                { value: 'professional', label: 'Professional Info' },
                { value: 'highlights', label: 'Career Highlights' },
                { value: 'photo-gallery', label: 'Photo Gallery' },
                { value: 'all', label: 'All Fields' }
              ];
            case 'top-treatment':
              return [
                { value: 'treatment', label: 'Treatment Details' },
                { value: 'benefits', label: 'Benefits & Results' },
                { value: 'professionals', label: 'Professionals' },
                { value: 'all', label: 'All Fields' }
              ];
            case 'top-product-spotlight':
              return [
                { value: 'product', label: 'Product Info' },
                { value: 'ingredients', label: 'Ingredients & Benefits' },
                { value: 'professionals', label: 'Pro Endorsements' },
                { value: 'all', label: 'All Fields' }
              ];
            case 'glamlink-stories':
              return [
                { value: 'stories', label: 'Story List' },
                { value: 'settings', label: 'Display Settings' },
                { value: 'all', label: 'All Fields' }
              ];
            case 'maries-column':
              return [
                { value: 'main', label: 'Main Info' },
                { value: 'content', label: 'Content & Takeaways' },
                { value: 'actions', label: 'Action Items & Closing' },
                { value: 'all', label: 'All Fields' }
              ];
            case 'spotlight-city':
              return [
                { value: 'city', label: 'City Info' },
                { value: 'highlights', label: 'Highlights' },
                { value: 'professionals', label: 'Top Professionals' },
                { value: 'all', label: 'All Fields' }
              ];
            case 'pro-tips':
              return [
                { value: 'author', label: 'Author Info' },
                { value: 'tips', label: 'Tip List' },
                { value: 'products', label: 'Recommended Products' },
                { value: 'all', label: 'All Fields' }
              ];
            case 'quote-wall':
              return [
                { value: 'quotes', label: 'Quote List' },
                { value: 'settings', label: 'Display Settings' },
                { value: 'all', label: 'All Fields' }
              ];
            case 'magazine-closing':
              return [
                { value: 'visibility', label: 'Visibility Settings' },
                { value: 'whats-next', label: "What's Next" },
                { value: 'spotlight-reel', label: 'Spotlight Reel' },
                { value: 'join-movement', label: 'Join Movement' },
                { value: 'cta', label: 'Call to Action' },
                { value: 'all', label: 'All Fields' }
              ];
            default:
              return [{ value: 'all', label: 'All Fields' }];
          }
        };

        // Field mapping for all section types
        const getFieldMapping = (sectionType: string): Record<string, string[]> => {
          switch (sectionType) {
            case 'maries-corner':
              return {
                'settings': ['enableSingleColumn'],
                'author-badge': ['showAuthorInHeader', 'badgeText', 'badgeWidth', 'badgeFontSize', 'badgePadding', 
                                'authorImageSize', 'authorImageWidth', 'authorImageHeight', 'authorBadgePosition', 'authorImageBackground',
                                'authorImagePosition', 'authorImagePositionX', 'authorImagePositionY',
                                'mainStory.authorImage', 'mainStory.authorName', 'mainStory.authorTitle'],
                'quote': ['quoteAlignment', 'quoteTextColor', 'quoteStyle', 'enableDropCap', 'dropCapStyle', 'dropCapColor', 
                         'mainStory.title', 'mainStory.articleTitle', 'mainStory.content', 'mainStory.backgroundImage'],
                'maries-picks': ['showMariesPicks', 'mariesPicks'],
                'numbered-tips': ['showSideStories', 'numberedTipsTitle', 'displayNumbers', 'sideStories'],
                'photo-gallery': ['showPhotoGallery', 'photoGallery'],
                'social-media': ['showSocialLink', 'socialLink']
              };
            case 'featured-story':
              return {
                'hero': ['heroImage', 'heroImageAlt', 'heroImageCaption'],
                'content': ['body', 'author', 'pullQuote'],
                'metadata': ['readingTime', 'publishDate', 'category', 'tags']
              };
            case 'product-showcase':
              return {
                'theme': ['theme', 'themeIcon', 'showPrices', 'showBadges'],
                'products': ['products']
              };
            case 'provider-spotlight':
              return {
                'profile': ['providerName', 'providerTitle', 'providerImage', 'bio', 'certifications'],
                'services': ['services', 'specialties', 'hourlyRate', 'availability'],
                'portfolio': ['portfolioImages', 'testimonials']
              };
            case 'beauty-tips':
              return {
                'basic': ['tipTitle', 'difficulty', 'estimatedTime', 'category'],
                'steps': ['steps'],
                'products': ['recommendedProducts', 'tools']
              };
            case 'transformation':
              return {
                'images': ['beforeImage', 'afterImage', 'beforeImageAlt', 'afterImageAlt'],
                'details': ['clientName', 'treatment', 'duration', 'provider'],
                'testimonial': ['testimonialText', 'rating']
              };
            case 'coin-drop':
              return {
                'main': ['mainReward', 'mainDescription', 'mainPoints', 'mainImage'],
                'challenges': ['dailyChallenges'],
                'featured': ['featuredChallenge', 'featuredPoints', 'featuredDeadline']
              };
            case 'whats-new-glamlink':
              return {
                'features': ['features'],
                'roadmap': ['sneakPeeks'],
                'tips': ['tips', 'usageBoosts']
              };
            case 'rising-star':
              return {
                'basic': ['starName', 'starTitle', 'starImage', 'starImageHeight', 'bio'],
                'content': ['contentTitle', 'content'],
                'quote': ['quote', 'quoteAuthor', 'quoteOverImage'],
                'photo-gallery': ['photoGallery'],
                'accolades': ['accoladesTitle', 'accolades', 'socialLinks']
              };
            case 'cover-pro-feature':
              return {
                'main': ['coverImage', 'coverImageAlt', 'pullQuote', 'journey'],
                'professional': ['professionalName', 'professionalTitle', 'professionalImage', 'niche', 'glamlinkUsage'],
                'highlights': ['achievements', 'socialLinks'],
                'photo-gallery': ['photoGallery']
              };
            case 'top-treatment':
              return {
                'treatment': ['treatmentName', 'heroImage', 'whyTrending', 'whyItMatters', 'duration', 'frequency', 'priceRange'],
                'benefits': ['benefits', 'results', 'beforeAfter'],
                'professionals': ['proInsights', 'bookingLink', 'additionalInfo']
              };
            case 'top-product-spotlight':
              return {
                'product': ['productName', 'productImage', 'brandName', 'price', 'originalPrice', 'discount', 'description', 'isBestseller'],
                'ingredients': ['keyFeatures', 'ingredients'],
                'professionals': ['proRecommendation', 'rating', 'reviewCount', 'unitsSold', 'reviewHighlights', 'similarProducts', 'shopLink']
              };
            case 'glamlink-stories':
              return {
                'stories': ['stories', 'featuredStories'],
                'settings': []
              };
            case 'maries-column':
              return {
                'main': ['title', 'subtitle', 'authorImage', 'openingQuote'],
                'content': ['mainContent', 'keyTakeaways'],
                'actions': ['actionItems', 'closingThought', 'signatureImage']
              };
            case 'spotlight-city':
              return {
                'city': ['cityName', 'cityImage', 'description'],
                'highlights': ['localEvents', 'trends'],
                'professionals': ['topPros']
              };
            case 'pro-tips':
              return {
                'author': ['authorName', 'authorTitle', 'authorImage', 'topic'],
                'tips': ['tips'],
                'products': ['callToAction']
              };
            case 'quote-wall':
              return {
                'quotes': ['quotes', 'theme'],
                'settings': []
              };
            case 'magazine-closing':
              return {
                'visibility': ['showWhatsNext', 'showSpotlightReel', 'showJoinMovement'],
                'whats-next': ['nextIssueTitle', 'nextIssueCover', 'nextIssueDate', 'nextIssueDescription', 'upcomingHighlightsTitle', 'upcomingHighlights'],
                'spotlight-reel': ['reelTitle', 'reelSubTitle', 'spotlights', 'gridLayout'],
                'join-movement': ['heroHeadline', 'subheadline', 'bullets', 'backgroundImage', 'useOverlayStyle'],
                'cta': ['ctaHeadline', 'ctaQrCode', 'ctaLink', 'ctaButtonText', 'ctaTagline']
              };
            default:
              return {};
          }
        };

        const sectionOptions = getSectionOptions(formData.type);
        const fieldMapping = getFieldMapping(formData.type);
        const showDropdown = sectionOptions.length > 1;
        
        return (
          <div className="space-y-4">
            {/* Dropdown for content sections */}
            {showDropdown && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Content Section
                </label>
                <select
                  value={contentSubSection}
                  onChange={(e) => setContentSubSection(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
                >
                  {sectionOptions.map(section => (
                    <option key={section.value} value={section.value}>
                      {section.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Content fields from schema */}
            {schema?.fields
              ?.filter(field => {
                // Filter out style-related fields for content tab
                const styleFields = ['headerLayout', 
                  'titleFontSize', 'titleFontFamily', 'titleFontWeight', 'titleAlignment', 'titleColor',
                  'subtitleFontSize', 'subtitleFontFamily', 'subtitleFontWeight', 'subtitleAlignment', 'subtitleColor',
                  'subtitle2FontSize', 'subtitle2FontFamily', 'subtitle2FontWeight', 'subtitle2Alignment', 'subtitle2Color',
                  'bodyFontSize', 'bodyFontFamily', 'bodyFontWeight', 'bodyLineHeight', 'bodyColor',
                  'subtitle', 'subtitle2'];
                
                if (styleFields.includes(field.name)) return false;
                
                // Filter based on selected subsection
                if (showDropdown && contentSubSection !== 'all') {
                  const allowedFields = fieldMapping[contentSubSection] || [];
                  
                  // Check if this field is directly allowed
                  if (allowedFields.includes(field.name)) {
                    return true;
                  }
                  
                  // For array fields with objects, check if the array itself is allowed
                  if (field.type === 'array' && allowedFields.includes(field.name)) {
                    return true;
                  }
                  
                  // Check if this is an object field with nested allowed fields
                  if (field.type === 'object' && field.fields) {
                    // Check if any nested fields are allowed
                    const hasAllowedNestedFields = allowedFields.some(allowedField => 
                      allowedField.startsWith(field.name + '.')
                    );
                    return hasAllowedNestedFields;
                  }
                  
                  return false;
                }
                
                return true;
              })
              .map((field) => {
                // For object fields, filter nested fields based on allowed list
                if (field.type === 'object' && field.fields && showDropdown && contentSubSection !== 'all') {
                  const allowedFields = fieldMapping[contentSubSection] || [];
                  
                  // Check if the entire object is allowed (e.g., 'mariesPicks', 'socialLink')
                  if (allowedFields.includes(field.name)) {
                    // If the whole object is allowed, render it with all nested fields
                    return (
                      <div key={field.name}>
                        <DynamicFieldRenderer
                          field={field}
                          value={(formData.content as any)?.[field.name]}
                          onChange={(value) => handleContentFieldChange(field.name, value)}
                          error={errors[field.name]}
                          sectionType={formData.type}
                          formData={formData.content}
                        />
                      </div>
                    );
                  }
                  
                  // Otherwise, filter specific nested fields (e.g., 'mainStory.authorName')
                  const filteredField = {
                    ...field,
                    fields: field.fields.filter((subField: any) => {
                      const fullPath = `${field.name}.${subField.name}`;
                      return allowedFields.includes(fullPath);
                    })
                  };
                  
                  // Only render if there are allowed nested fields
                  if (filteredField.fields.length > 0) {
                    return (
                      <div key={field.name}>
                        <DynamicFieldRenderer
                          field={filteredField}
                          value={(formData.content as any)?.[field.name]}
                          onChange={(value) => handleContentFieldChange(field.name, value)}
                          error={errors[field.name]}
                          sectionType={formData.type}
                          formData={formData.content}
                        />
                      </div>
                    );
                  }
                  return null;
                }
                
                // Regular field rendering
                return (
                  <div key={field.name}>
                    <DynamicFieldRenderer
                      field={field}
                      value={(formData.content as any)?.[field.name]}
                      onChange={(value) => handleContentFieldChange(field.name, value)}
                      error={errors[field.name]}
                      sectionType={formData.type}
                      formData={formData.content}
                    />
                  </div>
                );
              })}
          </div>
        );

      case 'json':
        return (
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
                  >
                    📋 Example
                  </button>
                  <button
                    type="button"
                    onClick={handleFormatJson}
                    className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                  >
                    ✨ Format
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyJson}
                    className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                  >
                    📋 Copy
                  </button>
                </div>
              </div>
              
              <textarea
                value={jsonText}
                onChange={(e) => handleJsonChange(e.target.value)}
                className="w-full h-96 p-3 font-mono text-sm bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
                placeholder="Enter JSON content here..."
                spellCheck={false}
              />

              {jsonError && (
                <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-700 font-medium">❌ Validation Error</p>
                  <p className="text-xs text-red-600 mt-1">{jsonError}</p>
                </div>
              )}

              <div className="mt-4 flex justify-end">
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
        );
    }
  };

  return (
    <>
      {/* Toast notification */}
      <Toast
        message={toastMessage}
        type={toastType}
        show={showToast}
        onClose={() => setShowToast(false)}
      />
      
      <div className="space-y-4 max-h-[80vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-2 border-b">
          <h4 className="text-lg font-medium text-gray-900">
            Edit Section: {formData.title || getSectionTypeName(formData.type)}
        </h4>
        <div className="flex items-center space-x-2">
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
        <div>
          <SectionLibrary
            onSelect={handleSelectFromLibrary}
            currentType={formData.type}
          />
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex border-b">
        <button
          onClick={() => setActiveTab('header-style')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'header-style'
              ? 'text-glamlink-teal border-glamlink-teal'
              : 'text-gray-600 border-transparent hover:text-gray-900'
          }`}
        >
          Header & Style
        </button>
        <button
          onClick={() => setActiveTab('content')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'content'
              ? 'text-glamlink-teal border-glamlink-teal'
              : 'text-gray-600 border-transparent hover:text-gray-900'
          }`}
        >
          Content
        </button>
        <button
          onClick={() => setActiveTab('json')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'json'
              ? 'text-glamlink-teal border-glamlink-teal'
              : 'text-gray-600 border-transparent hover:text-gray-900'
          }`}
        >
          { } JSON
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto">
        {renderTabContent()}
      </div>

      {/* Footer Actions */}
      <div className="flex justify-end space-x-2 pt-4 border-t">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
        >
          Close Editor
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="px-4 py-2 text-sm font-medium text-white bg-glamlink-teal border border-transparent rounded-md hover:bg-glamlink-teal-dark"
        >
          Preview Changes
        </button>
      </div>
    </div>
    </>
  );
}