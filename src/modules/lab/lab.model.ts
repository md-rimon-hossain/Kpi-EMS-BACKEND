import mongoose, { Document, Schema } from 'mongoose';

export interface ILab extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  labCode: string;
  department: mongoose.Types.ObjectId;
  labIncharge?: mongoose.Types.ObjectId;
  location?: string;
  capacity?: number;
  description?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const labSchema = new Schema<ILab>(
  {
    name: {
      type: String,
      required: [true, 'Lab name is required'],
      trim: true,
    },
    labCode: {
      type: String,
      required: [true, 'Lab code is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required'],
    },
    labIncharge: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    location: {
      type: String,
      trim: true,
    },
    capacity: {
      type: Number,
      min: 0,
    },
    description: {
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

// Indexes
labSchema.index({ department: 1, isActive: 1 });
labSchema.index({ labCode: 1 });

export const Lab = mongoose.model<ILab>('Lab', labSchema);
