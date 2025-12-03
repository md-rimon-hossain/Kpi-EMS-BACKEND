import { cloudinary } from '../config/cloudinary';
import streamifier from 'streamifier';

export class CloudinaryUtil {
  /**
   * Upload image buffer to Cloudinary
   * @param buffer Image buffer from multer
   * @param folder Folder name in Cloudinary (default: 'inventory')
   * @returns Cloudinary upload result with secure_url and public_id
   */
  static async uploadImage(
    buffer: Buffer,
    folder: string = 'inventory'
  ): Promise<{ url: string; publicId: string }> {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
          transformation: [
            { width: 800, height: 800, crop: 'limit' },
            { quality: 'auto:good' },
            { fetch_format: 'auto' },
          ],
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else if (result) {
            resolve({
              url: result.secure_url,
              publicId: result.public_id,
            });
          } else {
            reject(new Error('Upload failed'));
          }
        }
      );

      streamifier.createReadStream(buffer).pipe(uploadStream);
    });
  }

  /**
   * Delete image from Cloudinary
   * @param publicId Public ID of the image to delete
   * @returns Deletion result
   */
  static async deleteImage(publicId: string): Promise<any> {
    try {
      return await cloudinary.uploader.destroy(publicId);
    } catch (error) {
      console.error('Error deleting image from Cloudinary:', error);
      throw error;
    }
  }

  /**
   * Extract public ID from Cloudinary URL
   * @param url Cloudinary image URL
   * @returns Public ID or null
   */
  static extractPublicId(url: string): string | null {
    try {
      const parts = url.split('/');
      const uploadIndex = parts.indexOf('upload');
      if (uploadIndex === -1) return null;

      const pathAfterUpload = parts.slice(uploadIndex + 2).join('/');
      const publicIdWithExt = pathAfterUpload.split('.')[0];
      return publicIdWithExt;
    } catch (error) {
      console.error('Error extracting public ID:', error);
      return null;
    }
  }
}
