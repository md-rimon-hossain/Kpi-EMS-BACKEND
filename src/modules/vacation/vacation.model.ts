import mongoose, { Document, Schema } from 'mongoose';

export enum VacationStatus {
  PENDING = 'pending',
  APPROVED_BY_CHIEF = 'approved_by_chief',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export enum VacationType {
  CASUAL = 'casual',
  SICK = 'sick',
  ANNUAL = 'annual',
  MATERNITY = 'maternity',
  PATERNITY = 'paternity',
  OTHER = 'other',
}

export interface IVacation extends Document {
  _id: mongoose.Types.ObjectId;
  employee: mongoose.Types.ObjectId;
  department: mongoose.Types.ObjectId;
  vacationType: VacationType;
  startDate: Date;
  endDate: Date;
  totalDays: number;
  workingDays: number;
  reason: string;
  status: VacationStatus;
  isRewardVacation: boolean;
  reviewedByChief?: mongoose.Types.ObjectId;
  chiefRemarks?: string;
  chiefReviewDate?: Date;
  reviewedByPrincipal?: mongoose.Types.ObjectId;
  principalRemarks?: string;
  principalReviewDate?: Date;
  isExtension: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const vacationSchema = new Schema<IVacation>(
  {
    employee: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Employee is required'],
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required'],
    },
    vacationType: {
      type: String,
      enum: Object.values(VacationType),
      default: VacationType.CASUAL,
      required: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    totalDays: {
      type: Number,
      required: [true, 'Total days is required'],
      min: 1,
    },
    workingDays: {
      type: Number,
      required: [true, 'Working days is required'],
      min: 1,
    },
    reason: {
      type: String,
      required: [true, 'Reason is required'],
      trim: true,
      minlength: [10, 'Reason must be at least 10 characters'],
    },
    status: {
      type: String,
      enum: Object.values(VacationStatus),
      default: VacationStatus.PENDING,
    },
    isRewardVacation: {
      type: Boolean,
      default: false,
    },
    reviewedByChief: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    chiefRemarks: {
      type: String,
      trim: true,
    },
    chiefReviewDate: {
      type: Date,
    },
    reviewedByPrincipal: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    principalRemarks: {
      type: String,
      trim: true,
    },
    principalReviewDate: {
      type: Date,
    },
    isExtension: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Helper function to calculate working days (exclude Friday and Saturday)
function calculateWorkingDays(startDate: Date, endDate: Date): number {
  let count = 0;
  const current = new Date(startDate);
  const end = new Date(endDate);

  while (current <= end) {
    const dayOfWeek = current.getDay();
    // 5 = Friday, 6 = Saturday
    if (dayOfWeek !== 5 && dayOfWeek !== 6) {
      count++;
    }
    current.setDate(current.getDate() + 1);
  }

  return count;
}

// Calculate total days and working days before saving
vacationSchema.pre('save', function (next) {
  if (this.isModified('startDate') || this.isModified('endDate')) {
    const start = new Date(this.startDate);
    const end = new Date(this.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    this.totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    this.workingDays = calculateWorkingDays(start, end);
  }
  next();
});

export const Vacation = mongoose.model<IVacation>('Vacation', vacationSchema);
