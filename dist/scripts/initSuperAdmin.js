"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initSuperAdmin = void 0;
const user_model_1 = require("../modules/user/user.model");
const department_model_1 = require("../modules/department/department.model");
const env_1 = require("../config/env");
const initSuperAdmin = async () => {
    try {
        // Check if any user exists
        const userCount = await user_model_1.User.countDocuments();
        if (userCount === 0) {
            console.log('🔧 No users found. Initializing system...');
            // Create Super Admin
            const superAdmin = await user_model_1.User.create({
                name: 'Super Administrator',
                email: env_1.config.superAdmin.email,
                password: env_1.config.superAdmin.password,
                role: user_model_1.UserRole.SUPER_ADMIN,
                isActive: true,
                isEmailVerified: true,
            });
            console.log('✅ Super Admin created successfully!');
            console.log(`📧 Email: ${superAdmin.email}`);
            console.log(`🔑 Password: ${env_1.config.superAdmin.password}`);
            console.log('⚠️  Please change the password after first login!');
            // Create default departments
            console.log('\n🏢 Creating default departments...');
            const departmentCount = await department_model_1.Department.countDocuments();
            if (departmentCount === 0) {
                const departments = await department_model_1.Department.insertMany([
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
                const generalHead = await user_model_1.User.create({
                    name: 'General Head',
                    email: 'generalhead@kpi.edu.bd',
                    password: 'GeneralHead@123',
                    role: user_model_1.UserRole.GENERAL_HEAD,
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
    }
    catch (error) {
        console.error('❌ Error initializing system:', error.message);
    }
};
exports.initSuperAdmin = initSuperAdmin;
//# sourceMappingURL=initSuperAdmin.js.map