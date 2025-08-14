'use client';

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import storageService from '@/lib/services/firebase/storageService';
import ImageCropModal from './ImageCropModal';
import { getImageUrl, getOriginalImageUrl, isImageObject } from '../../utils/imageCropUtils';

interface ImageUploadFieldProps {
  value: string | { url: string; originalUrl?: string; cropData?: any; objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down'; objectPositionX?: number; objectPositionY?: number };
  onChange: (value: string | { url: string; originalUrl?: string; cropData?: any; objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down'; objectPositionX?: number; objectPositionY?: number }) => void;
  onGalleryClick: () => void;
  issueId: string;
  imageType?: 'cover' | 'background' | 'content';
  label?: string;
  placeholder?: string;
  required?: boolean;
  onExtractVideoThumbnail?: () => void;
  fieldName?: string;
}

export default function ImageUploadField({
  value,
  onChange,
  onGalleryClick,
  issueId,
  imageType = 'cover',
  label = 'Image URL',
  placeholder = '/images/cover.png',
  required = false,
  onExtractVideoThumbnail,
  fieldName = 'image'
}: ImageUploadFieldProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showCropModal, setShowCropModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Extract URLs from value (handle both string and object formats)
  const displayUrl = getImageUrl(value);
  const originalUrl = getOriginalImageUrl(value);
  const [previewUrl, setPreviewUrl] = useState<string>(displayUrl);
  
  // Check if URL is from Firebase Storage
  const isFirebaseUrl = displayUrl?.includes('firebasestorage.googleapis.com') || false;
  const isReadOnly = isFirebaseUrl;
  
  // Update previewUrl when value prop changes
  useEffect(() => {
    setPreviewUrl(getImageUrl(value));
  }, [value]);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must be less than 5MB');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);

      // Compress image if needed
      const compressedFile = file.size > 1024 * 1024 
        ? await storageService.compressImage(file, 1200, 1200, 0.8)
        : file;

      // Upload to Firebase
      const timestamp = Date.now();
      const fileName = `${imageType}_${timestamp}_${file.name}`;
      const path = `magazine/${issueId}/${imageType}/${fileName}`;
      
      // Simulate progress (since Firebase doesn't provide upload progress in this implementation)
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 100);

      // Use the compressed file's type if it's a Blob, otherwise use original file type
      const contentType = compressedFile instanceof Blob && compressedFile !== file
        ? compressedFile.type || file.type
        : file.type;

      const downloadUrl = await storageService.uploadImage(
        compressedFile,
        path,
        {
          contentType: contentType,
          customMetadata: {
            issueId,
            imageType,
            originalName: file.name,
            uploadedAt: new Date().toISOString()
          }
        }
      );

      clearInterval(progressInterval);
      setUploadProgress(100);

      // Update the value with the Firebase URL (preserve original and objectFit if exists)
      if (isImageObject(value)) {
        onChange({ ...value, url: downloadUrl });
      } else {
        onChange(downloadUrl);
      }
      setPreviewUrl(downloadUrl);

      // Store in localStorage for gallery
      const storedImages = JSON.parse(localStorage.getItem('magazineEditorImages') || '[]');
      storedImages.unshift({
        url: downloadUrl,
        path,
        imageType,
        issueId,
        uploadedAt: new Date().toISOString(),
        name: file.name
      });
      // Keep only last 50 images
      localStorage.setItem('magazineEditorImages', JSON.stringify(storedImages.slice(0, 50)));

    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Failed to upload image. Please try again.');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleCropComplete = (croppedUrl: string, originalImageUrl: string, cropData: any) => {
    // Store both cropped and original URLs, preserving objectFit and position if they exist
    const currentObjectFit = isImageObject(value) ? value.objectFit : undefined;
    const currentPositionX = isImageObject(value) ? value.objectPositionX : undefined;
    const currentPositionY = isImageObject(value) ? value.objectPositionY : undefined;
    onChange({
      url: croppedUrl,
      originalUrl: originalImageUrl,
      cropData,
      objectFit: currentObjectFit,
      objectPositionX: currentPositionX,
      objectPositionY: currentPositionY
    });
    setPreviewUrl(croppedUrl);
    setShowCropModal(false);
  };

  const handleObjectFitChange = (newObjectFit: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down' | undefined) => {
    if (displayUrl) {
      if (isImageObject(value)) {
        // Clear position values when disabling object-cover
        if (!newObjectFit || newObjectFit !== 'cover') {
          onChange({ ...value, objectFit: newObjectFit, objectPositionX: undefined, objectPositionY: undefined });
        } else {
          onChange({ ...value, objectFit: newObjectFit });
        }
      } else {
        onChange({ url: value, objectFit: newObjectFit });
      }
    }
  };

  const handleObjectPositionXChange = (newX: number | undefined) => {
    if (displayUrl) {
      // Validate range 0-100
      if (newX !== undefined && (newX < 0 || newX > 100)) return;
      
      if (isImageObject(value)) {
        onChange({ ...value, objectPositionX: newX });
      } else {
        onChange({ url: value, objectPositionX: newX, objectFit: 'cover' });
      }
    }
  };

  const handleObjectPositionYChange = (newY: number | undefined) => {
    if (displayUrl) {
      // Validate range 0-100
      if (newY !== undefined && (newY < 0 || newY > 100)) return;
      
      if (isImageObject(value)) {
        onChange({ ...value, objectPositionY: newY });
      } else {
        onChange({ url: value, objectPositionY: newY, objectFit: 'cover' });
      }
    }
  };

  // Get current values
  const currentObjectFit = isImageObject(value) ? value.objectFit : undefined;
  const currentPositionX = isImageObject(value) ? value.objectPositionX : undefined;
  const currentPositionY = isImageObject(value) ? value.objectPositionY : undefined;

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && '*'}
      </label>
      
