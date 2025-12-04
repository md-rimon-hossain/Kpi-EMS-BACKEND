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
declare function runMigration(): Promise<void>;
export { runMigration };
//# sourceMappingURL=migrateLabStructure.d.ts.map