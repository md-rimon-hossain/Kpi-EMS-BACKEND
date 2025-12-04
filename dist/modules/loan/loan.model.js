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
exports.Loan = exports.LoanStatus = void 0;
const mongoose_1 = __importStar(require("mongoose"));
var LoanStatus;
(function (LoanStatus) {
    LoanStatus["PENDING"] = "pending";
    LoanStatus["APPROVED"] = "approved";
    LoanStatus["ACTIVE"] = "active";
    LoanStatus["RETURNED"] = "returned";
    LoanStatus["OVERDUE"] = "overdue";
    LoanStatus["REJECTED"] = "rejected";
})(LoanStatus || (exports.LoanStatus = LoanStatus = {}));
const loanSchema = new mongoose_1.Schema({
    loanCode: {
        type: String,
        required: [true, 'Loan code is required'],
        unique: true,
        uppercase: true,
    },
    inventoryItem: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'InventoryItem',
        required: [true, 'Inventory item is required'],
    },
    sourceLab: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Lab',
        required: [true, 'Source lab is required'],
    },
    destinationLab: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Lab',
        required: [true, 'Destination lab is required'],
    },
    requestedBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Requested by user is required'],
    },
    approvedBy: {
        type: mongoose_1.Schema.Types.ObjectId,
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
}, {
    timestamps: true,
});
// Indexes for better performance
loanSchema.index({ lab: 1, status: 1 });
loanSchema.index({ inventoryItem: 1, status: 1 });
loanSchema.index({ requestedBy: 1 });
loanSchema.index({ loanCode: 1 });
loanSchema.index({ expectedReturnDate: 1, status: 1 });
exports.Loan = mongoose_1.default.model('Loan', loanSchema);
//# sourceMappingURL=loan.model.js.map