import mongoose, { Document, Schema } from 'mongoose';

export enum ItemCondition {
  EXCELLENT = 'excellent',
  GOOD = 'good',
  FAIR = 'fair',
  POOR = 'poor',
  DAMAGED = 'damaged',
}

export enum ItemStatus {
  AVAILABLE = 'available',
  LOANED = 'loaned',
  MAINTENANCE = 'maintenance',
  RETIRED = 'retired',
}

export interface IInventoryItem extends Document {
  _id: mongoose.Types.ObjectId;
  name: string; // Auto-generated
  itemName: string; // Meaningful name provided by user
  serialNumber: string; // Auto-generated
  quantity: number;
  availableQuantity: number;
  condition: ItemCondition;
  status: ItemStatus;
  department: mongoose.Types.ObjectId;
  lab: mongoose.Types.ObjectId; // Lab where item is located
  description?: string;
  image?: string; // Cloudinary URL
  imagePublicId?: string; // Cloudinary public ID for deletion
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const inventoryItemSchema = new Schema<IInventoryItem>(
  {
    name: {
      type: String,
      trim: true,
      unique: true,
      // Not required here - will be auto-generated in pre-save hook
    },
    itemName: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
    },
    serialNumber: {
      type: String,
      unique: true,
      trim: true,
      // Not required here - will be auto-generated in pre-save hook
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: 0,
      default: 1,
    },
    availableQuantity: {
      type: Number,
      required: true,
      min: 0,
    },
    condition: {
      type: String,
      enum: Object.values(ItemCondition),
      required: [true, 'Condition is required'],
    },
    status: {
      type: String,
      enum: Object.values(ItemStatus),
      default: ItemStatus.AVAILABLE,
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required'],
    },
    lab: {
      type: Schema.Types.ObjectId,
      ref: 'Lab',
      required: [true, 'Lab is required'],
    },
    description: {
      type: String,
      trim: true,
    },
    image: {
      type: String,
    },
    imagePublicId: {
      type: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate name and serial number before save
inventoryItemSchema.pre('save', async function (next) {
  if (this.isNew) {
    try {
      // Get the count of all items to generate sequential numbers
      const count = await InventoryItem.countDocuments();
      const itemNumber = (count + 1).toString().padStart(6, '0');

      // Generate name: ITEM-XXXXXX
      this.name = `ITEM-${itemNumber}`;

      // Generate serial number: INV-YYYYMMDD-XXXXXX
      const today = new Date();
      const year = today.getFullYear();
      const month = (today.getMonth() + 1).toString().padStart(2, '0');
      const day = today.getDate().toString().padStart(2, '0');
      this.serialNumber = `INV-${year}${month}${day}-${itemNumber}`;

      next();
    } catch (error: any) {
      next(error);
    }
  } else {
    next();
  }
});

// Indexes for better performance
inventoryItemSchema.index({ department: 1, isActive: 1 });
inventoryItemSchema.index({ serialNumber: 1 });
inventoryItemSchema.index({ name: 1 });
inventoryItemSchema.index({ status: 1 });

export const InventoryItem = mongoose.model<IInventoryItem>(
  'InventoryItem',
  inventoryItemSchema
);
