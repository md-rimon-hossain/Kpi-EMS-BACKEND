"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.inventoryService = exports.InventoryService = void 0;
const inventory_model_1 = require("./inventory.model");
class InventoryService {
    // Create inventory item
    async createItem(itemData) {
        const item = await inventory_model_1.InventoryItem.create({
            ...itemData,
            availableQuantity: itemData.quantity,
        });
        return item.populate('department', 'name code');
    }
    // Get all items
    async getAllItems(filters) {
        const query = { isActive: true };
        if (filters?.department) {
            query.department = filters.department;
        }
        if (filters?.category) {
            query.category = filters.category;
        }
        if (filters?.status) {
            query.status = filters.status;
        }
        if (filters?.search) {
            query.$or = [
                { name: { $regex: filters.search, $options: 'i' } },
                { itemCode: { $regex: filters.search, $options: 'i' } },
                { serialNumber: { $regex: filters.search, $options: 'i' } },
            ];
        }
        return inventory_model_1.InventoryItem.find(query)
            .populate('department', 'name code')
            .sort({ createdAt: -1 });
    }
    // Get item by ID
    async getItemById(id) {
        return inventory_model_1.InventoryItem.findOne({ _id: id, isActive: true }).populate('department', 'name code');
    }
    // Update item
    async updateItem(id, updateData) {
        return inventory_model_1.InventoryItem.findOneAndUpdate({ _id: id, isActive: true }, updateData, { new: true, runValidators: true }).populate('department', 'name code');
    }
    // Delete item (soft delete)
    async deleteItem(id) {
        return inventory_model_1.InventoryItem.findOneAndUpdate({ _id: id }, { isActive: false }, { new: true });
    }
    // Update available quantity
    async updateAvailableQuantity(itemId, change) {
        await inventory_model_1.InventoryItem.findByIdAndUpdate(itemId, {
            $inc: { availableQuantity: change },
        });
        const item = await inventory_model_1.InventoryItem.findById(itemId);
        if (item) {
            if (item.availableQuantity === 0) {
                item.status = inventory_model_1.ItemStatus.LOANED;
            }
            else if (item.availableQuantity > 0) {
                item.status = inventory_model_1.ItemStatus.AVAILABLE;
            }
            await item.save();
        }
    }
    // Get items by department
    async getItemsByDepartment(departmentId) {
        return inventory_model_1.InventoryItem.find({ department: departmentId, isActive: true })
            .populate('department', 'name code')
            .sort({ name: 1 });
    }
    // Get low stock items
    async getLowStockItems(threshold = 5) {
        return inventory_model_1.InventoryItem.find({
            isActive: true,
            availableQuantity: { $lte: threshold },
        })
            .populate('department', 'name code')
            .sort({ availableQuantity: 1 });
    }
    // Get categories
    async getCategories() {
        return inventory_model_1.InventoryItem.distinct('category', { isActive: true });
    }
    // Get inventory statistics
    async getStatistics(departmentId) {
        const query = { isActive: true };
        if (departmentId) {
            query.department = departmentId;
        }
        const [totalItems, availableItems, loanedItems, maintenanceItems] = await Promise.all([
            inventory_model_1.InventoryItem.countDocuments(query),
            inventory_model_1.InventoryItem.countDocuments({
                ...query,
                status: inventory_model_1.ItemStatus.AVAILABLE,
            }),
            inventory_model_1.InventoryItem.countDocuments({ ...query, status: inventory_model_1.ItemStatus.LOANED }),
            inventory_model_1.InventoryItem.countDocuments({
                ...query,
                status: inventory_model_1.ItemStatus.MAINTENANCE,
            }),
        ]);
        const totalQuantity = await inventory_model_1.InventoryItem.aggregate([
            { $match: query },
            { $group: { _id: null, total: { $sum: '$quantity' } } },
        ]);
        const availableQuantity = await inventory_model_1.InventoryItem.aggregate([
            { $match: query },
            { $group: { _id: null, total: { $sum: '$availableQuantity' } } },
        ]);
        return {
            totalItems,
            availableItems,
            loanedItems,
            maintenanceItems,
            totalQuantity: totalQuantity[0]?.total || 0,
            availableQuantity: availableQuantity[0]?.total || 0,
        };
    }
}
exports.InventoryService = InventoryService;
exports.inventoryService = new InventoryService();
//# sourceMappingURL=inventory.service.js.map