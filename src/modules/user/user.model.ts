import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcrypt';

export enum UserRole {
  SUPER_ADMIN = 'super_admin',
  REGISTRAR_HEAD = 'registrar_head',
  PRINCIPAL = 'principal',
  VICE_PRINCIPAL = 'vice_principal',
  GENERAL_HEAD = 'general_head',
  GENERAL_SHAKHA = 'general_shakha',
  CHIEF_INSTRUCTOR = 'chief_instructor',
  INSTRUCTOR = 'instructor',
  CRAFT_INSTRUCTOR = 'craft_instructor',
  ASSISTANT_INSTRUCTOR = 'assistant_instructor',
  OFFICE_STAFF = 'office_staff',
  LAB_ASSISTANT = 'lab_assistant',
  LIBRARY_STAFF = 'library_staff',
  OTHER_EMPLOYEE = 'other_employee',
}

export enum EmploymentStatus {
  FULL_TIME = 'full_time',
  PART_TIME = 'part_time',
  CONTRACT = 'contract',
  TEMPORARY = 'temporary',
  PERMANENT = 'permanent',
}

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  department?: mongoose.Types.ObjectId;
  phone?: string;
  profileImage?: string;
  profileImagePublicId?: string;

  // Employment & Job Details
  jobTitle?: string;
  position?: string;
  departmentWorkArea?: string;
  employmentStatus?: EmploymentStatus;
  startDate?: Date;
  contractDocument?: string;
  jobDescription?: string;

  // Address & Personal Info
  presentAddress?: string;
  permanentAddress?: string;
  nidNumber?: string;
  dateOfBirth?: Date;
  bloodGroup?: string;
  emergencyContact?: {
    name: string;
    relationship: string;
    phone: string;
  };

  vacationBalance: number;
  rewardVacationBalance: number;
  lastAnnualVacationReset: Date;
  lastRewardCheck: Date;
  joiningDate: Date;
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
      default: UserRole.INSTRUCTOR,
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
    profileImage: {
      type: String,
      trim: true,
    },
    profileImagePublicId: {
      type: String,
      trim: true,
      select: false,
    },
    // Employment & Job Details
    jobTitle: {
      type: String,
      trim: true,
    },
    position: {
      type: String,
      trim: true,
    },
    departmentWorkArea: {
      type: String,
      trim: true,
    },
    employmentStatus: {
      type: String,
      enum: Object.values(EmploymentStatus),
      default: EmploymentStatus.PERMANENT,
    },
    startDate: {
      type: Date,
    },
    contractDocument: {
      type: String,
      trim: true,
    },
    jobDescription: {
      type: String,
      trim: true,
    },
    // Address & Personal Info
    presentAddress: {
      type: String,
      trim: true,
    },
    permanentAddress: {
      type: String,
      trim: true,
    },
    nidNumber: {
      type: String,
      trim: true,
    },
    dateOfBirth: {
      type: Date,
    },
    bloodGroup: {
      type: String,
      trim: true,
    },
    emergencyContact: {
      name: {
        type: String,
        trim: true,
      },
      relationship: {
        type: String,
        trim: true,
      },
      phone: {
        type: String,
        trim: true,
      },
    },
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
