"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const department_model_1 = require("../modules/department/department.model");
const env_1 = require("../config/env");
const specialDepartments = [
    {
        name: 'Register Branch',
        code: 'REG',
        description: 'Register Branch - Full administrative access to all inventory operations',
    },
    {
        name: 'General Branch',
        code: 'GEN',
        description: 'General Branch - Department-level inventory management access',
    },
];
async function initSpecialDepartments() {
    try {
        // Connect to MongoDB
        await mongoose_1.default.connect(env_1.config.mongodb.uri);
        console.log('Connected to MongoDB');
        for (const dept of specialDepartments) {
            // Check if department already exists
            const existingDept = await department_model_1.Department.findOne({ code: dept.code });
            if (existingDept) {
                console.log(`Department "${dept.name}" (${dept.code}) already exists`);
                continue;
            }
            // Create new department
            const newDept = await department_model_1.Department.create(dept);
            console.log(`✅ Created department: ${newDept.name} (${newDept.code})`);
        }
        console.log('\n✨ Special departments initialization completed!');
        console.log('\nNote:');
        console.log("- Register Branch (REG): Users with 'registrar_head' role will have full admin-level access");
        console.log("- General Branch (GEN): Users with 'general_head' role will have chief instructor-level access");
        console.log('\nTo assign users to these departments, update their department field in the database.');
        process.exit(0);
    }
    catch (error) {
        console.error('Error initializing special departments:', error);
        process.exit(1);
    }
}
initSpecialDepartments();
//# sourceMappingURL=initSpecialDepartments.js.map