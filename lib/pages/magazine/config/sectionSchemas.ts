export type FieldType = 
  | 'text' 
  | 'textarea' 
  | 'richtext'
  | 'number' 
  | 'email' 
  | 'url' 
  | 'link-action'
  | 'date' 
  | 'time'
  | 'image' 
  | 'video' 
  | 'file'
  | 'array' 
  | 'object' 
  | 'reference'
  | 'color' 
  | 'icon' 
  | 'select' 
  | 'multiselect' 
  | 'toggle'
  | 'checkbox';

export interface FieldSchema {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  helperText?: string;
  defaultValue?: any;
  validation?: {
    min?: number;
    max?: number;
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    options?: { value: string; label: string }[];
  };
  // For textarea
  rows?: number;
  // For arrays
  itemType?: FieldType;
  itemSchema?: FieldSchema[];
  maxItems?: number;
  minItems?: number;
  // For objects
  fields?: FieldSchema[];
  // For select/multiselect
  options?: { value: string; label: string }[];
  // Custom actions for specific fields (e.g., extract video thumbnail)
  customActions?: string[];
  // UI hints
  fullWidth?: boolean;
  columns?: 1 | 2 | 3 | 4;
  // Conditional rendering
  condition?: {
    field: string;
    value: any;
  };
}

export interface TabSchema {
  id: string;
  label: string;
  fields: FieldSchema[];
}

export interface SectionSchema {
  id: string;
  label: string;
  description: string;
  icon?: string;
  category: 'content' | 'commerce' | 'social' | 'interactive' | 'editorial' | 'special';
  fields: FieldSchema[];
  tabs?: TabSchema[]; // Optional tabs for complex sections
  preview?: string; // Preview image URL
  template?: any; // Default content template
}

// Helper to add common fields to all sections
const addCommonFields = (fields: FieldSchema[]): FieldSchema[] => {
  return [
    { 
      name: 'urlSlug', 
      label: 'URL Slug', 
      type: 'text',
      placeholder: 'e.g., from-the-treatment-room',
      helperText: 'URL-friendly identifier for this section (optional)',
      validation: {
        pattern: '^[a-z0-9-]+$'
      }
    },
    ...fields
  ];
};

