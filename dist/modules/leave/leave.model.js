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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Leave = exports.LeaveType = exports.LeaveStatus = void 0;
const mongoose_1 = __importStar(require("mongoose"));
var LeaveStatus;
(function (LeaveStatus) {
    LeaveStatus["PENDING"] = "pending";
    LeaveStatus["APPROVED_BY_CHIEF"] = "approved_by_chief";
    LeaveStatus["APPROVED"] = "approved";
    LeaveStatus["REJECTED"] = "rejected";
})(LeaveStatus || (exports.LeaveStatus = LeaveStatus = {}));
var LeaveType;
(function (LeaveType) {
    LeaveType["CASUAL"] = "casual";
    LeaveType["SICK"] = "sick";
    LeaveType["ANNUAL"] = "annual";
    LeaveType["MATERNITY"] = "maternity";
    LeaveType["PATERNITY"] = "paternity";
    LeaveType["OTHER"] = "other";
})(LeaveType || (exports.LeaveType = LeaveType = {}));
const leaveSchema = new mongoose_1.Schema({
    employee: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Employee is required'],
    },
    department: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Department',
        required: [true, 'Department is required'],
    },
    leaveType: {
        type: String,
        enum: Object.values(LeaveType),
        default: LeaveType.CASUAL,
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
        enum: Object.values(LeaveStatus),
        default: LeaveStatus.PENDING,
    },
    isRewardLeave: {
        type: Boolean,
        default: false,
    },
    reviewedByChief: {
        type: mongoose_1.Schema.Types.ObjectId,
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
        type: mongoose_1.Schema.Types.ObjectId,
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
}, {
    timestamps: true,
});
// Helper function to calculate working days (exclude Friday and Saturday)
function calculateWorkingDays(startDate, endDate) {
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
leaveSchema.pre('save', function (next) {
    if (this.isModified('startDate') || this.isModified('endDate')) {
        const start = new Date(this.startDate);
        const end = new Date(this.endDate);
        const diffTime = Math.abs(end.getTime() - start.getTime());
        this.totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        this.workingDays = calculateWorkingDays(start, end);
    }
    next();
});
exports.Leave = mongoose_1.default.model('Leave', leaveSchema);
//# sourceMappingURL=leave.model.js.map