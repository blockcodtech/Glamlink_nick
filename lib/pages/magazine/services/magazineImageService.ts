import { storage } from '@/lib/config/firebase';
import { ref, listAll, getDownloadURL, getMetadata } from 'firebase/storage';

interface MagazineImage {
  url: string;
  path: string;
  name: string;
  size: number;
  contentType: string;
  uploadedAt: string;
  metadata: Record<string, string>;
}

class MagazineImageService {
  private readonly basePath = 'magazine';

  /**
   * List all images for a specific magazine issue
   */
  async listIssueImages(issueId: string): Promise<MagazineImage[]> {
    try {
      if (!storage) {
        console.warn('Firebase Storage not initialized');
        return [];
      }

      const issueRef = ref(storage, `${this.basePath}/${issueId}`);
      const result = await listAll(issueRef);
      
      const images: MagazineImage[] = [];
      
      for (const itemRef of result.items) {
        try {
          const [url, metadata] = await Promise.all([
            getDownloadURL(itemRef),
            getMetadata(itemRef)
          ]);
          
          images.push({
            url,
            path: itemRef.fullPath,
            name: itemRef.name,
            size: metadata.size,
            contentType: metadata.contentType || 'image/jpeg',
            uploadedAt: metadata.timeCreated,
            metadata: metadata.customMetadata || {}
          });
        } catch (error) {
          console.error(`Error fetching image metadata for ${itemRef.fullPath}:`, error);
        }
      }
      
      // Sort by upload date, newest first
      return images.sort((a, b) => 
        new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
      );
    } catch (error) {
      console.error('Error listing issue images:', error);
      return [];
    }
  }

  /**
   * List all magazine images across all issues
   */
  async listAllMagazineImages(): Promise<MagazineImage[]> {
    try {
      if (!storage) {
        console.warn('Firebase Storage not initialized');
        return [];
      }

      const magazineRef = ref(storage, this.basePath);
      const result = await listAll(magazineRef);
      
      const allImages: MagazineImage[] = [];
      
      // Get images from all subdirectories (issues)
      for (const prefix of result.prefixes) {
        const prefixResult = await listAll(prefix);
        
        // Get images from each image type directory (cover, background, content)
        for (const typePrefix of prefixResult.prefixes) {
          const typeResult = await listAll(typePrefix);
          
          for (const itemRef of typeResult.items) {
            try {
              const [url, metadata] = await Promise.all([
                getDownloadURL(itemRef),
                getMetadata(itemRef)
              ]);
              
              allImages.push({
                url,
                path: itemRef.fullPath,
                name: itemRef.name,
                size: metadata.size,
                contentType: metadata.contentType || 'image/jpeg',
                uploadedAt: metadata.timeCreated,
                metadata: metadata.customMetadata || {}
              });
            } catch (error) {
              console.error(`Error fetching image metadata for ${itemRef.fullPath}:`, error);
            }
          }
        }
      }
      
      // Sort by upload date, newest first
      return allImages.sort((a, b) => 
        new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
      );
    } catch (error) {
      console.error('Error listing all magazine images:', error);
      return [];
    }
  }

  /**
   * Get images by type (cover, background, content)
   */
  async listImagesByType(imageType: 'cover' | 'background' | 'content'): Promise<MagazineImage[]> {
    try {
      const allImages = await this.listAllMagazineImages();
      return allImages.filter(img => 
        img.metadata.imageType === imageType || 
        img.path.includes(`/${imageType}/`)
      );
    } catch (error) {
      console.error(`Error listing images by type ${imageType}:`, error);
      return [];
    }
  }

  /**
   * Sync Firebase images with local storage
   */
  async syncWithLocalStorage(): Promise<void> {
    try {
      const firebaseImages = await this.listAllMagazineImages();
      
      // Convert to local storage format
      const localFormat = firebaseImages.map(img => ({
        url: img.url,
        path: img.path,
        imageType: img.metadata.imageType || 'content',
        issueId: img.metadata.issueId || 'unknown',
        uploadedAt: img.uploadedAt,
        name: img.name
      }));
      
      // Merge with existing local images (avoiding duplicates)
      const existingImages = JSON.parse(localStorage.getItem('magazineEditorImages') || '[]');
      const mergedImages = [...localFormat];
      
      existingImages.forEach((existing: any) => {
        if (!mergedImages.some(img => img.url === existing.url)) {
          mergedImages.push(existing);
        }
      });
      
      // Keep only the most recent 50 images
      const sortedImages = mergedImages
        .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())
        .slice(0, 50);
      
      localStorage.setItem('magazineEditorImages', JSON.stringify(sortedImages));
    } catch (error) {
      console.error('Error syncing with local storage:', error);
    }
  }

  /**
   * Format file size for display
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }
}

export default new MagazineImageService();