      <div className="space-y-2">
        {/* URL Input Field */}
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <input
              type="text"
              value={displayUrl || ''}
              onChange={(e) => {
                if (!isReadOnly) {
                  // Preserve crop data if exists
                  if (isImageObject(value)) {
                    onChange({ ...value, url: e.target.value });
                  } else {
                    onChange(e.target.value);
                  }
                  setPreviewUrl(e.target.value);
                }
              }}
              placeholder={placeholder}
              className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-glamlink-teal ${
                isReadOnly ? 'bg-gray-50 cursor-not-allowed pr-10' : ''
              }`}
              required={required}
              readOnly={isReadOnly}
              title={isReadOnly ? 'Firebase URLs cannot be edited directly. Use Upload or Gallery to change.' : ''}
            />
            {isReadOnly && (
              <div className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400" title="Locked: Firebase URL">
                🔒
              </div>
            )}
          </div>
          
          {/* Use Existing Button */}
          <button
            type="button"
            onClick={onGalleryClick}
            className="px-3 py-2 bg-gray-100 text-gray-700 text-sm rounded-md hover:bg-gray-200 transition-colors whitespace-nowrap"
          >
            📁 Use Existing
          </button>
          
          {/* Remove Image Button - Only show when there's a value */}
          {displayUrl && displayUrl.trim() !== '' && (
            <button
              type="button"
              onClick={() => {
                if (isFirebaseUrl) {
                  if (confirm('Are you sure you want to remove this image? This action cannot be undone.')) {
                    onChange('');
                    setPreviewUrl('');
                  }
                } else {
                  onChange('');
                  setPreviewUrl('');
                }
              }}
              className="px-3 py-2 bg-red-100 text-red-700 text-sm rounded-md hover:bg-red-200 transition-colors whitespace-nowrap"
              title="Remove image"
            >
              🗑️ Remove
            </button>
          )}
          
          {/* Crop Image Button - Only show when there's an image */}
          {displayUrl && displayUrl.trim() !== '' && (
            <button
              type="button"
              onClick={() => setShowCropModal(true)}
              className="px-3 py-2 bg-blue-100 text-blue-700 text-sm rounded-md hover:bg-blue-200 transition-colors whitespace-nowrap"
              title="Crop image"
            >
              ✂️ Crop
            </button>
          )}
          
          {/* Pull Video Image Button - Only show if handler is provided */}
          {onExtractVideoThumbnail && (
            <button
              type="button"
              onClick={onExtractVideoThumbnail}
              className="px-3 py-2 bg-purple-100 text-purple-700 text-sm rounded-md hover:bg-purple-200 transition-colors whitespace-nowrap"
              title="Extract thumbnail from video"
            >
              🎬 Pull Video Image
            </button>
          )}
        </div>

        {/* Upload Section */}
        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            disabled={isUploading}
            className="hidden"
          />
          
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="px-4 py-2 bg-glamlink-teal text-white text-sm rounded-md hover:bg-glamlink-teal-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUploading ? 'Uploading...' : '📤 Upload Image'}
          </button>

          {/* Upload Progress */}
          {isUploading && (
            <div className="flex-1">
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-glamlink-teal transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <span className="text-xs text-gray-500 mt-1">{uploadProgress}%</span>
            </div>
          )}
        </div>

        {/* Image Preview */}
        {previewUrl && previewUrl.trim() !== '' && (
          <div className="mt-3 p-2 border border-gray-200 rounded-lg">
            <p className="text-xs text-gray-500 mb-2">Preview:</p>
            <div className="relative w-full h-48 bg-gray-100 rounded overflow-hidden">
              <Image
                src={previewUrl}
                alt="Preview"
                fill
                className={currentObjectFit === 'cover' ? 'object-cover' : 'object-contain'}
                style={{
                  objectPosition: currentObjectFit === 'cover' && currentPositionX !== undefined && currentPositionY !== undefined
                    ? `${currentPositionX}% ${currentPositionY}%`
                    : undefined
                }}
                onError={() => {
                  console.error('Failed to load image:', previewUrl);
                  setPreviewUrl('');
                }}
                unoptimized={isFirebaseUrl}
              />
            </div>
            {isFirebaseUrl && (
              <p className="text-xs text-amber-600 mt-2">🔒 Firebase image - Use Upload or Gallery to replace</p>
            )}
          </div>
        )}

        {/* Image Styling Section */}
        {displayUrl && displayUrl.trim() !== '' && (
          <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
            <h4 className="text-sm font-medium text-gray-700 mb-3">Image Styling</h4>
            
            {/* Object-cover checkbox */}
            <div className="mb-3">
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={currentObjectFit === 'cover'}
                  onChange={(e) => handleObjectFitChange(e.target.checked ? 'cover' : undefined)}
                  className="mr-2 rounded border-gray-300 text-glamlink-teal focus:ring-glamlink-teal"
                />
                <span className="text-sm text-gray-700">Use object-cover (crop to fill container)</span>
              </label>
              <p className="text-xs text-gray-500 mt-1 ml-6">
                {currentObjectFit === 'cover' ? 'Image will be cropped to fill the container' : 'Image will maintain its aspect ratio'}
              </p>
            </div>

            {/* Object Position Controls - Only show when object-cover is enabled */}
            {currentObjectFit === 'cover' && (
              <div className="ml-6 space-y-3">
                <p className="text-xs text-gray-600 mb-2">
                  Adjust which part of the image to show when cropped (0% = left/top, 50% = center, 100% = right/bottom)
                </p>
                
                <div className="grid grid-cols-2 gap-3">
                  {/* X Position */}
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Horizontal Position (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={currentPositionX ?? ''}
                      onChange={(e) => {
                        const val = e.target.value === '' ? undefined : Number(e.target.value);
                        handleObjectPositionXChange(val);
                      }}
                      placeholder="50"
                      className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-glamlink-teal"
                    />
                    <p className="text-xs text-gray-500 mt-1">0=left, 50=center, 100=right</p>
                  </div>

                  {/* Y Position */}
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Vertical Position (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={currentPositionY ?? ''}
                      onChange={(e) => {
                        const val = e.target.value === '' ? undefined : Number(e.target.value);
                        handleObjectPositionYChange(val);
                      }}
                      placeholder="50"
                      className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-glamlink-teal"
                    />
                    <p className="text-xs text-gray-500 mt-1">0=top, 50=center, 100=bottom</p>
                  </div>
                </div>

                {currentPositionX !== undefined && currentPositionY !== undefined && (
                  <p className="text-xs text-green-600 mt-2">
                    ✓ Object position set to: {currentPositionX}% {currentPositionY}%
                  </p>
                )}
                {(currentPositionX === undefined || currentPositionY === undefined) && (
                  <p className="text-xs text-amber-600 mt-2">
                    ⚠ Both X and Y values required to apply positioning
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Crop Modal */}
      {showCropModal && displayUrl && (
        <ImageCropModal
          isOpen={showCropModal}
          imageUrl={originalUrl || displayUrl}
          onClose={() => setShowCropModal(false)}
          onCropComplete={handleCropComplete}
          issueId={issueId}
          imageType={imageType}
          fieldName={fieldName}
        />
      )}
    </div>
  );
}