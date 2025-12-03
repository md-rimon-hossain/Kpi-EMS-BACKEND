import mongoose from 'mongoose';
import { User } from '../modules/user/user.model';
import { config } from '../config/env';

const deleteSuperAdmin = async (): Promise<void> => {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(config.mongodb.uri);
    console.log('✅ Connected to MongoDB\n');

    console.log('🗑️  Deleting existing super admin...');
    const result = await User.deleteOne({ email: config.superAdmin.email });

    if (result.deletedCount > 0) {
      console.log('✅ Super admin deleted successfully!\n');
    } else {
      console.log('ℹ️  No super admin found to delete\n');
    }

    console.log('✅ Done! Now run: npm run init:system');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

deleteSuperAdmin();