// Complete schema definitions for all section types
export const sectionSchemas: Record<string, SectionSchema> = {
  'featured-story': {
    id: 'featured-story',
    label: 'Featured Story',
    description: 'Long-form article with hero image',
    category: 'content',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      { name: 'heroImage', label: 'Hero Image URL', type: 'image', required: true },
      { name: 'heroImageAlt', label: 'Hero Image Alt Text', type: 'text', required: true },
      { name: 'author', label: 'Author', type: 'text' },
      { name: 'readTime', label: 'Read Time', type: 'text', placeholder: '5 min read' },
      { name: 'body', label: 'Story Content', type: 'richtext', required: true, rows: 10 },
      {
        name: 'images',
        label: 'Additional Images',
        type: 'array',
        itemType: 'object',
        fields: [
          { name: 'url', label: 'Image URL', type: 'image', required: true },
          { name: 'caption', label: 'Caption', type: 'text' },
          { name: 'alt', label: 'Alt Text', type: 'text', required: true }
        ]
      }
    ])
  },

  'rising-star': {
    id: 'rising-star',
    label: 'Rising Star',
    description: 'Feature spotlight on an emerging talent',
    category: 'editorial',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      { name: 'starName', label: 'Star Name', type: 'text', required: true },
      { name: 'starTitle', label: 'Title/Role', type: 'text', placeholder: 'e.g., Beauty Entrepreneur, Makeup Artist' },
      { name: 'starImage', label: 'Profile Image', type: 'image' },
      { 
        name: 'starImageHeight', 
        label: 'Profile Image Height', 
        type: 'text', 
        placeholder: 'e.g., 600px, 50vh, 40em',
        helperText: 'Set fixed or responsive height for the profile image (px, vh, em, %, etc.). Leave empty for default aspect ratio.'
      },
      { name: 'bio', label: 'Bio', type: 'textarea', required: true, rows: 4, placeholder: 'Brief biography or introduction' },
      { name: 'contentTitle', label: 'Main Content Title', type: 'text', placeholder: 'e.g., From Humble Beginnings to Beauty Empire' },
      { name: 'content', label: 'Main Content', type: 'richtext', required: true, rows: 10, helperText: 'Full article content with HTML formatting' },
      { name: 'quote', label: 'Featured Quote', type: 'textarea', rows: 2, placeholder: 'Inspirational or memorable quote' },
      { name: 'quoteAuthor', label: 'Quote Attribution', type: 'text', placeholder: 'Who said the quote (if different from star)' },
      {
        name: 'quoteOverImage',
        label: 'Quote over image',
        type: 'checkbox',
        defaultValue: false,
        helperText: 'Display the quote overlaid on the star image with full-width layout'
      },
      {
        name: 'photoGallery',
        label: 'Photo Gallery',
        type: 'object',
        fields: [
          {
            name: 'title',
            label: 'Gallery Title',
            type: 'text',
            placeholder: 'e.g., Journey Highlights, Work Portfolio',
            helperText: 'Custom title for the photo gallery section'
          },
          {
            name: 'images',
            label: 'Gallery Images',
            type: 'array',
            itemType: 'object',
            maxItems: 12,
            fields: [
              { name: 'url', label: 'Image URL', type: 'image', required: true },
              { name: 'alt', label: 'Alt Text', type: 'text', required: true },
              { name: 'caption', label: 'Caption (Optional)', type: 'text' }
            ]
          }
        ]
      },
      {
        name: 'accoladesTitle',
        label: 'Accolades Title',
        type: 'text',
        placeholder: 'Achievements & Recognition',
        defaultValue: 'Achievements & Recognition',
        helperText: 'Title for the accolades section'
      },
      {
        name: 'accolades',
        label: 'Accolades & Achievements',
        type: 'array',
        itemType: 'object',
        maxItems: 8,
        fields: [
          { 
            name: 'title', 
            label: 'Achievement Title', 
            type: 'text', 
            required: true,
            placeholder: 'e.g., Award Winner 2024, Featured in Vogue'
          },
          { 
            name: 'description', 
            label: 'Description (Optional)', 
            type: 'text',
            placeholder: 'Brief description of the achievement'
          },
          { 
            name: 'icon', 
            label: 'Icon', 
            type: 'select',
            options: [
              { value: '🏆', label: '🏆 Trophy' },
              { value: '⭐', label: '⭐ Star' },
              { value: '🥇', label: '🥇 Gold Medal' },
              { value: '🎖️', label: '🎖️ Military Medal' },
              { value: '✨', label: '✨ Sparkles' },
              { value: '👑', label: '👑 Crown' },
              { value: '🌟', label: '🌟 Glowing Star' },
              { value: '🏅', label: '🏅 Sports Medal' },
              { value: '❤️', label: '❤️ Heart' },
              { value: '🔥', label: '🔥 Fire' },
              { value: '🚀', label: '🚀 Rocket' },
              { value: '💎', label: '💎 Gem' },
              { value: '✅', label: '✅ Check Mark' },
              { value: '🎉', label: '🎉 Celebration' },
              { value: '👍', label: '👍 Thumbs Up' },
              { value: '👏', label: '👏 Clapping' },
              { value: '🎯', label: '🎯 Target' },
              { value: '💡', label: '💡 Light Bulb' },
              { value: '🔑', label: '🔑 Key' },
              { value: '🎁', label: '🎁 Gift' }
            ],
            defaultValue: '🏆',
            helperText: 'Choose an icon to represent this achievement'
          }
        ]
      },
      {
        name: 'socialLinks',
        label: 'Social Links',
        type: 'object',
        fields: [
          { name: 'instagram', label: 'Instagram URL', type: 'link-action', helperText: 'Can be a link or trigger app download' },
          { name: 'website', label: 'Website URL', type: 'link-action', helperText: 'Can be a link or trigger app download' },
          { name: 'glamlinkProfile', label: 'Glamlink Profile', type: 'link-action', helperText: 'Can be a link or trigger app download' }
        ]
      }
    ])
  },

  'cover-pro-feature': {
    id: 'cover-pro-feature',
    label: 'Cover Pro Feature',
    description: 'Feature interview with a beauty professional',
    category: 'content',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      { name: 'coverImage', label: 'Cover Image', type: 'image', required: true },
      { name: 'coverImageAlt', label: 'Cover Image Alt', type: 'text', required: true },
      { name: 'professionalName', label: 'Professional Name', type: 'text', required: true },
      { name: 'professionalTitle', label: 'Title/Role', type: 'text', required: true },
      { name: 'professionalImage', label: 'Professional Photo', type: 'image' },
      { name: 'pullQuote', label: 'Pull Quote', type: 'textarea', rows: 2 },
      { name: 'journey', label: 'Journey Story', type: 'richtext', required: true },
      { name: 'niche', label: 'Specialty/Niche', type: 'text' },
      
      // Niche Typography Settings - Grouped
      {
        name: 'nicheTypography',
        label: 'Niche Text Styling',
        type: 'object',
        columns: 4, // Display fields horizontally
        fields: [
          {
            name: 'fontSize',
            label: 'Size',
            type: 'select',
            options: [
              { value: 'text-xs', label: 'XS' },
              { value: 'text-sm', label: 'S' },
              { value: 'text-base', label: 'M' },
              { value: 'text-lg', label: 'L' },
              { value: 'text-xl', label: 'XL' },
              { value: 'text-2xl', label: '2XL' }
            ],
            defaultValue: 'text-base',
            columns: 1
          },
          {
            name: 'fontFamily',
            label: 'Font',
            type: 'select',
            options: [
              { value: 'font-sans', label: 'Sans' },
              { value: 'font-serif', label: 'Serif' },
              { value: 'font-mono', label: 'Mono' },
              { value: 'font-[Georgia,serif]', label: 'Georgia' },
              { value: 'font-[Times_New_Roman,serif]', label: 'Times' },
              { value: 'font-[Garamond,serif]', label: 'Garamond' },
              { value: 'font-[Helvetica,sans-serif]', label: 'Helvetica' },
              { value: 'font-[Arial,sans-serif]', label: 'Arial' },
              { value: 'font-[Roboto,sans-serif]', label: 'Roboto' },
              { value: 'font-[Montserrat,sans-serif]', label: 'Montserrat' },
              { value: 'font-[Playfair_Display,serif]', label: 'Playfair' }
            ],
            defaultValue: 'font-sans',
            columns: 1
          },
          {
            name: 'fontWeight',
            label: 'Weight',
            type: 'select',
            options: [
              { value: 'font-light', label: 'Light' },
              { value: 'font-normal', label: 'Normal' },
              { value: 'font-medium', label: 'Medium' },
              { value: 'font-semibold', label: 'Semi' },
              { value: 'font-bold', label: 'Bold' }
            ],
            defaultValue: 'font-normal',
            columns: 1
          },
          {
            name: 'fontStyle',
            label: 'Style',
            type: 'select',
            options: [
              { value: '', label: 'Normal' },
              { value: 'italic', label: 'Italic' }
            ],
            defaultValue: '',
            columns: 1
          },
          {
            name: 'color',
            label: 'Color',
            type: 'select',
            options: [
              { value: 'text-gray-900', label: 'Black' },
              { value: 'text-gray-700', label: 'Dark' },
              { value: 'text-gray-600', label: 'Gray' },
              { value: 'text-gray-500', label: 'Light' },
              { value: 'text-glamlink-teal', label: 'Teal' },
              { value: 'text-glamlink-purple', label: 'Purple' },
              { value: 'text-glamlink-gold', label: 'Gold' }
            ],
            defaultValue: 'text-gray-700',
            columns: 1
          },
          {
            name: 'alignment',
            label: 'Align',
            type: 'select',
            options: [
              { value: 'left', label: 'Left' },
              { value: 'center', label: 'Center' },
              { value: 'right', label: 'Right' },
              { value: 'justify', label: 'Justify' }
            ],
            defaultValue: 'left',
            columns: 1
          }
        ]
      },
      
      { name: 'glamlinkUsage', label: 'How They Use Glamlink', type: 'textarea', rows: 3 },
      {
        name: 'achievements',
        label: 'Key Achievements',
        type: 'array',
        itemType: 'text',
        maxItems: 5
      },
      {
        name: 'socialLinks',
        label: 'Social Links',
        type: 'object',
        fields: [
          { name: 'instagram', label: 'Instagram URL', type: 'link-action', helperText: 'Can be a link or trigger app download' },
          { name: 'website', label: 'Website URL', type: 'link-action', helperText: 'Can be a link or trigger app download' },
          { name: 'glamlinkProfile', label: 'Glamlink Profile', type: 'link-action', helperText: 'Can be a link or trigger app download' }
        ]
      },
      {
        name: 'photoGallery',
        label: 'Photo Gallery',
        type: 'object',
        fields: [
          {
            name: 'title',
            label: 'Gallery Title',
            type: 'text',
            placeholder: 'e.g., Behind the Scenes, Work Portfolio, etc.',
            helperText: 'Custom title for the photo gallery section'
          },
          {
            name: 'images',
            label: 'Gallery Images',
            type: 'array',
            itemType: 'object',
            maxItems: 12,
            fields: [
              { name: 'url', label: 'Image URL', type: 'image', required: true },
              { name: 'alt', label: 'Alt Text', type: 'text', required: true },
              { name: 'caption', label: 'Caption (Optional)', type: 'text' }
            ]
          }
        ]
      }
    ])
  },

  'whats-new-glamlink': {
    id: 'whats-new-glamlink',
    label: "What's New in Glamlink",
    description: 'Platform updates and new features',
    category: 'special',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      {
        name: 'features',
        label: 'New Features',
        type: 'array',
        itemType: 'object',
        fields: [
          { name: 'title', label: 'Feature Title', type: 'text', required: true },
          { name: 'description', label: 'Description', type: 'textarea', required: true },
          { name: 'icon', label: 'Icon', type: 'icon' },
          { name: 'availability', label: 'Availability', type: 'text' }
        ]
      },
      {
        name: 'sneakPeeks',
        label: 'Coming Soon',
        type: 'array',
        itemType: 'object',
        fields: [
          { name: 'title', label: 'Title', type: 'text', required: true },
          { name: 'teaser', label: 'Teaser', type: 'textarea' },
          { 
            name: 'releaseDate', 
            label: 'Release Date / Timeline', 
            type: 'text',
            placeholder: 'e.g., 2025-09-30, Q4 2026, In dev room, Coming Soon',
            helperText: 'Enter a date (YYYY-MM-DD) or custom text like "Q4 2026" or "In development"'
          }
        ]
      },
      {
        name: 'tips',
        label: 'Pro Tips',
        type: 'array',
        itemType: 'object',
        fields: [
          { name: 'title', label: 'Tip Title', type: 'text', required: true },
          { name: 'description', label: 'Description', type: 'textarea', required: true },
          { name: 'link', label: 'Learn More Link', type: 'link-action', helperText: 'Can be a link or trigger app download' }
        ]
      },
      {
        name: 'usageBoosts',
        label: 'Usage Boosts',
        type: 'array',
        itemType: 'object',
        fields: [
          { name: 'title', label: 'Action Title', type: 'text', required: true },
          { name: 'metric', label: 'Metric (e.g. +65%)', type: 'text', required: true },
          { name: 'impact', label: 'Impact Description', type: 'textarea' }
        ]
      },
      { name: 'ctaButtonText', label: 'CTA Button Text', type: 'text', placeholder: 'e.g., Explore All Features' },
      { name: 'ctaButtonLink', label: 'CTA Button Link', type: 'link-action', helperText: 'Can be a link or trigger app download' }
    ])
  },

  'top-treatment': {
    id: 'top-treatment',
    label: 'Top Treatment',
    description: 'Featured beauty treatment showcase',
    category: 'commerce',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      { name: 'treatmentName', label: 'Treatment Name', type: 'text', required: true },
      
      // Treatment Name Typography Settings - Grouped
      {
        name: 'treatmentNameTypography',
        label: 'Treatment Name Text Styling',
        type: 'object',
        columns: 4, // Display fields horizontally
        fields: [
          {
            name: 'fontSize',
            label: 'Size',
            type: 'select',
            options: [
              { value: 'text-xs', label: 'XS' },
              { value: 'text-sm', label: 'S' },
              { value: 'text-base', label: 'M' },
              { value: 'text-lg', label: 'L' },
              { value: 'text-xl', label: 'XL' },
              { value: 'text-2xl', label: '2XL' }
            ],
            defaultValue: 'text-lg',
            columns: 1
          },
          {
            name: 'fontFamily',
            label: 'Font',
            type: 'select',
            options: [
              { value: 'font-sans', label: 'Sans' },
              { value: 'font-serif', label: 'Serif' },
              { value: 'font-mono', label: 'Mono' },
              { value: 'font-[Georgia,serif]', label: 'Georgia' },
              { value: 'font-[Times_New_Roman,serif]', label: 'Times' },
              { value: 'font-[Garamond,serif]', label: 'Garamond' },
              { value: 'font-[Helvetica,sans-serif]', label: 'Helvetica' },
              { value: 'font-[Arial,sans-serif]', label: 'Arial' },
              { value: 'font-[Roboto,sans-serif]', label: 'Roboto' },
              { value: 'font-[Montserrat,sans-serif]', label: 'Montserrat' },
              { value: 'font-[Playfair_Display,serif]', label: 'Playfair' }
            ],
            defaultValue: 'font-sans',
            columns: 1
          },
          {
            name: 'fontWeight',
            label: 'Weight',
            type: 'select',
            options: [
              { value: 'font-light', label: 'Light' },
              { value: 'font-normal', label: 'Normal' },
              { value: 'font-medium', label: 'Medium' },
              { value: 'font-semibold', label: 'Semi' },
              { value: 'font-bold', label: 'Bold' }
            ],
            defaultValue: 'font-bold',
            columns: 1
          },
          {
            name: 'fontStyle',
            label: 'Style',
            type: 'select',
            options: [
              { value: '', label: 'Normal' },
              { value: 'italic', label: 'Italic' }
            ],
            defaultValue: '',
            columns: 1
          },
          {
            name: 'color',
            label: 'Color',
            type: 'select',
            options: [
              { value: 'text-gray-900', label: 'Black' },
              { value: 'text-gray-700', label: 'Dark' },
              { value: 'text-gray-600', label: 'Gray' },
              { value: 'text-gray-500', label: 'Light' },
              { value: 'text-glamlink-teal', label: 'Teal' },
              { value: 'text-glamlink-purple', label: 'Purple' },
              { value: 'text-glamlink-gold', label: 'Gold' }
            ],
            defaultValue: 'text-glamlink-gold',
            columns: 1
          },
          {
            name: 'alignment',
            label: 'Align',
            type: 'select',
            options: [
              { value: 'left', label: 'Left' },
              { value: 'center', label: 'Center' },
              { value: 'right', label: 'Right' },
              { value: 'justify', label: 'Justify' }
            ],
            defaultValue: 'center',
            columns: 1
          }
        ]
      },
      
      { name: 'heroImage', label: 'Hero Image', type: 'image', required: true, helperText: 'Required as fallback when no video is selected', customActions: ['extractVideoThumbnail'] },
      
      // Hero Video Settings - Grouped like mainStory for proper conditional filtering
      {
        name: 'heroVideoSettings',
        label: 'Hero Video Settings',
        type: 'object',
        fields: [
          {
            name: 'videoType',
            label: 'Hero Video Type',
            type: 'select',
            options: [
              { value: 'none', label: 'No video' },
              { value: 'file', label: 'Video file' },
              { value: 'youtube', label: 'YouTube Video' }
            ],
            defaultValue: 'none',
            helperText: 'Choose video source for hero section'
          },
          {
            name: 'video',
            label: 'Hero Video',
            type: 'video',
            helperText: 'Upload a video file (mp4, webm, mov)',
            condition: { field: 'videoType', value: 'file' }
          },
          {
            name: 'videoUrl',
            label: 'YouTube Video Link',
            type: 'url',
            placeholder: 'https://www.youtube.com/watch?v=...',
            helperText: 'Enter a valid YouTube video URL',
            condition: { field: 'videoType', value: 'youtube' }
          }
        ]
      },
      { name: 'aCloserLook', label: 'A Closer Look', type: 'richtext', required: true, rows: 8, helperText: 'Full content with HTML formatting support' },
      {
        name: 'benefits',
        label: 'Key Benefits',
        type: 'array',
        itemType: 'text',
        maxItems: 5
      },
      { name: 'duration', label: 'Treatment Duration', type: 'text' },
      { name: 'frequency', label: 'Recommended Frequency', type: 'text' },
      { name: 'priceRange', label: 'Price Range', type: 'text' },
      { name: 'results', label: 'Expected Results', type: 'textarea' },
      {
        name: 'beforeAfter',
        label: 'Before/After Images',
        type: 'object',
        fields: [
          { name: 'before', label: 'Before Image', type: 'image' },
          { name: 'after', label: 'After Image', type: 'image' }
        ]
      },
      {
        name: 'proInsights',
        label: 'Professional Insights',
        type: 'array',
        itemType: 'object',
        maxItems: 3,
        fields: [
          { name: 'proName', label: 'Professional Name', type: 'text', required: true },
          { name: 'proImage', label: 'Professional Image', type: 'image' },
          { name: 'quote', label: 'Quote', type: 'textarea', required: true }
        ]
      },
      { name: 'bookingLink', label: 'Booking Link', type: 'link-action', helperText: 'Can be a link or trigger app download' },
      { name: 'additionalInfo', label: 'Additional Info / Pro Tip', type: 'textarea', rows: 3 }
    ])
  },

  'top-product-spotlight': {
    id: 'top-product-spotlight',
    label: 'Top Product Spotlight',
    description: 'Featured product showcase',
    category: 'commerce',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      { name: 'productName', label: 'Product Name', type: 'text', required: true },
      { name: 'productImage', label: 'Product Image', type: 'image', required: true },
      { name: 'brandName', label: 'Brand Name', type: 'text', required: true },
      { name: 'price', label: 'Price', type: 'number', required: true },
      { name: 'originalPrice', label: 'Original Price', type: 'number' },
      { name: 'discount', label: 'Discount %', type: 'number' },
      { name: 'description', label: 'Description', type: 'textarea', required: true },
      {
        name: 'keyFeatures',
        label: 'Key Features',
        type: 'array',
        itemType: 'text',
        maxItems: 5
      },
      {
        name: 'ingredients',
        label: 'Key Ingredients',
        type: 'array',
        itemType: 'text'
      },
      { name: 'isBestseller', label: 'Bestseller', type: 'toggle' },
      {
        name: 'proRecommendation',
        label: 'Pro Recommendation',
        type: 'object',
        fields: [
          { name: 'proName', label: 'Professional Name', type: 'text' },
          { name: 'proImage', label: 'Professional Image', type: 'image' },
          { name: 'quote', label: 'Recommendation', type: 'textarea' }
        ]
      },
      { name: 'rating', label: 'Rating (1-5)', type: 'number', validation: { min: 1, max: 5 } },
      { name: 'reviewCount', label: 'Review Count', type: 'number' },
      { name: 'unitsSold', label: 'Units Sold', type: 'number' },
      {
        name: 'reviewHighlights',
        label: 'Review Highlights',
        type: 'array',
        itemType: 'text',
        maxItems: 3,
        helperText: 'Top customer review quotes'
      },
      {
        name: 'similarProducts',
        label: 'Similar Products',
        type: 'array',
        itemType: 'object',
        maxItems: 3,
        fields: [
          { name: 'id', label: 'Product ID', type: 'text' },
          { name: 'name', label: 'Product Name', type: 'text', required: true },
          { name: 'image', label: 'Product Image', type: 'image' },
          { name: 'price', label: 'Price', type: 'number' },
          { name: 'link', label: 'Product Link', type: 'link-action', helperText: 'Can be a link or trigger app download' }
        ]
      },
      { name: 'shopLink', label: 'Shop Link', type: 'link-action', helperText: 'Can be a link or trigger app download' }
    ])
  },

  'maries-column': {
    id: 'maries-column',
    label: "Marie's Column",
    description: 'Editorial column from the founder',
    category: 'editorial',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      { name: 'title', label: 'Column Title', type: 'text', required: true },
      { name: 'subtitle', label: 'Subtitle', type: 'text' },
      { name: 'authorImage', label: 'Author Image', type: 'image' },
      { name: 'openingQuote', label: 'Opening Quote', type: 'textarea', rows: 2 },
      { name: 'mainContent', label: 'Main Content', type: 'richtext', required: true },
      {
        name: 'keyTakeaways',
        label: 'Key Takeaways',
        type: 'array',
        itemType: 'text',
        maxItems: 5
      },
      {
        name: 'actionItems',
        label: 'Action Items',
        type: 'array',
        itemType: 'text',
        maxItems: 5
      },
      { name: 'closingThought', label: 'Closing Thought', type: 'textarea', rows: 2 },
      { name: 'signatureImage', label: 'Signature Image', type: 'image' }
    ])
  },

  'maries-corner': {
    id: 'maries-corner',
    label: "Marie's Corner (Magazine Layout)",
    description: 'Magazine-style layout with main story and sidebars',
    category: 'editorial',
    fields: addCommonFields([
      { name: 'tagline', label: 'Tagline', type: 'text', placeholder: 'Pro Tips for Lasting Lash Extensions', required: true },
      { name: 'subtitle', label: 'Subtitle', type: 'text', placeholder: 'Monthly insights from Marie, GlamLink Founding Pro & Lash Expert' },
      { name: 'subtitle2', label: 'Subtitle 2 (Optional)', type: 'text', placeholder: 'Additional subtitle text' },
      { name: 'showAuthorInHeader', label: 'Show Author in Header', type: 'toggle', defaultValue: true, helperText: 'Display author image and badge in the header section alongside title' },
      { name: 'badgeText', label: 'Badge Text', type: 'text', defaultValue: 'FOUNDING PRO', placeholder: 'FOUNDING PRO' },
      {
        name: 'badgeWidth',
        label: 'Badge Width',
        type: 'select',
        options: [
          { value: 'auto', label: 'Auto (fit text)' },
          { value: 'fixed', label: 'Fixed Width' }
        ],
        defaultValue: 'fixed',
        helperText: 'Control how the badge width behaves'
      },
      {
        name: 'badgeFontSize',
        label: 'Badge Font Size',
        type: 'select',
        options: [
          { value: 'text-[10px]', label: 'Extra Small (10px)' },
          { value: 'text-xs', label: 'Small (12px)' },
          { value: 'text-sm', label: 'Medium (14px)' }
        ],
        defaultValue: 'text-xs',
        helperText: 'Size of the badge text'
      },
      {
        name: 'badgePadding',
        label: 'Badge Padding',
        type: 'select',
        options: [
          { value: 'px-2 py-1', label: 'Small' },
          { value: 'px-3 py-1', label: 'Medium' },
          { value: 'px-4 py-1', label: 'Large' }
        ],
        defaultValue: 'px-3 py-1',
        helperText: 'Internal padding of the badge'
      },
      
      // Header layout preset
      {
        name: 'headerLayout',
        label: 'Header Layout Preset',
        type: 'select',
        options: [
          { value: 'layout1', label: 'Classic Magazine' },
          { value: 'layout2', label: 'Modern Editorial' },
          { value: 'layout3', label: 'Bold Impact' },
          { value: 'custom', label: 'Custom' }
        ],
        defaultValue: 'layout2',
        helperText: 'Choose a preset layout or select custom to configure manually'
      },
      
      // Typography customization
      {
        name: 'titleFontSize',
        label: 'Title Font Size',
        type: 'select',
        options: [
          { value: 'text-3xl md:text-4xl', label: 'Medium' },
          { value: 'text-4xl md:text-5xl', label: 'Large' },
          { value: 'text-5xl md:text-6xl', label: 'Extra Large' }
        ]
      },
      {
        name: 'titleFontFamily',
        label: 'Title Font Family',
        type: 'select',
        options: [
          { value: 'font-serif', label: 'Serif' },
          { value: 'font-sans', label: 'Sans Serif' },
          { value: 'font-[Georgia,serif]', label: 'Georgia' },
          { value: 'font-[Playfair_Display,serif]', label: 'Playfair Display' },
          { value: 'font-[Merriweather,serif]', label: 'Merriweather' }
        ]
      },
      {
        name: 'taglineFontSize',
        label: 'Tagline Font Size',
        type: 'select',
        options: [
          { value: 'text-lg md:text-xl', label: 'Medium' },
          { value: 'text-xl md:text-2xl', label: 'Large' },
          { value: 'text-2xl md:text-3xl', label: 'Extra Large' }
        ]
      },
      {
        name: 'taglineFontFamily',
        label: 'Tagline Font Family',
        type: 'select',
        options: [
          { value: 'font-serif', label: 'Serif' },
          { value: 'font-sans', label: 'Sans Serif' },
          { value: 'font-[Georgia,serif]', label: 'Georgia' },
          { value: 'font-[Montserrat,sans-serif]', label: 'Montserrat' }
        ]
      },
      {
        name: 'subtitleFontSize',
        label: 'Subtitle Font Size',
        type: 'select',
        options: [
          { value: 'text-xs md:text-sm', label: 'Small' },
          { value: 'text-sm', label: 'Medium' },
          { value: 'text-base', label: 'Large' }
        ]
      },
      {
        name: 'subtitleFontFamily',
        label: 'Subtitle Font Family',
        type: 'select',
        options: [
          { value: 'font-serif', label: 'Serif' },
          { value: 'font-sans', label: 'Sans Serif' },
          { value: 'font-light font-sans', label: 'Light Sans' }
        ]
      },
      
      // Author image size
      {
        name: 'authorImageSize',
        label: 'Author Image Size (Preset)',
        type: 'select',
        options: [
          { value: 'small', label: 'Small (48px)' },
          { value: 'medium', label: 'Medium (64px)' },
          { value: 'large', label: 'Large (80px)' },
          { value: 'xl', label: 'Extra Large (96px)' },
          { value: 'custom', label: 'Custom Size (use fields below)' }
        ],
        defaultValue: 'large',
        helperText: 'Select a preset size or choose custom to set exact dimensions'
      },
      {
        name: 'authorImageWidth',
        label: 'Custom Width (px)',
        type: 'number',
        placeholder: '80',
        defaultValue: 80,
        helperText: 'Width in pixels when using custom size',
        validation: {
          min: 40,
          max: 500
        }
      },
      {
        name: 'authorImageHeight',
        label: 'Custom Height (px)',
        type: 'number',
        placeholder: '80',
        defaultValue: 80,
        helperText: 'Height in pixels when using custom size',
        validation: {
          min: 40,
          max: 500
        }
      },
      {
        name: 'authorBadgePosition',
        label: 'Badge Position',
        type: 'select',
        options: [
          { value: 'bottom-center', label: 'Bottom Center' },
          { value: 'bottom-left', label: 'Bottom Left' },
          { value: 'bottom-right', label: 'Bottom Right' }
        ],
        defaultValue: 'bottom-center',
        helperText: 'Position of the badge on the author image'
      },
      {
        name: 'authorImageBackground',
        label: 'Author Image Background',
        type: 'select',
        options: [
          { value: '', label: 'None (transparent)' },
          { value: 'bg-[#f5e6d3]', label: 'Beige' },
          { value: 'bg-gray-100', label: 'Light Gray' },
          { value: 'bg-gray-200', label: 'Gray' },
          { value: 'bg-white', label: 'White' },
          { value: 'bg-glamlink-purple/10', label: 'Light Purple' },
          { value: 'bg-glamlink-teal/10', label: 'Light Teal' }
        ],
        defaultValue: 'bg-[#f5e6d3]',
        helperText: 'Background color behind the author profile image'
      },
      { 
        name: 'authorImagePosition', 
        label: 'Author Image Position', 
        type: 'select',
        options: [
          { value: 'center', label: 'Center (default)' },
          { value: 'top', label: 'Top' },
          { value: 'bottom', label: 'Bottom' },
          { value: 'center top', label: 'Center Top' },
          { value: 'center bottom', label: 'Center Bottom' },
          { value: 'left', label: 'Left' },
          { value: 'right', label: 'Right' },
          { value: 'custom', label: 'Use custom values' }
        ],
        defaultValue: 'center',
        helperText: 'Control which part of the image is visible when cropped'
      },
      { 
        name: 'authorImagePositionX', 
        label: 'Custom Position X (%)', 
        type: 'number',
        placeholder: '50',
        helperText: 'Horizontal position (0=left, 50=center, 100=right). Only used when position is "custom".'
      },
      { 
        name: 'authorImagePositionY', 
        label: 'Custom Position Y (%)', 
        type: 'number',
        placeholder: '50',
        helperText: 'Vertical position (0=top, 50=center, 100=bottom). Only used when position is "custom".'
      },
      
      // Quote styling
      {
        name: 'quoteAlignment',
        label: 'Quote Position',
        type: 'select',
        options: [
          { value: 'left', label: 'Left Aligned' },
          { value: 'center', label: 'Center' },
          { value: 'bottom-center', label: 'Bottom Center' }
        ],
        defaultValue: 'bottom-center'
      },
      {
        name: 'quoteTextColor',
        label: 'Quote Text Color',
        type: 'select',
        options: [
          { value: 'text-white', label: 'White' },
          { value: 'text-gray-100', label: 'Light Gray' },
          { value: 'text-gray-800', label: 'Dark Gray' },
          { value: 'text-black', label: 'Black' }
        ]
      },
      {
        name: 'quoteStyle',
        label: 'Quote Style',
        type: 'select',
        options: [
          { value: 'decorative', label: 'Decorative (Large Quotes)' },
          { value: 'inline', label: 'Inline (Standard Quotes)' }
        ],
        defaultValue: 'inline'
      },
      
      // Layout Settings
      {
        name: 'enableSingleColumn',
        label: 'Enable Single Column Layout',
        type: 'toggle',
        defaultValue: false,
        helperText: 'Display content in a single column instead of the default two-column layout on large screens'
      },
      
      // Visibility Settings
      { 
        name: 'showMariesPicks', 
        label: "Show Marie's Picks", 
        type: 'toggle', 
        defaultValue: true, 
        helperText: 'Show/hide the product recommendations section' 
      },
      { 
        name: 'showSideStories', 
        label: 'Show Numbered Tips', 
        type: 'toggle', 
        defaultValue: true, 
        helperText: 'Show/hide the numbered tips section' 
      },
      { 
        name: 'numberedTipsTitle', 
        label: 'Numbered Tips Title', 
        type: 'text',
        placeholder: '{count} THINGS YOU SHOULD NEVER DO AFTER A LASH APPOINTMENT',
        helperText: 'Use {count} as placeholder for the number of tips. Leave empty for default.'
      },
      { 
        name: 'displayNumbers', 
        label: 'Display Numbers Next to Tips', 
        type: 'toggle',
        defaultValue: true,
        helperText: 'Show/hide the numbers beside each tip'
      },
      { 
        name: 'showSocialLink', 
        label: 'Show Social Media', 
        type: 'toggle', 
        defaultValue: true, 
        helperText: 'Show/hide the social media follow section' 
      },
      
      // Drop cap styling for article
      { 
        name: 'enableDropCap', 
        label: 'Enable Drop Cap', 
        type: 'toggle', 
        defaultValue: true, 
        helperText: 'Show large decorative first letter in article' 
      },
      { 
        name: 'dropCapStyle', 
        label: 'Drop Cap Style', 
        type: 'select', 
        options: [
          { value: 'classic', label: 'Classic (Serif, floated)' },
          { value: 'modern', label: 'Modern (Bold, background)' },
          { value: 'elegant', label: 'Elegant (Decorative border)' }
        ], 
        defaultValue: 'classic' 
      },
      { 
        name: 'dropCapColor', 
        label: 'Drop Cap Color', 
        type: 'select', 
        options: [
          { value: '', label: 'Default (inherit)' },
          { value: 'text-glamlink-purple', label: 'Purple' },
          { value: 'text-glamlink-teal', label: 'Teal' },
          { value: 'text-gray-900', label: 'Black' },
          { value: 'text-gray-600', label: 'Gray' }
        ], 
        defaultValue: '' 
      },
      
      {
        name: 'mainStory',
        label: 'Main Story',
        type: 'object',
        fields: [
          { name: 'title', label: 'Main Quote/Headline', type: 'textarea', rows: 3, required: true },
          { name: 'articleTitle', label: 'Article Title', type: 'text', placeholder: 'Optional title that appears above the article content', required: false },
          { 
            name: 'articleVideoType', 
            label: 'Article Video Type', 
            type: 'select',
            options: [
              { value: 'none', label: 'No video' },
              { value: 'file', label: 'Video file' },
              { value: 'youtube', label: 'YouTube Video' }
            ],
            defaultValue: 'none',
            helperText: 'Choose video source for the article'
          },
          { 
            name: 'articleVideo', 
            label: 'Article Video', 
            type: 'video', 
            helperText: 'Upload a video file (mp4, webm, mov)',
            condition: { field: 'articleVideoType', value: 'file' }
          },
          { 
            name: 'articleVideoUrl', 
            label: 'YouTube Video Link', 
            type: 'url', 
            placeholder: 'https://www.youtube.com/watch?v=...',
            helperText: 'Enter a valid YouTube video URL',
            condition: { field: 'articleVideoType', value: 'youtube' }
          },
          { name: 'content', label: 'Article Content', type: 'richtext', required: true },
          { name: 'backgroundImage', label: 'Background Image for Quote', type: 'image', helperText: 'Optional background image that displays behind the quote text' },
          { name: 'authorImage', label: 'Author Image', type: 'image' },
          { name: 'authorName', label: 'Author Name', type: 'text', defaultValue: 'Marie Marks', required: true },
          { name: 'authorTitle', label: 'Author Title', type: 'text', defaultValue: 'Founder & CEO, Glamlink', required: true }
        ]
      },
      {
        name: 'mariesPicks',
        label: "Marie's Picks",
        type: 'object',
        fields: [
          { name: 'title', label: 'Section Title', type: 'text', defaultValue: "MARIE'S PICKS" },
          {
            name: 'products',
            label: 'Recommended Products',
            type: 'array',
            maxItems: 3,
            itemType: 'object',
            fields: [
              { name: 'name', label: 'Product Name', type: 'text', required: true },
              { name: 'category', label: 'Category', type: 'text', required: true },
              { name: 'image', label: 'Product Image', type: 'image', required: true },
              { name: 'link', label: 'Product Link (optional)', type: 'link-action', helperText: 'Can be a link or trigger app download' }
            ]
          }
        ]
      },
      {
        name: 'sideStories',
        label: 'Numbered Tips (e.g., Things You Should Never Do)',
        type: 'array',
        maxItems: 3,
        itemType: 'object',
        fields: [
          { name: 'number', label: 'Number', type: 'text', defaultValue: '1' },
          { name: 'title', label: 'Tip Title', type: 'text', required: true },
          { name: 'content', label: 'Tip Description', type: 'textarea', rows: 2, required: true }
        ]
      },
      { 
        name: 'showPhotoGallery', 
        label: 'Show Photo Gallery', 
        type: 'toggle', 
        defaultValue: false, 
        helperText: 'Show/hide the photo gallery section' 
      },
      {
        name: 'photoGallery',
        label: 'Photo Gallery',
        type: 'object',
        fields: [
          { name: 'title', label: 'Gallery Title', type: 'text', defaultValue: 'PHOTO GALLERY', placeholder: 'Enter gallery title' },
          {
            name: 'photos',
            label: 'Photos',
            type: 'array',
            maxItems: 6,
            itemType: 'object',
            fields: [
              { name: 'title', label: 'Photo Title', type: 'text', placeholder: 'Optional photo title' },
              { name: 'description', label: 'Photo Description', type: 'textarea', rows: 2, placeholder: 'Optional photo description' },
              { name: 'image', label: 'Photo', type: 'image', required: true }
            ]
          }
        ]
      },
      {
        name: 'socialLink',
        label: 'Social Media Settings',
        type: 'object',
        fields: [
          { 
            name: 'platform', 
            label: 'Platform', 
            type: 'select', 
            options: [
              { value: 'Glamlink', label: 'Glamlink' },
              { value: 'Instagram', label: 'Instagram' },
              { value: 'TikTok', label: 'TikTok' }
            ],
            defaultValue: 'GlamLink'
          },
          { name: 'handle', label: 'Handle/Username', type: 'text', placeholder: 'lashbymarie' },
          { name: 'followText', label: 'Follow Text', type: 'text', placeholder: 'Follow Marie', defaultValue: 'Follow Marie', helperText: 'Customize the follow message' },
          { name: 'qrCode', label: 'QR Code Link', type: 'url', helperText: 'Enter a URL that will be converted to a QR code (e.g., https://glamlink.com/marie)' }
        ]
      }
    ])
  },

  'coin-drop': {
    id: 'coin-drop',
    label: 'Coin Drop',
    description: 'Rewards and loyalty program updates',
    category: 'interactive',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      {
        name: 'monthlyChallenge',
        label: 'Monthly Challenge',
        type: 'object',
        fields: [
          { name: 'title', label: 'Challenge Title', type: 'text', required: true },
          { name: 'description', label: 'Description', type: 'textarea', required: true },
          { name: 'coinReward', label: 'Coin Reward', type: 'number', required: true },
          {
            name: 'steps',
            label: 'Challenge Steps',
            type: 'array',
            itemType: 'text'
          },
          { name: 'deadline', label: 'Deadline', type: 'date' },
          { name: 'participants', label: 'Participants', type: 'number' }
        ]
      },
      {
        name: 'waysToEarn',
        label: 'Ways to Earn Coins',
        type: 'array',
        itemType: 'object',
        fields: [
          { name: 'action', label: 'Action', type: 'text', required: true },
          { name: 'coins', label: 'Coins Earned', type: 'number', required: true },
          { name: 'icon', label: 'Icon', type: 'icon' },
          { name: 'frequency', label: 'Frequency', type: 'text' }
        ]
      },
      {
        name: 'featuredRewards',
        label: 'Featured Rewards',
        type: 'array',
        itemType: 'object',
        fields: [
          { name: 'name', label: 'Reward Name', type: 'text', required: true },
          { name: 'coinCost', label: 'Coin Cost', type: 'number', required: true },
          { name: 'value', label: 'Dollar Value', type: 'number' },
          { name: 'image', label: 'Reward Image', type: 'image' }
        ]
      }
    ])
  },

  'glamlink-stories': {
    id: 'glamlink-stories',
    label: 'Glamlink Stories',
    description: 'User-generated content showcase',
    category: 'social',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      {
        name: 'stories',
        label: 'Featured Stories',
        type: 'array',
        itemType: 'object',
        fields: [
          { name: 'profileName', label: 'Profile Name', type: 'text', required: true },
          { name: 'profileImage', label: 'Profile Image', type: 'image' },
          { name: 'image', label: 'Story Image', type: 'image', required: true },
          { name: 'caption', label: 'Caption', type: 'textarea' },
          {
            name: 'storyType',
            label: 'Story Type',
            type: 'select',
            options: [
              { value: 'before-after', label: 'Before/After' },
              { value: 'tutorial', label: 'Tutorial' },
              { value: 'product', label: 'Product Review' },
              { value: 'review', label: 'Service Review' },
              { value: 'post', label: 'General Post' }
            ]
          },
          { name: 'timestamp', label: 'Posted Date', type: 'date' },
          { name: 'likes', label: 'Likes', type: 'number' },
          { name: 'comments', label: 'Comments', type: 'number' },
          { name: 'views', label: 'Views', type: 'number' },
          {
            name: 'tags',
            label: 'Tags',
            type: 'array',
            itemType: 'text'
          },
          { name: 'isVideo', label: 'Is Video', type: 'toggle' },
          { name: 'link', label: 'Story Link', type: 'link-action', helperText: 'Can be a link or trigger app download' }
        ]
      },
      {
        name: 'featuredStories',
        label: 'Featured Stories (Top Highlights)',
        type: 'array',
        itemType: 'object',
        maxItems: 2,
        fields: [
          { name: 'title', label: 'Story Title', type: 'text', required: true },
          { name: 'description', label: 'Description', type: 'textarea', required: true },
          { name: 'profileName', label: 'Profile Name', type: 'text', required: true },
          { name: 'profileImage', label: 'Profile Image', type: 'image' },
          { name: 'image', label: 'Story Image', type: 'image', required: true },
          { name: 'link', label: 'Story Link', type: 'link-action', helperText: 'Can be a link or trigger app download' },
          { name: 'badge', label: 'Badge Text', type: 'text', placeholder: 'e.g. Most Viewed, Editor\'s Pick' }
        ]
      }
    ])
  },

  'spotlight-city': {
    id: 'spotlight-city',
    label: 'Spotlight City',
    description: 'Featured city beauty scene',
    category: 'editorial',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      { name: 'cityName', label: 'City Name', type: 'text', required: true },
      { name: 'cityImage', label: 'City Image', type: 'image' },
      { name: 'description', label: 'City Description', type: 'textarea' },
      {
        name: 'topPros',
        label: 'Top Professionals',
        type: 'array',
        itemType: 'object',
        fields: [
          { name: 'name', label: 'Name', type: 'text', required: true },
          { name: 'specialty', label: 'Specialty', type: 'text', required: true },
          { name: 'image', label: 'Image', type: 'image' },
          { name: 'link', label: 'Profile Link', type: 'link-action', helperText: 'Can be a link or trigger app download' },
          { name: 'achievement', label: 'Key Achievement', type: 'text' }
        ]
      },
      {
        name: 'localEvents',
        label: 'Local Events',
        type: 'array',
        itemType: 'object',
        fields: [
          { name: 'title', label: 'Event Title', type: 'text', required: true },
          { name: 'date', label: 'Event Date', type: 'date', required: true },
          { name: 'location', label: 'Location', type: 'text', required: true },
          { name: 'description', label: 'Description', type: 'textarea' }
        ]
      },
      {
        name: 'trends',
        label: 'Local Trends',
        type: 'array',
        itemType: 'object',
        fields: [
          { name: 'name', label: 'Trend Name', type: 'text', required: true },
          { name: 'description', label: 'Description', type: 'textarea' },
          {
            name: 'popularity',
            label: 'Popularity',
            type: 'select',
            options: [
              { value: 'emerging', label: 'Emerging' },
              { value: 'trending', label: 'Trending' },
              { value: 'hot', label: 'Hot' }
            ]
          }
        ]
      }
    ])
  },

  'pro-tips': {
    id: 'pro-tips',
    label: 'Pro Tips',
    description: 'Expert beauty tips and advice',
    category: 'editorial',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      { name: 'authorName', label: 'Author Name', type: 'text', required: true },
      { name: 'authorTitle', label: 'Author Title', type: 'text' },
      { name: 'authorImage', label: 'Author Image', type: 'image' },
      { name: 'topic', label: 'Topic', type: 'text', required: true },
      {
        name: 'tips',
        label: 'Tips',
        type: 'array',
        itemType: 'object',
        fields: [
          { name: 'title', label: 'Tip Title', type: 'text', required: true },
          { name: 'content', label: 'Tip Content', type: 'textarea', required: true },
          { name: 'icon', label: 'Icon', type: 'icon' },
          { name: 'proTip', label: 'Pro Tip', type: 'text' }
        ]
      },
      {
        name: 'callToAction',
        label: 'Call to Action',
        type: 'object',
        fields: [
          { name: 'text', label: 'CTA Text', type: 'text' },
          { name: 'link', label: 'CTA Link', type: 'link-action', helperText: 'Can be a link or trigger app download' }
        ]
      }
    ])
  },

  'event-roundup': {
    id: 'event-roundup',
    label: 'Event Roundup',
    description: 'Upcoming and past event coverage',
    category: 'editorial',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      {
        name: 'upcomingEvents',
        label: 'Upcoming Events',
        type: 'array',
        itemType: 'object',
        fields: [
          { name: 'title', label: 'Event Title', type: 'text', required: true },
          { name: 'date', label: 'Date', type: 'date', required: true },
          { name: 'location', label: 'Location', type: 'text', required: true },
          { name: 'description', label: 'Description', type: 'textarea', required: true },
          { name: 'image', label: 'Event Image', type: 'image' },
          { name: 'registrationLink', label: 'Registration Link', type: 'link-action', helperText: 'Can be a link or trigger app download' }
        ]
      },
      {
        name: 'pastEvents',
        label: 'Past Events',
        type: 'array',
        itemType: 'object',
        fields: [
          { name: 'title', label: 'Event Title', type: 'text', required: true },
          { name: 'date', label: 'Date', type: 'date', required: true },
          {
            name: 'highlights',
            label: 'Event Highlights',
            type: 'array',
            itemType: 'text'
          },
          {
            name: 'images',
            label: 'Event Images',
            type: 'array',
            itemType: 'image'
          },
          { name: 'attendees', label: 'Number of Attendees', type: 'number' }
        ]
      }
    ])
  },

  'whats-hot-whats-out': {
    id: 'whats-hot-whats-out',
    label: "What's Hot, What's Out",
    description: 'Trending vs outdated beauty items',
    category: 'editorial',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      {
        name: 'hotItems',
        label: "What's Hot",
        type: 'array',
        itemType: 'object',
        fields: [
          { name: 'item', label: 'Item', type: 'text', required: true },
          { name: 'reason', label: 'Why It\'s Hot', type: 'text' },
          { name: 'emoji', label: 'Emoji', type: 'text' }
        ]
      },
      {
        name: 'outItems',
        label: "What's Out",
        type: 'array',
        itemType: 'object',
        fields: [
          { name: 'item', label: 'Item', type: 'text', required: true },
          { name: 'reason', label: 'Why It\'s Out', type: 'text' },
          { name: 'emoji', label: 'Emoji', type: 'text' }
        ]
      }
    ])
  },

  'quote-wall': {
    id: 'quote-wall',
    label: 'Quote Wall',
    description: 'Inspirational beauty quotes',
    category: 'editorial',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      {
        name: 'quotes',
        label: 'Quotes',
        type: 'array',
        itemType: 'object',
        fields: [
          { name: 'text', label: 'Quote Text', type: 'textarea', required: true },
          { name: 'author', label: 'Author', type: 'text', required: true },
          { name: 'authorTitle', label: 'Author Title', type: 'text' },
          { name: 'authorImage', label: 'Author Image', type: 'image' },
          { name: 'featured', label: 'Featured Quote', type: 'toggle' }
        ]
      },
      { name: 'theme', label: 'Quote Theme', type: 'text' }
    ])
  },

  // Catalog sections
  'beauty-lab': {
    id: 'beauty-lab',
    label: 'Beauty Lab: Clinical Trials',
    description: 'Clinical trial results and scientific data',
    category: 'content',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      { name: 'showStats', label: 'Show Statistics', type: 'toggle', defaultValue: true },
      { name: 'showLabelsGuide', label: 'Show Labels Guide', type: 'toggle', defaultValue: true },
      { name: 'catalogType', label: 'Catalog Type', type: 'text', defaultValue: 'beauty-lab' }
    ])
  },

  'ugc-spotlight': {
    id: 'ugc-spotlight',
    label: 'UGC Spotlight',
    description: 'User-generated content showcase',
    category: 'social',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      { name: 'showCTA', label: 'Show Call to Action', type: 'toggle', defaultValue: true },
      { name: 'catalogType', label: 'Catalog Type', type: 'text', defaultValue: 'ugc-spotlight' }
    ])
  },

  'beauty-box': {
    id: 'beauty-box',
    label: 'Beauty Box Subscriptions',
    description: 'Subscription box offerings',
    category: 'commerce',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      { name: 'showHeader', label: 'Show Header', type: 'toggle', defaultValue: true },
      { name: 'catalogType', label: 'Catalog Type', type: 'text', defaultValue: 'beauty-box' }
    ])
  },

  'gen-z-trends': {
    id: 'gen-z-trends',
    label: 'Gen Alpha & Gen Z Trends',
    description: 'Youth beauty trends',
    category: 'editorial',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      { name: 'showTopics', label: 'Topics to Show', type: 'multiselect', 
        options: [
          { value: '1', label: 'Viral Products' },
          { value: '2', label: 'Dupes' },
          { value: '3', label: 'TikTok Trends' }
        ]
      },
      { name: 'catalogType', label: 'Catalog Type', type: 'text', defaultValue: 'gen-z-trends' }
    ])
  },

  'ai-advisor': {
    id: 'ai-advisor',
    label: 'AI Beauty Advisor',
    description: 'AI-powered beauty recommendations',
    category: 'interactive',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      { name: 'showCompatibilityGuide', label: 'Show Compatibility Guide', type: 'toggle', defaultValue: true },
      { name: 'catalogType', label: 'Catalog Type', type: 'text', defaultValue: 'ai-advisor' }
    ])
  },

  'sustainable': {
    id: 'sustainable',
    label: 'Sustainable Beauty',
    description: 'Eco-friendly beauty products',
    category: 'commerce',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      { name: 'showResources', label: 'Show Resources', type: 'toggle', defaultValue: true },
      { name: 'catalogType', label: 'Catalog Type', type: 'text', defaultValue: 'sustainable' }
    ])
  },

  'investment': {
    id: 'investment',
    label: 'Beauty Investment Calculator',
    description: 'ROI calculator for beauty products',
    category: 'interactive',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      { name: 'catalogType', label: 'Catalog Type', type: 'text', defaultValue: 'investment' }
    ])
  },

  'live-commerce': {
    id: 'live-commerce',
    label: 'Live Commerce Hub',
    description: 'Live shopping events',
    category: 'commerce',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      { name: 'catalogType', label: 'Catalog Type', type: 'text', defaultValue: 'live-commerce' }
    ])
  },

  'science': {
    id: 'science',
    label: 'Beauty Science Simplified',
    description: 'Educational beauty science content',
    category: 'editorial',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      { name: 'catalogType', label: 'Catalog Type', type: 'text', defaultValue: 'science' }
    ])
  },

  'multi-gen': {
    id: 'multi-gen',
    label: 'Multi-Generational Beauty',
    description: 'Beauty for all ages',
    category: 'commerce',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      { name: 'catalogType', label: 'Catalog Type', type: 'text', defaultValue: 'multi-gen' }
    ])
  },
  
  // Magazine Closing Section - Unified closing spread with all sections
  'magazine-closing': {
    id: 'magazine-closing',
    label: 'Closing Spread',
    description: 'Comprehensive closing pages with multiple sections to end the magazine',
    category: 'editorial',
    fields: addCommonFields([
      { name: 'subtitle2', label: 'Section Subtitle 2', type: 'text', placeholder: 'Additional subtitle text' },
      // Visibility Settings
      {
        name: 'showWhatsNext',
        label: "Show What's Next Section",
        type: 'checkbox',
        defaultValue: true,
        helperText: 'Display the upcoming issues and highlights section'
      },
      {
        name: 'showSpotlightReel',
        label: 'Show Spotlight Reel Section',
        type: 'checkbox',
        defaultValue: true,
        helperText: 'Display the pros/brands spotlight grid'
      },
      {
        name: 'showJoinMovement',
        label: 'Show Join Movement Section',
        type: 'checkbox',
        defaultValue: true,
        helperText: 'Display the call-to-action hero section'
      },
      
      // What's Next Fields
      {
        name: 'nextIssueTitle',
        label: 'Next Issue Title',
        type: 'text',
        placeholder: 'Next Week: Fall Beauty Preview'
      },
      {
        name: 'nextIssueCover',
        label: 'Next Issue Cover',
        type: 'image'
      },
      {
        name: 'nextIssueDate',
        label: 'Next Issue Date',
        type: 'date'
      },
      {
        name: 'nextIssueDescription',
        label: 'Next Issue Description',
        type: 'richtext',
        placeholder: 'Describe what readers can expect in the next issue...',
        helperText: 'Rich text description that appears below the next issue title',
        rows: 3
      },
      {
        name: 'upcomingHighlightsTitle',
        label: 'Upcoming Highlights Title',
        type: 'text',
        placeholder: 'Coming Soon',
        defaultValue: 'Coming Soon',
        helperText: 'Title for the upcoming highlights section'
      },
      {
        name: 'upcomingHighlights',
        label: 'Upcoming Highlights',
        type: 'array',
        itemType: 'object',
        maxItems: 6,
        fields: [
          { name: 'title', label: 'Title', type: 'text', required: true },
          { name: 'description', label: 'Description', type: 'text' },
          { name: 'image', label: 'Preview Image', type: 'image' }
        ]
      },
      
      // Spotlight Reel Fields
      {
        name: 'reelTitle',
        label: 'Reel Title',
        type: 'text',
        placeholder: 'Rising Pros to Watch',
        defaultValue: 'Rising Pros to Watch'
      },
      {
        name: 'reelSubTitle',
        label: 'Reel Subtitle',
        type: 'text',
        placeholder: 'Discover the next generation of beauty professionals',
        defaultValue: 'Discover the next generation of beauty professionals',
        helperText: 'Subtitle that appears below the reel title'
      },
      {
        name: 'spotlights',
        label: 'Spotlight Items',
        type: 'array',
        itemType: 'object',
        minItems: 4,
        maxItems: 6,
        fields: [
          { name: 'image', label: 'Image', type: 'image', required: true },
          { name: 'name', label: 'Name', type: 'text', required: true },
          { name: 'caption', label: 'Caption', type: 'text' },
          { name: 'link', label: 'Profile Link', type: 'link-action', helperText: 'Can be a link or trigger app download' }
        ]
      },
      {
        name: 'gridLayout',
        label: 'Grid Layout',
        type: 'select',
        options: [
          { value: '2x3', label: '2 rows, 3 columns' },
          { value: '3x2', label: '3 rows, 2 columns' }
        ],
        defaultValue: '2x3'
      },
      
      // Join Movement Fields
      {
        name: 'heroHeadline',
        label: 'Hero Headline',
        type: 'text',
        placeholder: 'Be Seen. Be Booked. Be Glam.',
        defaultValue: 'Be Seen. Be Booked. Be Glam.'
      },
      {
        name: 'subheadline',
        label: 'Subheadline',
        type: 'text',
        placeholder: 'Join thousands of beauty professionals on Glamlink'
      },
      {
        name: 'bullets',
        label: 'How to Get Featured',
        type: 'array',
        itemType: 'text',
        minItems: 3,
        maxItems: 3,
        defaultValue: [
          'Create your professional profile on Glamlink',
          'Upload your best work and client transformations',
          'Get discovered by thousands of potential clients'
        ]
      },
      {
        name: 'backgroundImage',
        label: 'Background Image',
        type: 'image'
      },
      {
        name: 'useOverlayStyle',
        label: 'Use Overlay Style',
        type: 'checkbox',
        defaultValue: true,
        helperText: 'Apply dark overlay with white text. Uncheck for regular section style with black text.'
      },
      
      // Call to Action Fields
      {
        name: 'ctaHeadline',
        label: 'Call-to-Action Headline',
        type: 'text',
        placeholder: 'Get featured. Get discovered. Join Glamlink today.',
        defaultValue: 'Get featured. Get discovered. Join Glamlink today.'
      },
      {
        name: 'ctaQrCode',
        label: 'QR Code Link',
        type: 'url',
        placeholder: 'https://glamlink.app/join',
        helperText: 'Enter a URL that will be converted to a QR code (e.g., https://glamlink.app/join)'
      },
      {
        name: 'ctaLink',
        label: 'CTA Button Link',
        type: 'link-action',
        placeholder: 'https://glamlink.app/join',
        helperText: 'Can be a link or trigger app download'
      },
      {
        name: 'ctaButtonText',
        label: 'CTA Button Text',
        type: 'text',
        placeholder: 'Join Glamlink',
        defaultValue: 'Join Glamlink'
      },
      {
        name: 'ctaTagline',
        label: 'CTA Tagline',
        type: 'text',
        placeholder: 'Join thousands of beauty professionals',
        defaultValue: 'Join thousands of beauty professionals',
        helperText: 'Optional tagline that appears below the CTA button. Leave empty to hide.'
      }
    ])
  }
};

