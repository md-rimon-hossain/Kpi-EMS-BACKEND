"use strict";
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.runMigration = runMigration;
const db_1 = __importDefault(require("../config/db"));
const inventory_model_1 = require("../modules/inventory/inventory.model");
const loan_model_1 = require("../modules/loan/loan.model");
const lab_model_1 = require("../modules/lab/lab.model");
const department_model_1 = require("../modules/department/department.model");
const mongoose_1 = __importDefault(require("mongoose"));
async function migrateInventoryItems() {
    console.log('\n🔄 Migrating Inventory Items...');
    const stats = { updated: 0, failed: 0, errors: [] };
    try {
        // Find all inventory items without a lab field
        const items = await inventory_model_1.InventoryItem.find({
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
                const lab = await lab_model_1.Lab.findOne({
                    department: item.department,
                    isActive: true,
                });
                if (!lab) {
                    // If no lab exists, create a default one
                    const department = await department_model_1.Department.findById(item.department);
                    if (!department) {
                        stats.failed++;
                        stats.errors.push(`Item ${item._id}: Department not found`);
                        continue;
                    }
                    // Create default lab for this department
                    const newLab = await lab_model_1.Lab.create({
                        name: `${department.name} - Main Lab`,
                        labCode: `${department.code}-MAIN`,
                        department: department._id,
                        description: 'Auto-generated default lab during migration',
                    });
                    item.lab = newLab._id;
                    console.log(`  ✅ Created default lab for department: ${department.name}`);
                }
                else {
                    item.lab = lab._id;
                }
                await item.save();
                stats.updated++;
                console.log(`  ✅ Updated item: ${item.name} (${item.serialNumber})`);
            }
            catch (error) {
                stats.failed++;
                stats.errors.push(`Item ${item._id}: ${error.message}`);
                console.log(`  ❌ Failed to update item: ${error.message}`);
            }
        }
    }
    catch (error) {
        console.error('❌ Error during inventory migration:', error);
        stats.errors.push(`Migration error: ${error.message}`);
    }
    return stats;
}
async function migrateLoans() {
    console.log('\n🔄 Migrating Loans...');
    const stats = { updated: 0, failed: 0, errors: [] };
    try {
        // Find all loans with old 'lab' field structure
        const loans = await loan_model_1.Loan.find({
            $or: [
                { sourceLab: { $exists: false } },
                { destinationLab: { $exists: false } },
            ],
        }).populate('lab');
        console.log(`Found ${loans.length} loans to migrate`);
        for (const loan of loans) {
            try {
                // If the loan has an old 'lab' field, use it as destinationLab
                if (loan.lab) {
                    loan.destinationLab = loan.lab;
                    // Get the inventory item to find its lab (sourceLab)
                    const item = await inventory_model_1.InventoryItem.findById(loan.inventoryItem);
                    if (item && item.lab) {
                        loan.sourceLab = item.lab;
                    }
                    else {
                        // If item doesn't have a lab, use the same lab as source and destination
                        // (this represents loans within the same lab)
                        loan.sourceLab = loan.lab;
                    }
                    // Remove old lab field
                    loan.lab = undefined;
                    await loan.save();
                    stats.updated++;
                    console.log(`  ✅ Updated loan: ${loan.loanCode}`);
                }
                else {
                    stats.failed++;
                    stats.errors.push(`Loan ${loan._id}: No lab field found`);
                }
            }
            catch (error) {
                stats.failed++;
                stats.errors.push(`Loan ${loan._id}: ${error.message}`);
                console.log(`  ❌ Failed to update loan: ${error.message}`);
            }
        }
    }
    catch (error) {
        console.error('❌ Error during loan migration:', error);
        stats.errors.push(`Migration error: ${error.message}`);
    }
    return stats;
}
async function runMigration() {
    console.log('╔════════════════════════════════════════════════════════╗');
    console.log('║   Lab-Based Inventory Structure Migration Script      ║');
    console.log('╚════════════════════════════════════════════════════════╝');
    console.log('\n⚠️  WARNING: This script will modify your database!');
    console.log('⚠️  Make sure you have a backup before proceeding.\n');
    try {
        // Connect to database
        await (0, db_1.default)();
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
        console.log(`  ✅ Total updated: ${inventoryStats.updated + loanStats.updated}`);
        console.log(`  ❌ Total failed: ${inventoryStats.failed + loanStats.failed}`);
        // Print errors
        const allErrors = [...inventoryStats.errors, ...loanStats.errors];
        if (allErrors.length > 0) {
            console.log('\n⚠️  ERRORS:');
            allErrors.forEach((error, index) => {
                console.log(`  ${index + 1}. ${error}`);
            });
        }
        console.log('\n✅ Migration completed!');
    }
    catch (error) {
        console.error('\n❌ Migration failed:', error);
        process.exit(1);
    }
    finally {
        // Disconnect from database
        await mongoose_1.default.disconnect();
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
//# sourceMappingURL=migrateLabStructure.js.map