"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const user_model_1 = require("../modules/user/user.model");
const department_model_1 = require("../modules/department/department.model");
const lab_model_1 = require("../modules/lab/lab.model");
const env_1 = require("../config/env");
const departments = [
    {
        name: 'Computer Science & Technology',
        code: 'CST',
        description: 'Computer Science and Technology Department',
    },
    {
        name: 'Electronics & Technology',
        code: 'EST',
        description: 'Electronics and Technology Department',
    },
    {
        name: 'Mechanical Science & Technology',
        code: 'MST',
        description: 'Mechanical Science and Technology Department',
    },
    {
        name: 'General Branch',
        code: 'GEN',
        description: 'General Branch - Chief Instructor level access',
    },
    {
        name: 'Register Branch',
        code: 'REG',
        description: 'Register Branch - Full administrative access',
    },
];
const labs = [
    // CST Labs
    {
        name: 'Programming Lab',
        labCode: 'CST-LAB-001',
        departmentCode: 'CST',
        location: 'Building A, Floor 2, Room 201',
        capacity: 40,
        description: 'Programming and software development laboratory',
    },
    {
        name: 'Networking Lab',
        labCode: 'CST-LAB-002',
        departmentCode: 'CST',
        location: 'Building A, Floor 2, Room 202',
        capacity: 30,
        description: 'Computer networking and infrastructure laboratory',
    },
    {
        name: 'Database Lab',
        labCode: 'CST-LAB-003',
        departmentCode: 'CST',
        location: 'Building A, Floor 3, Room 301',
        capacity: 35,
        description: 'Database management systems laboratory',
    },
    // EST Labs
    {
        name: 'Electronics Circuit Lab',
        labCode: 'EST-LAB-001',
        departmentCode: 'EST',
        location: 'Building B, Floor 1, Room 101',
        capacity: 30,
        description: 'Electronics circuit design and testing laboratory',
    },
    {
        name: 'Microprocessor Lab',
        labCode: 'EST-LAB-002',
        departmentCode: 'EST',
        location: 'Building B, Floor 1, Room 102',
        capacity: 25,
        description: 'Microprocessor and embedded systems laboratory',
    },
    {
        name: 'Communication Lab',
        labCode: 'EST-LAB-003',
        departmentCode: 'EST',
        location: 'Building B, Floor 2, Room 201',
        capacity: 30,
        description: 'Communication systems and signal processing laboratory',
    },
    // MST Labs
    {
        name: 'Mechanical Workshop',
        labCode: 'MST-LAB-001',
        departmentCode: 'MST',
        location: 'Building C, Ground Floor',
        capacity: 35,
        description: 'Mechanical engineering workshop with machinery',
    },
    {
        name: 'CAD Lab',
        labCode: 'MST-LAB-002',
        departmentCode: 'MST',
        location: 'Building C, Floor 1, Room 101',
        capacity: 30,
        description: 'Computer-Aided Design laboratory',
    },
    {
        name: 'Thermodynamics Lab',
        labCode: 'MST-LAB-003',
        departmentCode: 'MST',
        location: 'Building C, Floor 1, Room 102',
        capacity: 25,
        description: 'Thermodynamics and heat transfer laboratory',
    },
];
async function initSystem() {
    try {
        // Connect to MongoDB
        await mongoose_1.default.connect(env_1.config.mongodb.uri);
        console.log('✅ Connected to MongoDB\n');
        // ==================== SUPER ADMIN ====================
        console.log('📝 Initializing Super Admin...');
        const existingSuperAdmin = await user_model_1.User.findOne({
            email: env_1.config.superAdmin.email,
        });
        if (existingSuperAdmin) {
            console.log('ℹ️  Super Admin already exists\n');
        }
        else {
            // Don't hash password here - the User model's pre-save hook will hash it
            const superAdmin = await user_model_1.User.create({
                name: 'Super Administrator',
                email: env_1.config.superAdmin.email,
                password: env_1.config.superAdmin.password, // Pass plain password - will be hashed by model
                role: 'super_admin',
                phone: '+880-1234-567890',
                vacationBalance: 21,
                rewardVacationBalance: 0,
                joiningDate: new Date(),
                isActive: true,
                isEmailVerified: true,
            });
            console.log('✅ Super Admin created successfully!');
            console.log(`   Email: ${superAdmin.email}`);
            console.log(`   Password: ${env_1.config.superAdmin.password}`);
            console.log('   ⚠️  Please change the password after first login!\n');
        }
        // ==================== DEPARTMENTS ====================
        console.log('📝 Initializing Departments...');
        const createdDepartments = new Map();
        for (const dept of departments) {
            const existingDept = await department_model_1.Department.findOne({ code: dept.code });
            if (existingDept) {
                console.log(`ℹ️  Department "${dept.name}" (${dept.code}) already exists`);
                createdDepartments.set(dept.code, existingDept._id);
            }
            else {
                const newDept = await department_model_1.Department.create(dept);
                createdDepartments.set(dept.code, newDept._id);
                console.log(`✅ Created department: ${newDept.name} (${newDept.code})`);
            }
        }
        console.log('');
        // ==================== LABS ====================
        console.log('📝 Initializing Labs...');
        let labsCreated = 0;
        let labsSkipped = 0;
        for (const lab of labs) {
            const existingLab = await lab_model_1.Lab.findOne({ labCode: lab.labCode });
            if (existingLab) {
                console.log(`ℹ️  Lab "${lab.name}" (${lab.labCode}) already exists`);
                labsSkipped++;
            }
            else {
                const departmentId = createdDepartments.get(lab.departmentCode);
                if (!departmentId) {
                    console.log(`⚠️  Skipping lab "${lab.name}" - Department ${lab.departmentCode} not found`);
                    continue;
                }
                const { departmentCode, ...labData } = lab;
                await lab_model_1.Lab.create({
                    ...labData,
                    department: departmentId,
                });
                console.log(`✅ Created lab: ${lab.name} (${lab.labCode})`);
                labsCreated++;
            }
        }
        console.log('');
        console.log('═══════════════════════════════════════════════════════');
        console.log('🎉 System Initialization Complete!');
        console.log('═══════════════════════════════════════════════════════');
        console.log(`✅ Super Admin: Ready`);
        console.log(`✅ Departments: ${createdDepartments.size} total`);
        console.log(`✅ Labs: ${labsCreated} created, ${labsSkipped} skipped`);
        console.log('═══════════════════════════════════════════════════════');
        console.log('\n🚀 Your KPI-EMS system is ready to use!\n');
        console.log('📌 Login Credentials:');
        console.log(`   Email: ${env_1.config.superAdmin.email}`);
        console.log(`   Password: ${env_1.config.superAdmin.password}`);
        console.log('   ⚠️  Change password immediately after login!\n');
        process.exit(0);
    }
    catch (error) {
        console.error('❌ Error initializing system:', error);
        process.exit(1);
    }
}
initSystem();
//# sourceMappingURL=initSystem.js.map