'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';

interface StoredImage {
  url: string;
  path: string;
  imageType: string;
  issueId: string;
  uploadedAt: string;
  name: string;
}

interface ImageGalleryProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
  currentImageType?: 'cover' | 'background' | 'content';
}

export default function ImageGallery({
  isOpen,
  onClose,
  onSelect,
  currentImageType
}: ImageGalleryProps) {
  const [images, setImages] = useState<StoredImage[]>([]);
  const [filteredImages, setFilteredImages] = useState<StoredImage[]>([]);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (isOpen) {
      // Load images from localStorage
      const storedImages = JSON.parse(localStorage.getItem('magazineEditorImages') || '[]');
      setImages(storedImages);
      setFilteredImages(storedImages);
      
      // Set initial filter based on current image type
      if (currentImageType) {
        setSelectedType(currentImageType);
      }
    }
  }, [isOpen, currentImageType]);

  useEffect(() => {
    // Apply filters
    let filtered = images;

    // Filter by type
    if (selectedType !== 'all') {
      filtered = filtered.filter(img => img.imageType === selectedType);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(img => 
        img.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        img.issueId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredImages(filtered);
  }, [selectedType, searchTerm, images]);

  const handleSelect = (url: string) => {
    onSelect(url);
    onClose();
  };

  const handleDelete = (index: number) => {
    if (confirm('Remove this image from the gallery? (The image will still exist in Firebase)')) {
      const updatedImages = images.filter((_, i) => i !== index);
      setImages(updatedImages);
      localStorage.setItem('magazineEditorImages', JSON.stringify(updatedImages));
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b px-6 py-4 z-10">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">
                Select Image from Gallery
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Filters */}
            <div className="mt-4 flex flex-wrap gap-3">
              {/* Type Filter */}
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700">Type:</label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
                >
                  <option value="all">All Images</option>
                  <option value="cover">Cover Images</option>
                  <option value="background">Background Images</option>
                  <option value="content">Content Images</option>
                </select>
              </div>

              {/* Search */}
              <div className="flex-1 min-w-[200px]">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by name or issue ID..."
                  className="w-full px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-glamlink-teal"
                />
              </div>

              {/* Results Count */}
              <div className="flex items-center text-sm text-gray-500">
                {filteredImages.length} image{filteredImages.length !== 1 ? 's' : ''} found
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 180px)' }}>
            {filteredImages.length === 0 ? (
              <div className="text-center py-12">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">No images found</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {searchTerm || selectedType !== 'all' 
                    ? 'Try adjusting your filters or search term'
                    : 'Upload some images to see them here'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredImages.map((image, index) => (
                  <div
                    key={`${image.path}-${index}`}
                    className="group relative bg-gray-50 rounded-lg overflow-hidden border border-gray-200 hover:border-glamlink-teal transition-colors"
                  >
                    {/* Image */}
                    <div 
                      className="relative h-40 cursor-pointer"
                      onClick={() => handleSelect(image.url)}
                    >
                      <Image
                        src={image.url}
                        alt={image.name}
                        fill
                        className="object-cover group-hover:opacity-90 transition-opacity"
                      />
                      
                      {/* Overlay on hover */}
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all flex items-center justify-center">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="bg-white rounded-full p-3 shadow-lg">
                            <svg className="w-6 h-6 text-glamlink-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Info */}
                    <div className="p-3">
                      <p className="text-xs font-medium text-gray-900 truncate" title={image.name}>
                        {image.name}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {image.imageType} • {formatDate(image.uploadedAt)}
                      </p>
                      <p className="text-xs text-gray-400 truncate mt-1" title={image.issueId}>
                        Issue: {image.issueId}
                      </p>
                    </div>

                    {/* Delete button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(index);
                      }}
                      className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                      title="Remove from gallery"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-gray-50 border-t px-6 py-3">
            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-500">
                Images are stored locally in your browser. Clearing browser data will remove this gallery.
              </p>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-gray-200 text-gray-700 text-sm rounded-md hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}