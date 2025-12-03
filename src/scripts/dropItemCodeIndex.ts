import mongoose from 'mongoose';
import { config } from '../config/env';

async function dropItemCodeIndex() {
  try {
    await mongoose.connect(config.mongodb.uri);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('Database connection not established');
    }

    const collection = db.collection('inventoryitems');

    // Check existing indexes
    const indexes = await collection.indexes();
    console.log('Existing indexes:', indexes);

    // Drop the itemCode index if it exists
    const itemCodeIndex = indexes.find(
      (idx) => idx.name === 'itemCode_1' || idx.key?.itemCode
    );

    if (itemCodeIndex && itemCodeIndex.name) {
      console.log(`Dropping index: ${itemCodeIndex.name}`);
      await collection.dropIndex(itemCodeIndex.name);
      console.log('✅ Successfully dropped itemCode index');
    } else {
      console.log('ℹ️  itemCode index not found');
    }

    console.log('✅ Migration completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during migration:', error);
    process.exit(1);
  }
}

dropItemCodeIndex();
