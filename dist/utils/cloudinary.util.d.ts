export declare class CloudinaryUtil {
    /**
     * Upload image buffer to Cloudinary
     * @param buffer Image buffer from multer
     * @param folder Folder name in Cloudinary (default: 'inventory')
     * @returns Cloudinary upload result with secure_url and public_id
     */
    static uploadImage(buffer: Buffer, folder?: string): Promise<{
        url: string;
        publicId: string;
    }>;
    /**
     * Delete image from Cloudinary
     * @param publicId Public ID of the image to delete
     * @returns Deletion result
     */
    static deleteImage(publicId: string): Promise<any>;
    /**
     * Extract public ID from Cloudinary URL
     * @param url Cloudinary image URL
     * @returns Public ID or null
     */
    static extractPublicId(url: string): string | null;
}
//# sourceMappingURL=cloudinary.util.d.ts.map