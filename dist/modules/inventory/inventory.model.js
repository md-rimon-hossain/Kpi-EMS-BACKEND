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
        type: mongoose_1.Schema.Types.ObjectId,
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
}, {
    timestamps: true,
});
// Indexes for better performance
inventoryItemSchema.index({ department: 1, isActive: 1 });
inventoryItemSchema.index({ itemCode: 1 });
inventoryItemSchema.index({ category: 1 });
inventoryItemSchema.index({ status: 1 });
exports.InventoryItem = mongoose_1.default.model('InventoryItem', inventoryItemSchema);
//# sourceMappingURL=inventory.model.js.map