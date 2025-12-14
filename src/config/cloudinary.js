// Cloudinary configuration
// Get these from your Cloudinary dashboard: https://cloudinary.com/console

const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

// Debug: Log environment variables (remove in production)
if (import.meta.env.DEV) {
  console.log('Cloudinary Config:', {
    cloudName: cloudName || 'NOT SET',
    uploadPreset: uploadPreset || 'NOT SET',
  });
}

if (!cloudName || cloudName === 'your_cloud_name_here') {
  console.error('⚠️ VITE_CLOUDINARY_CLOUD_NAME is not set in .env file!');
}

if (!uploadPreset || uploadPreset === 'your_upload_preset') {
  console.error('⚠️ VITE_CLOUDINARY_UPLOAD_PRESET is not set in .env file!');
}

export const cloudinaryConfig = {
  cloudName: cloudName || 'your_cloud_name',
  uploadPreset: uploadPreset || 'your_upload_preset',
};

// Cloudinary upload URL
export const CLOUDINARY_UPLOAD_URL = `https://api.cloudinary.com/v1_1/${cloudinaryConfig.cloudName}/image/upload`;

