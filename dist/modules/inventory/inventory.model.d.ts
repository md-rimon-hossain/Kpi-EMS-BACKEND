import mongoose, { Document } from 'mongoose';
export declare enum ItemCondition {
    EXCELLENT = "excellent",
    GOOD = "good",
    FAIR = "fair",
    POOR = "poor",
    DAMAGED = "damaged"
}
export declare enum ItemStatus {
    AVAILABLE = "available",
    LOANED = "loaned",
    MAINTENANCE = "maintenance",
    RETIRED = "retired"
}
export interface IInventoryItem extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    itemName: string;
    serialNumber: string;
    quantity: number;
    availableQuantity: number;
    condition: ItemCondition;
    status: ItemStatus;
    department: mongoose.Types.ObjectId;
    lab: mongoose.Types.ObjectId;
    description?: string;
    image?: string;
    imagePublicId?: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
export declare const InventoryItem: mongoose.Model<IInventoryItem, {}, {}, {}, mongoose.Document<unknown, {}, IInventoryItem, {}, {}> & IInventoryItem & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=inventory.model.d.ts.map