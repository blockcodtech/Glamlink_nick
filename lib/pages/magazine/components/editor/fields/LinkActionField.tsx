'use client';

import { useState, useEffect } from 'react';
import { LinkFieldValue, LinkActionType } from '../../../types/linkAction';

interface LinkActionFieldProps {
  value: LinkFieldValue | string | null | undefined;
  onChange: (value: LinkFieldValue) => void;
  label?: string;
  placeholder?: string;
  helperText?: string;
  required?: boolean;
}

export default function LinkActionField({
  value,
  onChange,
  label,
  placeholder = 'https://example.com',
  helperText,
  required = false
}: LinkActionFieldProps) {
  // Normalize the value to LinkFieldValue format
  const normalizedValue: LinkFieldValue = (() => {
    if (!value) return { url: '', action: 'link' };
    if (typeof value === 'string') return { url: value, action: 'link' };
    return {
      url: value.url || '',
      action: value.action || 'link'
    };
  })();
  
  const [url, setUrl] = useState(normalizedValue.url);
  const [action, setAction] = useState<LinkActionType>(normalizedValue.action || 'link');
  const [isPopup, setIsPopup] = useState(
    normalizedValue.action === 'pro-popup' || normalizedValue.action === 'user-popup'
  );
  
  // Update local state when prop changes
  useEffect(() => {
    setUrl(normalizedValue.url);
    setAction(normalizedValue.action || 'link');
    setIsPopup(normalizedValue.action === 'pro-popup' || normalizedValue.action === 'user-popup');
  }, [normalizedValue.url, normalizedValue.action]);
  
  // Handle URL change
  const handleUrlChange = (newUrl: string) => {
    setUrl(newUrl);
    onChange({ url: newUrl, action });
  };
  
  // Handle primary action type change (link vs popup)
  const handlePrimaryActionChange = (isPop: boolean) => {
    setIsPopup(isPop);
    if (isPop) {
      // Default to pro-popup when switching to popup
      // Set a dummy URL for popups since they don't need a real URL
      const newAction = 'pro-popup' as LinkActionType;
      setAction(newAction);
      setUrl('#');
      onChange({ url: '#', action: newAction });
    } else {
      // Switch back to regular link
      setAction('link');
      setUrl('');
      onChange({ url: '', action: 'link' });
    }
  };
  
  // Handle popup type change
  const handlePopupTypeChange = (popupType: 'pro-popup' | 'user-popup') => {
    setAction(popupType);
    // Keep the dummy URL for popups
    onChange({ url: '#', action: popupType });
  };
  
  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      
      <div className="flex gap-2">
        {/* Primary Action Type Selector */}
        <select
          value={isPopup ? 'popup' : 'link'}
          onChange={(e) => handlePrimaryActionChange(e.target.value === 'popup')}
          className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          aria-label="Link action type"
        >
          <option value="link">🔗 Regular Link</option>
          <option value="popup">📱 App Download Popup</option>
        </select>
        
        {/* Conditional rendering based on primary action */}
        {isPopup ? (
          // Show app type dropdown for popup
          <select
            value={action}
            onChange={(e) => handlePopupTypeChange(e.target.value as 'pro-popup' | 'user-popup')}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="App download type"
          >
            <option value="pro-popup">✨ Pro App Download</option>
            <option value="user-popup">👤 User App Download</option>
          </select>
        ) : (
          // Show URL input for regular link
          <input
            type="url"
            value={url}
            onChange={(e) => handleUrlChange(e.target.value)}
            placeholder={placeholder}
            required={required}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        )}
      </div>
      
      {/* Helper text and preview */}
      <div className="text-sm">
        {helperText && (
          <p className="text-gray-500 mb-1">{helperText}</p>
        )}
        
        {/* Preview of behavior */}
        <p className="text-gray-600 italic">
          {action === 'link' && url && (
            <>Will open: <span className="text-blue-600">{url}</span></>
          )}
          {action === 'link' && !url && (
            <>Enter a URL to create a link</>
          )}
          {action === 'pro-popup' && (
            <>Will show: <span className="text-purple-600">Pro App download popup</span></>
          )}
          {action === 'user-popup' && (
            <>Will show: <span className="text-teal-600">User App download popup</span></>
          )}
        </p>
      </div>
    </div>
  );
}