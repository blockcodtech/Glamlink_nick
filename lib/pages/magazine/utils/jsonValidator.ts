import { getSectionSchema, FieldSchema } from '../config/sectionSchemas';

export interface ValidationResult {
  valid: boolean;
  error?: string;
  warnings?: string[];
}

/**
 * Validates that a JSON object matches the expected schema for a section type
 */
export function validateSectionContent(
  content: any,
  sectionType: string
): ValidationResult {
  try {
    // Get the schema for this section type
    const schema = getSectionSchema(sectionType);
    if (!schema) {
      return {
        valid: false,
        error: `Unknown section type: "${sectionType}". Please select a valid section type.`
      };
    }

    // Check if content is an object
    if (!content || typeof content !== 'object') {
      return {
        valid: false,
        error: 'Content must be a valid object'
      };
    }

    // Check if type field matches
    if (content.type !== sectionType) {
      return {
        valid: false,
        error: `Content type "${content.type}" doesn't match expected type "${sectionType}"`
      };
    }

    // Validate fields based on schema
    const validation = validateFields(content, schema.fields);
    if (!validation.valid) {
      return validation;
    }

    return { valid: true };
  } catch (error) {
    return {
      valid: false,
      error: `Validation error: ${error instanceof Error ? error.message : 'Unknown error'}`
    };
  }
}

/**
 * Recursively validates fields against a schema
 */
function validateFields(
  data: any,
  fields: FieldSchema[],
  parentPath: string = ''
): ValidationResult {
  const warnings: string[] = [];

  for (const field of fields) {
    const fieldPath = parentPath ? `${parentPath}.${field.name}` : field.name;
    const value = data[field.name];

    // Check required fields
    if (field.required && (value === undefined || value === null || value === '')) {
      return {
        valid: false,
        error: `Missing required field: ${field.label || field.name} (${fieldPath})`
      };
    }

    // Skip validation for undefined optional fields
    if (value === undefined || value === null) {
      continue;
    }

    // Validate based on field type
    const typeValidation = validateFieldType(value, field, fieldPath);
    if (!typeValidation.valid) {
      return typeValidation;
    }

    // Validate nested objects
    if (field.type === 'object' && field.fields) {
      const nestedValidation = validateFields(value, field.fields, fieldPath);
      if (!nestedValidation.valid) {
        return nestedValidation;
      }
      if (nestedValidation.warnings) {
        warnings.push(...nestedValidation.warnings);
      }
    }

    // Validate arrays
    if (field.type === 'array') {
      if (!Array.isArray(value)) {
        return {
          valid: false,
          error: `Field ${fieldPath} must be an array`
        };
      }

      // Check min/max items
      if (field.minItems && value.length < field.minItems) {
        return {
          valid: false,
          error: `${field.label || field.name} must have at least ${field.minItems} items`
        };
      }
      if (field.maxItems && value.length > field.maxItems) {
        return {
          valid: false,
          error: `${field.label || field.name} must have at most ${field.maxItems} items`
        };
      }

      // Validate array items if schema is provided
      if (field.fields) {
        for (let i = 0; i < value.length; i++) {
          const itemValidation = validateFields(
            value[i],
            field.fields,
            `${fieldPath}[${i}]`
          );
          if (!itemValidation.valid) {
            return itemValidation;
          }
          if (itemValidation.warnings) {
            warnings.push(...itemValidation.warnings);
          }
        }
      }
    }
  }

  return { valid: true, warnings: warnings.length > 0 ? warnings : undefined };
}

/**
 * Validates a field value against its expected type
 */
function validateFieldType(
  value: any,
  field: FieldSchema,
  fieldPath: string
): ValidationResult {
  switch (field.type) {
    case 'text':
    case 'textarea':
    case 'richtext':
    case 'email':
    case 'url':
    case 'date':
    case 'time':
    case 'color':
    case 'icon':
      if (typeof value !== 'string') {
        return {
          valid: false,
          error: `Field ${fieldPath} must be a string`
        };
      }
      break;

    case 'number':
      if (typeof value !== 'number') {
        return {
          valid: false,
          error: `Field ${fieldPath} must be a number`
        };
      }
      if (field.validation) {
        if (field.validation.min !== undefined && value < field.validation.min) {
          return {
            valid: false,
            error: `${field.label || field.name} must be at least ${field.validation.min}`
          };
        }
        if (field.validation.max !== undefined && value > field.validation.max) {
          return {
            valid: false,
            error: `${field.label || field.name} must be at most ${field.validation.max}`
          };
        }
      }
      break;

    case 'toggle':
    case 'checkbox':
      if (typeof value !== 'boolean') {
        return {
          valid: false,
          error: `Field ${fieldPath} must be a boolean (true/false)`
        };
      }
      break;

    case 'image':
    case 'video':
    case 'file':
      if (typeof value !== 'string') {
        return {
          valid: false,
          error: `Field ${fieldPath} must be a string (URL or path)`
        };
      }
      break;

    case 'select':
      if (field.options) {
        const validValues = field.options.map(opt => opt.value);
        if (!validValues.includes(value)) {
          return {
            valid: false,
            error: `Field ${fieldPath} must be one of: ${validValues.join(', ')}`
          };
        }
      }
      break;

    case 'multiselect':
      if (!Array.isArray(value)) {
        return {
          valid: false,
          error: `Field ${fieldPath} must be an array`
        };
      }
      if (field.options) {
        const validValues = field.options.map(opt => opt.value);
        for (const item of value) {
          if (!validValues.includes(item)) {
            return {
              valid: false,
              error: `Invalid value "${item}" in ${fieldPath}. Must be one of: ${validValues.join(', ')}`
            };
          }
        }
      }
      break;

    case 'array':
      if (!Array.isArray(value)) {
        return {
          valid: false,
          error: `Field ${fieldPath} must be an array`
        };
      }
      break;

    case 'object':
      if (typeof value !== 'object' || Array.isArray(value)) {
        return {
          valid: false,
          error: `Field ${fieldPath} must be an object`
        };
      }
      break;
  }

  return { valid: true };
}

/**
 * Formats JSON string with proper indentation
 */
export function formatJSON(jsonString: string): string | null {
  try {
    const parsed = JSON.parse(jsonString);
    return JSON.stringify(parsed, null, 2);
  } catch {
    return null;
  }
}

/**
 * Safely parses JSON string
 */
export function parseJSON(jsonString: string): { data?: any; error?: string } {
  try {
    const data = JSON.parse(jsonString);
    return { data };
  } catch (error) {
    if (error instanceof SyntaxError) {
      const match = error.message.match(/position (\d+)/);
      if (match) {
        const position = parseInt(match[1]);
        const lines = jsonString.substring(0, position).split('\n');
        const line = lines.length;
        return { error: `Invalid JSON syntax at line ${line}` };
      }
      return { error: `Invalid JSON syntax: ${error.message}` };
    }
    return { error: 'Failed to parse JSON' };
  }
}