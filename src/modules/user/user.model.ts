import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcrypt';

export enum UserRole {
  SUPER_ADMIN = 'super_admin',
  PRINCIPAL = 'principal',
  GENERAL_SHAKHA = 'general_shakha',
  CHIEF_INSTRUCTOR = 'chief_instructor',
  CRAFT_INSTRUCTOR = 'craft_instructor',
  INSTRUCTOR = 'instructor',
  ASSISTANT_INSTRUCTOR = 'assistant_instructor',
  OFFICE_STAFF = 'office_staff',
  GENERAL_EMPLOYEE = 'general_employee',
}

export enum EmploymentStatus {
  FULL_TIME = 'full_time',
  PART_TIME = 'part_time',
  CONTRACT = 'contract',
  TEMPORARY = 'temporary',
  PROBATION = 'probation',
}

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  department?: mongoose.Types.ObjectId;
  phone?: string;
  
  // Employment & Job Details
  jobTitle?: string;
  employmentStatus: EmploymentStatus;
  startDate: Date; // Date of Hire
  employmentContractUrl?: string; // URL to signed contract document
  jobDescriptionUrl?: string; // URL to job description document
  jobDescriptionAcknowledged: boolean;
  workArea?: string; // Specific work area/location within institution
  employeeId?: string; // Institution's employee ID number
  
  // Vacation Management
  vacationBalance: number;
  rewardVacationBalance: number;
  lastAnnualVacationReset: Date;
  lastRewardCheck: Date;
  joiningDate: Date;
  
  // Account Status
  isActive: boolean;
  isEmailVerified: boolean;
  emailVerificationToken?: string;
  emailVerificationExpires?: Date;
  refreshToken?: string;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: Object.values(UserRole),
      default: UserRole.GENERAL_EMPLOYEE,
      required: true,
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
    },
    phone: {
      type: String,
      trim: true,
    },
    
    // Employment & Job Details
    jobTitle: {
      type: String,
      trim: true,
    },
    employmentStatus: {
      type: String,
      enum: Object.values(EmploymentStatus),
      default: EmploymentStatus.FULL_TIME,
      required: true,
    },
    startDate: {
      type: Date,
      default: Date.now,
      required: [true, 'Start date is required'],
    },
    employmentContractUrl: {
      type: String,
      trim: true,
    },
    jobDescriptionUrl: {
      type: String,
      trim: true,
    },
    jobDescriptionAcknowledged: {
      type: Boolean,
      default: false,
    },
    workArea: {
      type: String,
      trim: true,
    },
    employeeId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    
    // Vacation Management
    vacationBalance: {
      type: Number,
      default: 21,
      min: 0,
    },
    rewardVacationBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastAnnualVacationReset: {
      type: Date,
      default: Date.now,
    },
    lastRewardCheck: {
      type: Date,
      default: Date.now,
    },
    joiningDate: {
      type: Date,
      default: Date.now,
    },
    
    // Account Status
    isActive: {
      type: Boolean,
      default: true,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationToken: {
      type: String,
      select: false,
    },
    emailVerificationExpires: {
      type: Date,
      select: false,
    },
    refreshToken: {
      type: String,
      select: false,
    },
    resetPasswordToken: {
      type: String,
      select: false,
    },
    resetPasswordExpires: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error: any) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

// Remove password from JSON output
userSchema.set('toJSON', {
  transform: function (_doc, ret: any) {
    delete ret.password;
    delete ret.refreshToken;
    delete ret.resetPasswordToken;
    delete ret.resetPasswordExpires;
    delete ret.emailVerificationToken;
    delete ret.emailVerificationExpires;
    return ret;
  },
});

export const User = mongoose.model<IUser>('User', userSchema);
