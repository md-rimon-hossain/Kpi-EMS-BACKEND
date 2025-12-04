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
exports.InventoryItem = exports.ItemStatus = exports.ItemCondition = void 0;
const mongoose_1 = __importStar(require("mongoose"));
var ItemCondition;
(function (ItemCondition) {
    ItemCondition["EXCELLENT"] = "excellent";
    ItemCondition["GOOD"] = "good";
    ItemCondition["FAIR"] = "fair";
    ItemCondition["POOR"] = "poor";
    ItemCondition["DAMAGED"] = "damaged";
})(ItemCondition || (exports.ItemCondition = ItemCondition = {}));
var ItemStatus;
(function (ItemStatus) {
    ItemStatus["AVAILABLE"] = "available";
    ItemStatus["LOANED"] = "loaned";
    ItemStatus["MAINTENANCE"] = "maintenance";
    ItemStatus["RETIRED"] = "retired";
})(ItemStatus || (exports.ItemStatus = ItemStatus = {}));
const inventoryItemSchema = new mongoose_1.Schema({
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
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Department',
        required: [true, 'Department is required'],
    },
    lab: {
        type: mongoose_1.Schema.Types.ObjectId,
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
}, {
    timestamps: true,
});
// Auto-generate name and serial number before save
inventoryItemSchema.pre('save', async function (next) {
    if (this.isNew) {
        try {
            // Get the count of all items to generate sequential numbers
            const count = await exports.InventoryItem.countDocuments();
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
        }
        catch (error) {
            next(error);
        }
    }
    else {
        next();
    }
});
// Indexes for better performance
inventoryItemSchema.index({ department: 1, isActive: 1 });
inventoryItemSchema.index({ serialNumber: 1 });
inventoryItemSchema.index({ name: 1 });
inventoryItemSchema.index({ status: 1 });
exports.InventoryItem = mongoose_1.default.model('InventoryItem', inventoryItemSchema);
//# sourceMappingURL=inventory.model.js.map