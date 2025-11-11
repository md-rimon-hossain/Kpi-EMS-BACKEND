import { User, UserRole } from '../modules/user/user.model';
import { config } from '../config/env';

export const initSuperAdmin = async (): Promise<void> => {
  try {
    // Check if any user exists
    const userCount = await User.countDocuments();

    if (userCount === 0) {
      console.log('🔧 No users found. Initializing Super Admin...');

      const superAdmin = await User.create({
        name: 'Super Administrator',
        email: config.superAdmin.email,
        password: config.superAdmin.password,
        role: UserRole.SUPER_ADMIN,
        isActive: true,
        isEmailVerified: true, // Super admin is pre-verified
      });

      console.log('✅ Super Admin created successfully!');
      console.log(`📧 Email: ${superAdmin.email}`);
      console.log(`🔑 Password: ${config.superAdmin.password}`);
      console.log('⚠️  Please change the password after first login!');
    }
  } catch (error: any) {
    console.error('❌ Error initializing Super Admin:', error.message);
  }
};
