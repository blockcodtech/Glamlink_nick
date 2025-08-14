'use client';

import { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import { Point, Area } from 'react-easy-crop';
import { getCroppedImg, base64ToFile } from '../../utils/imageCropUtils';
import storageService from '@/lib/services/firebase/storageService';

interface ImageCropModalProps {
  isOpen: boolean;
  imageUrl: string;
  onClose: () => void;
  onCropComplete: (croppedUrl: string, originalUrl: string, cropData: any) => void;
  issueId: string;
  imageType?: 'cover' | 'background' | 'content';
  fieldName?: string;
}

export default function ImageCropModal({
  isOpen,
  imageUrl,
  onClose,
  onCropComplete,
  issueId,
  imageType = 'content',
  fieldName = 'cropped'
}: ImageCropModalProps) {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [aspectRatio, setAspectRatio] = useState(16 / 9);
  const [cropWidth, setCropWidth] = useState<number>(1920);
  const [cropHeight, setCropHeight] = useState<number>(1080);

  const onCropAreaChange = useCallback((croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
    // Update width/height display when crop area changes
    if (croppedAreaPixels) {
      setCropWidth(Math.round(croppedAreaPixels.width));
      setCropHeight(Math.round(croppedAreaPixels.height));
    }
  }, []);

  const handleDimensionChange = (width: number, height: number) => {
    setCropWidth(width);
    setCropHeight(height);
    // Calculate and set aspect ratio from dimensions
    if (width > 0 && height > 0) {
      setAspectRatio(width / height);
    }
  };

  const handleCrop = async () => {
    if (!croppedAreaPixels) return;

    setIsProcessing(true);
    try {
      // Get the cropped image as base64
      const croppedImage = await getCroppedImg(
        imageUrl,
        croppedAreaPixels,
        rotation
      );

      // Convert to file
      const timestamp = Date.now();
      const fileName = `cropped_${fieldName}_${timestamp}.jpg`;
      const file = base64ToFile(croppedImage, fileName);

      // Compress if needed (following existing upload pattern)
      const compressedFile = file.size > 1024 * 1024 
        ? await storageService.compressImage(file, 1200, 1200, 0.8)
        : file;

      // Upload to Firebase (following existing pattern from ImageUploadField)
      const path = `magazine/${issueId}/${imageType}/${fileName}`;
      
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
            fieldName,
            originalUrl: imageUrl,
            cropData: JSON.stringify({
              crop,
              zoom,
              rotation,
              aspectRatio,
              croppedAreaPixels,
              cropWidth,
              cropHeight
            }),
            uploadedAt: new Date().toISOString()
          }
        }
      );

      // Store in localStorage for gallery
      const storedImages = JSON.parse(localStorage.getItem('magazineEditorImages') || '[]');
      storedImages.unshift({
        url: downloadUrl,
        path,
        imageType,
        issueId,
        uploadedAt: new Date().toISOString(),
        name: fileName,
        originalUrl: imageUrl,
        isCropped: true
      });
      localStorage.setItem('magazineEditorImages', JSON.stringify(storedImages.slice(0, 50)));

      // Return the cropped URL and crop data
      onCropComplete(downloadUrl, imageUrl, {
        crop,
        zoom,
        rotation,
        aspectRatio,
        croppedAreaPixels
      });
    } catch (error) {
      console.error('Error cropping image:', error);
      alert('Failed to crop image. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-75"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-4xl mx-4 h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Crop Image</h2>
          <p className="text-sm text-gray-500 mt-1">Adjust the crop area and zoom level</p>
        </div>

        {/* Cropper Container */}
        <div className="relative flex-1 bg-gray-900">
          <Cropper
            image={imageUrl}
            crop={crop}
            zoom={zoom}
            rotation={rotation}
            aspect={aspectRatio}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onRotationChange={setRotation}
            onCropComplete={onCropAreaChange}
          />
        </div>

        {/* Controls */}
        <div className="px-6 py-4 border-t border-gray-200 space-y-4">
          {/* Dimension Controls */}
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-gray-700">Dimensions:</span>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={cropWidth}
                onChange={(e) => handleDimensionChange(Number(e.target.value), cropHeight)}
                className="w-20 px-2 py-1 text-sm border border-gray-300 rounded"
                placeholder="Width"
                min="1"
              />
              <span className="text-sm text-gray-500">×</span>
              <input
                type="number"
                value={cropHeight}
                onChange={(e) => handleDimensionChange(cropWidth, Number(e.target.value))}
                className="w-20 px-2 py-1 text-sm border border-gray-300 rounded"
                placeholder="Height"
                min="1"
              />
              <span className="text-sm text-gray-500">px</span>
            </div>
          </div>

          {/* Aspect Ratio Presets */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Presets:</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setAspectRatio(16 / 9);
                  setCropWidth(1920);
                  setCropHeight(1080);
                }}
                className={`px-3 py-1 text-sm rounded ${
                  Math.abs(aspectRatio - 16 / 9) < 0.01
                    ? 'bg-glamlink-teal text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                16:9
              </button>
              <button
                type="button"
                onClick={() => {
                  setAspectRatio(4 / 3);
                  setCropWidth(1600);
                  setCropHeight(1200);
                }}
                className={`px-3 py-1 text-sm rounded ${
                  Math.abs(aspectRatio - 4 / 3) < 0.01
                    ? 'bg-glamlink-teal text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                4:3
              </button>
              <button
                type="button"
                onClick={() => {
                  setAspectRatio(1);
                  setCropWidth(1200);
                  setCropHeight(1200);
                }}
                className={`px-3 py-1 text-sm rounded ${
                  Math.abs(aspectRatio - 1) < 0.01
                    ? 'bg-glamlink-teal text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Square
              </button>
              <button
                type="button"
                onClick={() => {
                  setAspectRatio(3 / 4);
                  setCropWidth(900);
                  setCropHeight(1200);
                }}
                className={`px-3 py-1 text-sm rounded ${
                  Math.abs(aspectRatio - 3 / 4) < 0.01
                    ? 'bg-glamlink-teal text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                3:4
              </button>
              <button
                type="button"
                onClick={() => setAspectRatio(0)}
                className={`px-3 py-1 text-sm rounded ${
                  aspectRatio === 0 
                    ? 'bg-glamlink-teal text-white' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Free
              </button>
            </div>
          </div>

          {/* Zoom Slider */}
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-gray-700 w-16">Zoom:</span>
            <input
              type="range"
              min={1}
              max={3}
              step={0.01}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="flex-1"
            />
            <span className="text-sm text-gray-600 w-12">{zoom.toFixed(2)}x</span>
          </div>

          {/* Rotation Slider */}
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-gray-700 w-16">Rotate:</span>
            <input
              type="range"
              min={-180}
              max={180}
              step={1}
              value={rotation}
              onChange={(e) => setRotation(Number(e.target.value))}
              className="flex-1"
            />
            <span className="text-sm text-gray-600 w-12">{rotation}°</span>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleCrop}
            disabled={isProcessing}
            className="px-4 py-2 text-sm font-medium text-white bg-glamlink-teal rounded-md hover:bg-glamlink-teal-dark disabled:opacity-50"
          >
            {isProcessing ? 'Processing...' : 'Apply Crop'}
          </button>
        </div>
      </div>
    </div>
  );
}