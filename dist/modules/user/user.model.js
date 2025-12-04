"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.User = exports.EmploymentStatus = exports.UserRole = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const bcrypt_1 = __importDefault(require("bcrypt"));
var UserRole;
(function (UserRole) {
    UserRole["SUPER_ADMIN"] = "super_admin";
    UserRole["REGISTRAR_HEAD"] = "registrar_head";
    UserRole["PRINCIPAL"] = "principal";
    UserRole["VICE_PRINCIPAL"] = "vice_principal";
    UserRole["GENERAL_HEAD"] = "general_head";
    UserRole["GENERAL_SHAKHA"] = "general_shakha";
    UserRole["CHIEF_INSTRUCTOR"] = "chief_instructor";
    UserRole["INSTRUCTOR"] = "instructor";
    UserRole["CRAFT_INSTRUCTOR"] = "craft_instructor";
    UserRole["ASSISTANT_INSTRUCTOR"] = "assistant_instructor";
    UserRole["OFFICE_STAFF"] = "office_staff";
    UserRole["LAB_ASSISTANT"] = "lab_assistant";
    UserRole["LIBRARY_STAFF"] = "library_staff";
    UserRole["OTHER_EMPLOYEE"] = "other_employee";
})(UserRole || (exports.UserRole = UserRole = {}));
var EmploymentStatus;
(function (EmploymentStatus) {
    EmploymentStatus["FULL_TIME"] = "full_time";
    EmploymentStatus["PART_TIME"] = "part_time";
    EmploymentStatus["CONTRACT"] = "contract";
    EmploymentStatus["TEMPORARY"] = "temporary";
    EmploymentStatus["PERMANENT"] = "permanent";
})(EmploymentStatus || (exports.EmploymentStatus = EmploymentStatus = {}));
const userSchema = new mongoose_1.Schema({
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
        type: mongoose_1.Schema.Types.ObjectId,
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
}, {
    timestamps: true,
});
// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }
    try {
        const salt = await bcrypt_1.default.genSalt(10);
        this.password = await bcrypt_1.default.hash(this.password, salt);
        next();
    }
    catch (error) {
        next(error);
    }
});
// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt_1.default.compare(candidatePassword, this.password);
};
// Remove password from JSON output
userSchema.set('toJSON', {
    transform: function (_doc, ret) {
        delete ret.password;
        delete ret.refreshToken;
        delete ret.resetPasswordToken;
        delete ret.resetPasswordExpires;
        delete ret.emailVerificationToken;
        delete ret.emailVerificationExpires;
        return ret;
    },
});
exports.User = mongoose_1.default.model('User', userSchema);
//# sourceMappingURL=user.model.js.map