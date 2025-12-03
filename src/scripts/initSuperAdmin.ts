import { User, UserRole } from '../modules/user/user.model';
import { Department } from '../modules/department/department.model';
import { config } from '../config/env';

export const initSuperAdmin = async (): Promise<void> => {
  try {
    // Check if any user exists
    const userCount = await User.countDocuments();
    
    if (userCount === 0) {
      console.log('🔧 No users found. Initializing system...');

      // Create Super Admin
      const superAdmin = await User.create({
        name: 'Super Administrator',
        email: config.superAdmin.email,
        password: config.superAdmin.password,
        role: UserRole.SUPER_ADMIN,
        isActive: true,
        isEmailVerified: true,
      });

      console.log('✅ Super Admin created successfully!');
      console.log(`📧 Email: ${superAdmin.email}`);
      console.log(`🔑 Password: ${config.superAdmin.password}`);
      console.log('⚠️  Please change the password after first login!');

      // Create default departments
      console.log('\n🏢 Creating default departments...');

      const departmentCount = await Department.countDocuments();
      if (departmentCount === 0) {
        const departments = await Department.insertMany([
          {
            name: 'Computer Technology',
            code: 'CST',
            description: 'Computer Science and Technology Department',
            isActive: true,
          },
          {
            name: 'Civil Technology',
            code: 'MST',
            description: 'Civil Engineering Department',
            isActive: true,
          },
          {
            name: 'Electrical Technology',
            code: 'EST',
            description: 'Electrical Engineering Department',
            isActive: true,
          },
          {
            name: 'General Office',
            code: 'GO',
            description: 'General Administration Office',
            isActive: true,
          },
        ]);

        console.log(`✅ Created ${departments.length} departments:`);
        departments.forEach((dept) => {
          console.log(`   - ${dept.name} (${dept.code})`);
        });

        // Create General Head user
        console.log('\n👤 Creating General Head...');
        const generalOfficeDept = departments.find((d) => d.code === 'GO');

        const generalHead = await User.create({
          name: 'General Head',
          email: 'generalhead@kpi.edu.bd',
          password: 'GeneralHead@123',
          role: UserRole.GENERAL_HEAD,
          department: generalOfficeDept?._id,
          isActive: true,
          isEmailVerified: true,
          jobTitle: 'General Head',
          position: 'Head of General Administration',
        });

        console.log('✅ General Head created successfully!');
        console.log(`📧 Email: ${generalHead.email}`);
        console.log(`🔑 Password: GeneralHead@123`);
        console.log(`🏢 Department: General Office`);
        console.log('⚠️  Please change the password after first login!');
      }
    }
  } catch (error: any) {
    console.error('❌ Error initializing system:', error.message);
  }
};
