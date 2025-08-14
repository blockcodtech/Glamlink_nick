import {
  ref,
  uploadBytes,
  getDownloadURL,
  getBlob,
  deleteObject,
  listAll,
  UploadMetadata
} from 'firebase/storage';
import { storage } from '@/lib/config/firebase';

// Type guard for storage
const storageTyped = storage as any;

class StorageService {
  private checkStorage() {
    if (!storage) {
      throw new Error('Firebase Storage is not initialized. Check your environment variables.');
    }
  }

  async uploadImage(
    file: File | Blob,
    path: string,
    metadata?: UploadMetadata
  ): Promise<string> {
    try {
      this.checkStorage();
      const storageRef = ref(storageTyped, path);
      const snapshot = await uploadBytes(storageRef, file, metadata);
      const downloadURL = await getDownloadURL(snapshot.ref);
      return downloadURL;
    } catch (error: any) {
      throw new Error(`Failed to upload image: ${error.message}`);
    }
  }

  async uploadUserProfileImage(userId: string, file: File | Blob): Promise<string> {
    const path = `users/${userId}/profile.jpg`;
    return await this.uploadImage(file, path, {
      contentType: 'image/jpeg',
      customMetadata: {
        uploadedBy: userId,
        type: 'profile'
      }
    });
  }

  async uploadBrandProfileImage(
    brandId: string,
    file: File | Blob
  ): Promise<string> {
    const path = `brands/${brandId}/profile.jpg`;
    return await this.uploadImage(file, path, {
      contentType: file.type || 'image/jpeg',
      customMetadata: {
        brandId,
        imageType: 'profile',
        uploadedAt: new Date().toISOString()
      }
    });
  }

  async uploadBrandCoverImage(
    brandId: string,
    file: File | Blob
  ): Promise<string> {
    const path = `brands/${brandId}/cover.jpg`;
    return await this.uploadImage(file, path, {
      contentType: file.type || 'image/jpeg',
      customMetadata: {
        brandId,
        imageType: 'cover',
        uploadedAt: new Date().toISOString()
      }
    });
  }

  async uploadBrandProductImage(
    brandId: string,
    productId: string,
    file: File | Blob,
    imageType: 'main' | 'additional' = 'main'
  ): Promise<string> {
    const timestamp = Date.now();
    const path = `brands/${brandId}/products/${productId}/${imageType}_${timestamp}.jpg`;
    return await this.uploadImage(file, path, {
      contentType: file.type || 'image/jpeg',
      customMetadata: {
        brandId,
        productId,
        imageType,
        uploadedAt: new Date().toISOString()
      }
    });
  }

  async uploadBrandProviderImage(
    brandId: string,
    providerId: string,
    file: File | Blob,
    imageType: 'profile' | 'portfolio' = 'profile'
  ): Promise<string> {
    const timestamp = Date.now();
    const path = `brands/${brandId}/providers/${providerId}/${imageType}_${timestamp}.jpg`;
    return await this.uploadImage(file, path, {
      contentType: file.type || 'image/jpeg',
      customMetadata: {
        brandId,
        providerId,
        imageType,
        uploadedAt: new Date().toISOString()
      }
    });
  }

  async uploadBrandBeforeAfterImage(
    brandId: string,
    transformationId: string,
    file: File | Blob,
    imageType: 'before' | 'after'
  ): Promise<string> {
    const path = `brands/${brandId}/transformations/${transformationId}/${imageType}.jpg`;
    return await this.uploadImage(file, path, {
      contentType: file.type || 'image/jpeg',
      customMetadata: {
        brandId,
        transformationId,
        imageType,
        uploadedAt: new Date().toISOString()
      }
    });
  }

  async uploadBrandTrainingImage(
    brandId: string,
    trainingId: string,
    file: File | Blob
  ): Promise<string> {
    const timestamp = Date.now();
    const path = `brands/${brandId}/training/${trainingId}/cert_${timestamp}.jpg`;
    return await this.uploadImage(file, path, {
      contentType: file.type || 'image/jpeg',
      customMetadata: {
        brandId,
        trainingId,
        uploadedAt: new Date().toISOString()
      }
    });
  }

  async uploadBrandReviewImage(
    brandId: string,
    reviewId: string,
    file: File | Blob,
    index: number
  ): Promise<string> {
    const path = `brands/${brandId}/reviews/${reviewId}/image_${index}.jpg`;
    return await this.uploadImage(file, path, {
      contentType: file.type || 'image/jpeg',
      customMetadata: {
        brandId,
        reviewId,
        imageIndex: index.toString(),
        uploadedAt: new Date().toISOString()
      }
    });
  }

  async uploadAnalysisImage(
    userId: string,
    analysisId: string,
    file: File | Blob
  ): Promise<string> {
    const path = `users/${userId}/analyses/${analysisId}.jpg`;
    return await this.uploadImage(file, path, {
      contentType: 'image/jpeg',
      customMetadata: {
        uploadedBy: userId,
        type: 'analysis'
      }
    });
  }

  async uploadPortfolioImage(
    professionalId: string,
    file: File | Blob,
    imageId: string
  ): Promise<string> {
    const path = `professionals/${professionalId}/portfolio/${imageId}.jpg`;
    return await this.uploadImage(file, path, {
      contentType: 'image/jpeg',
      customMetadata: {
        uploadedBy: professionalId,
        type: 'portfolio'
      }
    });
  }

