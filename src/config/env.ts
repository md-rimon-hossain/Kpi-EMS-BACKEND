import dotenv from 'dotenv';

dotenv.config();

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),

  mongodb: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/polytechnic_ems',
  },

  jwt: {
    accessSecret: (process.env.JWT_ACCESS_SECRET ||
      'access-secret-key') as string,
    refreshSecret: (process.env.JWT_REFRESH_SECRET ||
      'refresh-secret-key') as string,
    accessExpiresIn: (process.env.JWT_ACCESS_EXPIRES_IN || '1h') as
      | string
      | number,
    refreshExpiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '7d') as
      | string
      | number,
  },

  email: {
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587', 10),
    user: process.env.EMAIL_USER || '',
    password: process.env.EMAIL_PASSWORD || '',
    from: process.env.EMAIL_FROM || 'noreply@polytechnic.edu',
  },

  superAdmin: {
    email: process.env.SUPER_ADMIN_EMAIL || 'admin@college.com',
    password: process.env.SUPER_ADMIN_PASSWORD || 'admin123',
  },

  frontend: {
    url: process.env.FRONTEND_URL || 'http://localhost:3000',
  },

  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
};
