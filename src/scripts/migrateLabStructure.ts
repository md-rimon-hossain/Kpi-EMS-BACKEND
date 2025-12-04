/**
 * Migration Script: Lab-based Inventory Structure
 *
 * This script migrates the database schema to support:
 * 1. Lab field in inventory items (each item belongs to a specific lab)
 * 2. SourceLab and DestinationLab in loans (cross-lab loans)
 *
 * IMPORTANT: Backup your database before running this migration!
 *
 * Run with: npm run migrate:labs
 */

import { connectDB } from '../config/db';
import { InventoryItem } from '../modules/inventory/inventory.model';
import { Loan } from '../modules/loan/loan.model';
import { Lab } from '../modules/lab/lab.model';
import { Department } from '../modules/department/department.model';
import mongoose from 'mongoose';

async function migrateInventoryItems(): Promise<{
  updated: number;
  failed: number;
  errors: string[];
}> {
  console.log('\n🔄 Migrating Inventory Items...');

  const stats = { updated: 0, failed: 0, errors: [] as string[] };

  try {
    // Find all inventory items without a lab field
    const items = await InventoryItem.find({
      $or: [{ lab: { $exists: false } }, { lab: null }],
    });

    console.log(`Found ${items.length} inventory items without lab assignment`);

    for (const item of items) {
      try {
        // Get the department
        if (!item.department) {
          stats.failed++;
          stats.errors.push(`Item ${item._id}: No department assigned`);
          continue;
        }

        // Find the first lab in this department
        const lab = await Lab.findOne({
          department: item.department,
          isActive: true,
        });

        if (!lab) {
          // If no lab exists, create a default one
          const department = await Department.findById(item.department);
          if (!department) {
            stats.failed++;
            stats.errors.push(`Item ${item._id}: Department not found`);
            continue;
          }

          // Create default lab for this department
          const newLab = await Lab.create({
            name: `${department.name} - Main Lab`,
            labCode: `${department.code}-MAIN`,
            department: department._id,
            description: 'Auto-generated default lab during migration',
          });

          item.lab = newLab._id as any;
          console.log(
            `  ✅ Created default lab for department: ${department.name}`
          );
        } else {
          item.lab = lab._id as any;
        }

        await item.save();
        stats.updated++;
        console.log(`  ✅ Updated item: ${item.name} (${item.serialNumber})`);
      } catch (error: any) {
        stats.failed++;
        stats.errors.push(`Item ${item._id}: ${error.message}`);
        console.log(`  ❌ Failed to update item: ${error.message}`);
      }
    }
  } catch (error: any) {
    console.error('❌ Error during inventory migration:', error);
    stats.errors.push(`Migration error: ${error.message}`);
  }

  return stats;
}

async function migrateLoans(): Promise<{
  updated: number;
  failed: number;
  errors: string[];
}> {
  console.log('\n🔄 Migrating Loans...');

  const stats = { updated: 0, failed: 0, errors: [] as string[] };

  try {
    // Find all loans with old 'lab' field structure
    const loans = await Loan.find({
      $or: [
        { sourceLab: { $exists: false } },
        { destinationLab: { $exists: false } },
      ],
    }).populate('lab');

    console.log(`Found ${loans.length} loans to migrate`);

    for (const loan of loans as any[]) {
      try {
        // If the loan has an old 'lab' field, use it as destinationLab
        if (loan.lab) {
          loan.destinationLab = loan.lab;

          // Get the inventory item to find its lab (sourceLab)
          const item = await InventoryItem.findById(loan.inventoryItem);
          if (item && item.lab) {
            loan.sourceLab = item.lab;
          } else {
            // If item doesn't have a lab, use the same lab as source and destination
            // (this represents loans within the same lab)
            loan.sourceLab = loan.lab;
          }

          // Remove old lab field
          loan.lab = undefined;

          await loan.save();
          stats.updated++;
          console.log(`  ✅ Updated loan: ${loan.loanCode}`);
        } else {
          stats.failed++;
          stats.errors.push(`Loan ${loan._id}: No lab field found`);
        }
      } catch (error: any) {
        stats.failed++;
        stats.errors.push(`Loan ${loan._id}: ${error.message}`);
        console.log(`  ❌ Failed to update loan: ${error.message}`);
      }
    }
  } catch (error: any) {
    console.error('❌ Error during loan migration:', error);
    stats.errors.push(`Migration error: ${error.message}`);
  }

  return stats;
}

async function runMigration(): Promise<void> {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║   Lab-Based Inventory Structure Migration Script      ║');
  console.log('╚════════════════════════════════════════════════════════╝');
  console.log('\n⚠️  WARNING: This script will modify your database!');
  console.log('⚠️  Make sure you have a backup before proceeding.\n');

  try {
    // Connect to database
    await connectDB();
    console.log('✅ Connected to database');

    // Run migrations
    const inventoryStats = await migrateInventoryItems();
    const loanStats = await migrateLoans();

    // Print summary
    console.log('\n╔════════════════════════════════════════════════════════╗');
    console.log('║                   Migration Summary                    ║');
    console.log('╚════════════════════════════════════════════════════════╝');
    console.log('\n📦 INVENTORY ITEMS:');
    console.log(`  ✅ Successfully updated: ${inventoryStats.updated}`);
    console.log(`  ❌ Failed: ${inventoryStats.failed}`);

    console.log('\n📋 LOANS:');
    console.log(`  ✅ Successfully updated: ${loanStats.updated}`);
    console.log(`  ❌ Failed: ${loanStats.failed}`);

    console.log('\n🎯 TOTAL:');
    console.log(
      `  ✅ Total updated: ${inventoryStats.updated + loanStats.updated}`
    );
    console.log(
      `  ❌ Total failed: ${inventoryStats.failed + loanStats.failed}`
    );

    // Print errors
    const allErrors = [...inventoryStats.errors, ...loanStats.errors];
    if (allErrors.length > 0) {
      console.log('\n⚠️  ERRORS:');
      allErrors.forEach((error, index) => {
        console.log(`  ${index + 1}. ${error}`);
      });
    }

    console.log('\n✅ Migration completed!');
  } catch (error: any) {
    console.error('\n❌ Migration failed:', error);
    process.exit(1);
  } finally {
    // Disconnect from database
    await mongoose.disconnect();
    console.log('✅ Disconnected from database');
  }
}

// Run migration if this script is executed directly
if (require.main === module) {
  runMigration()
    .then(() => {
      console.log('\n👋 Goodbye!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Fatal error:', error);
      process.exit(1);
    });
}

export { runMigration };
