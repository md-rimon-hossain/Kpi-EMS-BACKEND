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
  name: string;
  description?: string;
  category: string;
  department: mongoose.Types.ObjectId;
  itemCode: string;
  serialNumber?: string;
  quantity: number;
  availableQuantity: number;
  condition: ItemCondition;
  status: ItemStatus;
  purchaseDate?: Date;
  purchasePrice?: number;
  location: string;
  manufacturer?: string;
  modelName?: string;
  specifications?: string;
  image?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const inventoryItemSchema = new Schema<IInventoryItem>(
  {
    name: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required'],
    },
    itemCode: {
      type: String,
      required: [true, 'Item code is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    serialNumber: {
      type: String,
      trim: true,
      sparse: true,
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
      default: ItemCondition.GOOD,
    },
    status: {
      type: String,
      enum: Object.values(ItemStatus),
      default: ItemStatus.AVAILABLE,
    },
    purchaseDate: {
      type: Date,
    },
    purchasePrice: {
      type: Number,
      min: 0,
    },
    location: {
      type: String,
      required: [true, 'Location/Inventory room is required'],
      trim: true,
    },
    manufacturer: {
      type: String,
      trim: true,
    },
    modelName: {
      type: String,
      trim: true,
    },
    specifications: {
      type: String,
      trim: true,
    },
    image: {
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

// Indexes for better performance
inventoryItemSchema.index({ department: 1, isActive: 1 });
inventoryItemSchema.index({ itemCode: 1 });
inventoryItemSchema.index({ category: 1 });
inventoryItemSchema.index({ status: 1 });

export const InventoryItem = mongoose.model<IInventoryItem>(
  'InventoryItem',
  inventoryItemSchema
);