  async uploadReviewImage(
    reviewId: string,
    imageIndex: number,
    file: File | Blob
  ): Promise<string> {
    const path = `reviews/${reviewId}/image_${imageIndex}.jpg`;
    return await this.uploadImage(file, path, {
      contentType: 'image/jpeg',
      customMetadata: {
        type: 'review'
      }
    });
  }

  async uploadMagazineImage(
    issueId: string,
    sectionId: string,
    file: File | Blob,
    imageType: string = 'content'
  ): Promise<string> {
    const timestamp = Date.now();
    const fileName = file instanceof File ? file.name : 'image.jpg';
    const path = `magazine/${issueId}/${sectionId}/${imageType}_${timestamp}_${fileName}`;
    return await this.uploadImage(file, path, {
      contentType: file.type || 'image/jpeg',
      customMetadata: {
        issueId,
        sectionId,
        imageType,
        uploadedAt: new Date().toISOString()
      }
    });
  }

  async uploadMagazineVideo(
    issueId: string,
    sectionId: string,
    file: File | Blob,
    videoType: string = 'content'
  ): Promise<string> {
    const timestamp = Date.now();
    const fileName = file instanceof File ? file.name : 'video.mp4';
    const path = `magazine/${issueId}/${sectionId}/video_${timestamp}_${fileName}`;
    return await this.uploadImage(file, path, {
      contentType: file.type || 'video/mp4',
      customMetadata: {
        issueId,
        sectionId,
        videoType,
        uploadedAt: new Date().toISOString()
      }
    });
  }

  async deleteImage(path: string): Promise<void> {
    try {
      const storageRef = ref(storageTyped, path);
      await deleteObject(storageRef);
    } catch (error: any) {
      throw new Error(`Failed to delete image: ${error.message}`);
    }
  }

  async deleteFile(path: string): Promise<void> {
    try {
      const storageRef = ref(storageTyped, path);
      await deleteObject(storageRef);
    } catch (error: any) {
      throw new Error(`Failed to delete file: ${error.message}`);
    }
  }

  async deleteUserImages(userId: string): Promise<void> {
    try {
      const userRef = ref(storageTyped, `users/${userId}`);
      const listResult = await listAll(userRef);
      
      const deletePromises = listResult.items.map(item => deleteObject(item));
      await Promise.all(deletePromises);
    } catch (error: any) {
      throw new Error(`Failed to delete user images: ${error.message}`);
    }
  }

  async deleteProfessionalPortfolio(professionalId: string): Promise<void> {
    try {
      const portfolioRef = ref(storageTyped, `professionals/${professionalId}/portfolio`);
      const listResult = await listAll(portfolioRef);
      
      const deletePromises = listResult.items.map(item => deleteObject(item));
      await Promise.all(deletePromises);
    } catch (error: any) {
      throw new Error(`Failed to delete portfolio: ${error.message}`);
    }
  }

  getImageUrl(path: string): Promise<string> {
    const storageRef = ref(storageTyped, path);
    return getDownloadURL(storageRef);
  }

  /**
   * Download a video file as a Blob using Firebase SDK with authentication
   * This avoids CORS issues when extracting video frames
   * @param videoUrl - The Firebase Storage URL of the video
   * @returns Promise<Blob> - The video file as a Blob
   */
  async getVideoBlob(videoUrl: string): Promise<Blob> {
    try {
      this.checkStorage();
      
      // Extract the path from the Firebase Storage URL
      // URL format: https://firebasestorage.googleapis.com/v0/b/[bucket]/o/[encoded-path]?alt=media&token=[token]
      const pathMatch = videoUrl.match(/\/o\/(.*?)\?/);
      if (!pathMatch) {
        throw new Error('Invalid Firebase Storage URL format');
      }
      
      // Decode the path (Firebase encodes special characters)
      const path = decodeURIComponent(pathMatch[1]);
      
      // Create a reference to the file
      const storageRef = ref(storageTyped, path);
      
      // Download the file as a Blob using Firebase SDK (with authentication)
      const blob = await getBlob(storageRef);
      
      return blob;
    } catch (error: any) {
      console.error('Error downloading video as blob:', error);
      throw new Error(`Failed to download video: ${error.message}`);
    }
  }

  async compressImage(
    file: File | Blob,
    maxWidth: number = 1200,
    maxHeight: number = 1200,
    quality: number = 0.8
  ): Promise<Blob> {
    return new Promise((resolve, reject) => {
      // Detect the original file type
      const isPNG = (file as File).type === 'image/png' || 
                    (file as File).name?.endsWith('.png');
      const outputFormat = isPNG ? 'image/png' : 'image/jpeg';
      
      const reader = new FileReader();
      reader.readAsDataURL(file as Blob);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxWidth) {
              height *= maxWidth / width;
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width *= maxHeight / height;
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          
          // For PNG files, ensure transparent background
          if (isPNG && ctx) {
            ctx.clearRect(0, 0, width, height);
          }
          
          ctx?.drawImage(img, 0, 0, width, height);

          canvas.toBlob(
            (blob) => {
              if (blob) {
                resolve(blob);
              } else {
                reject(new Error('Failed to compress image'));
              }
            },
            outputFormat,
            isPNG ? undefined : quality // PNG doesn't use quality parameter
          );
        };
      };
    });
  }
}

export default new StorageService();