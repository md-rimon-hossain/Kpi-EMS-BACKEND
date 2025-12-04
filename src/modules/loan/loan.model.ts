import mongoose, { Document, Schema } from 'mongoose';

export enum LoanStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  ACTIVE = 'active',
  RETURNED = 'returned',
  OVERDUE = 'overdue',
  REJECTED = 'rejected',
}

export interface ILoan extends Document {
  _id: mongoose.Types.ObjectId;
  loanCode: string;
  inventoryItem: mongoose.Types.ObjectId;
  sourceLab: mongoose.Types.ObjectId; // Lab lending the item
  destinationLab: mongoose.Types.ObjectId; // Lab borrowing the item
  requestedBy: mongoose.Types.ObjectId;
  approvedBy?: mongoose.Types.ObjectId;
  quantity: number;
  purpose: string;
  loanDate: Date;
  expectedReturnDate: Date;
  actualReturnDate?: Date;
  status: LoanStatus;
  notes?: string;
  returnNotes?: string;
  returnCondition?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const loanSchema = new Schema<ILoan>(
  {
    loanCode: {
      type: String,
      required: [true, 'Loan code is required'],
      unique: true,
      uppercase: true,
    },
    inventoryItem: {
      type: Schema.Types.ObjectId,
      ref: 'InventoryItem',
      required: [true, 'Inventory item is required'],
    },
    sourceLab: {
      type: Schema.Types.ObjectId,
      ref: 'Lab',
      required: [true, 'Source lab is required'],
    },
    destinationLab: {
      type: Schema.Types.ObjectId,
      ref: 'Lab',
      required: [true, 'Destination lab is required'],
    },
    requestedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Requested by user is required'],
    },
    approvedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
    },
    purpose: {
      type: String,
      required: [true, 'Purpose is required'],
      trim: true,
    },
    loanDate: {
      type: Date,
      required: [true, 'Loan date is required'],
    },
    expectedReturnDate: {
      type: Date,
      required: [true, 'Expected return date is required'],
    },
    actualReturnDate: {
      type: Date,
    },
    status: {
      type: String,
      enum: Object.values(LoanStatus),
      default: LoanStatus.PENDING,
    },
    notes: {
      type: String,
      trim: true,
    },
    returnNotes: {
      type: String,
      trim: true,
    },
    returnCondition: {
      type: String,
      trim: true,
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
loanSchema.index({ lab: 1, status: 1 });
loanSchema.index({ inventoryItem: 1, status: 1 });
loanSchema.index({ requestedBy: 1 });
loanSchema.index({ loanCode: 1 });
loanSchema.index({ expectedReturnDate: 1, status: 1 });

export const Loan = mongoose.model<ILoan>('Loan', loanSchema);