// Helper function to get schema by ID
export function getSectionSchema(sectionId: string): SectionSchema | undefined {
  return sectionSchemas[sectionId];
}

// Helper function to get all schemas by category
export function getSchemasByCategory(category: string): SectionSchema[] {
  return Object.values(sectionSchemas).filter(schema => schema.category === category);
}

// Helper function to validate field value
export function validateField(field: FieldSchema, value: any): string | null {
  if (field.required && !value) {
    return `${field.label} is required`;
  }

  if (field.validation) {
    const { min, max, minLength, maxLength, pattern } = field.validation;

    if (typeof value === 'string') {
      if (minLength && value.length < minLength) {
        return `${field.label} must be at least ${minLength} characters`;
      }
      if (maxLength && value.length > maxLength) {
        return `${field.label} must be no more than ${maxLength} characters`;
      }
      if (pattern && !new RegExp(pattern).test(value)) {
        return `${field.label} format is invalid`;
      }
    }

    if (typeof value === 'number') {
      if (min !== undefined && value < min) {
        return `${field.label} must be at least ${min}`;
      }
      if (max !== undefined && value > max) {
        return `${field.label} must be no more than ${max}`;
      }
    }
  }

  return null;
}

// Helper to get default values for a schema
export function getDefaultValues(schema: SectionSchema): any {
  const defaults: any = { type: schema.id };
  
  schema.fields.forEach(field => {
    if (field.defaultValue !== undefined) {
      defaults[field.name] = field.defaultValue;
    } else if (field.type === 'array') {
      defaults[field.name] = [];
    } else if (field.type === 'object' && field.fields) {
      const objDefaults: any = {};
      field.fields.forEach(subField => {
        if (subField.defaultValue !== undefined) {
          objDefaults[subField.name] = subField.defaultValue;
        }
      });
      defaults[field.name] = objDefaults;
    } else if (field.type === 'toggle' || field.type === 'checkbox') {
      defaults[field.name] = false;
    } else if (field.type === 'number') {
      defaults[field.name] = 0;
    }
  });

  return defaults;
}