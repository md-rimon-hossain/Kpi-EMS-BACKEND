import mongoose from 'mongoose';
import { Department } from '../modules/department/department.model';
import { config } from '../config/env';

const specialDepartments = [
  {
    name: 'Register Branch',
    code: 'REG',
    description:
      'Register Branch - Full administrative access to all inventory operations',
  },
  {
    name: 'General Branch',
    code: 'GEN',
    description:
      'General Branch - Department-level inventory management access',
  },
];

async function initSpecialDepartments() {
  try {
    // Connect to MongoDB
    await mongoose.connect(config.mongodb.uri);
    console.log('Connected to MongoDB');

    for (const dept of specialDepartments) {
      // Check if department already exists
      const existingDept = await Department.findOne({ code: dept.code });

      if (existingDept) {
        console.log(`Department "${dept.name}" (${dept.code}) already exists`);
        continue;
      }

      // Create new department
      const newDept = await Department.create(dept);
      console.log(`✅ Created department: ${newDept.name} (${newDept.code})`);
    }

    console.log('\n✨ Special departments initialization completed!');
    console.log('\nNote:');
    console.log(
      "- Register Branch (REG): Users with 'registrar_head' role will have full admin-level access"
    );
    console.log(
      "- General Branch (GEN): Users with 'general_head' role will have chief instructor-level access"
    );
    console.log(
      '\nTo assign users to these departments, update their department field in the database.'
    );

    process.exit(0);
  } catch (error) {
    console.error('Error initializing special departments:', error);
    process.exit(1);
  }
}

initSpecialDepartments();
