"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.inventoryController = exports.InventoryController = void 0;
const inventory_service_1 = require("./inventory.service");
class InventoryController {
    // Create inventory item
    async createItem(req, res, next) {
        try {
            const item = await inventory_service_1.inventoryService.createItem(req.body);
            res.status(201).json({
                success: true,
                message: 'Inventory item created successfully',
                data: { item },
            });
        }
        catch (error) {
            next(error);
        }
    }
    // Get all items
    async getAllItems(req, res, next) {
        try {
            const { department, category, status, search } = req.query;
            const items = await inventory_service_1.inventoryService.getAllItems({
                department,
                category,
                status,
                search,
            });
            res.status(200).json({
                success: true,
                data: { items, total: items.length },
            });
        }
        catch (error) {
            next(error);
        }
    }
    // Get item by ID
    async getItemById(req, res, next) {
        try {
            const item = await inventory_service_1.inventoryService.getItemById(req.params.id);
            if (!item) {
                res.status(404).json({
                    success: false,
                    message: 'Inventory item not found',
                });
                return;
            }
            res.status(200).json({
                success: true,
                data: { item },
            });
        }
        catch (error) {
            next(error);
        }
    }
    // Update item
    async updateItem(req, res, next) {
        try {
            const item = await inventory_service_1.inventoryService.updateItem(req.params.id, req.body);
            if (!item) {
                res.status(404).json({
                    success: false,
                    message: 'Inventory item not found',
                });
                return;
            }
            res.status(200).json({
                success: true,
                message: 'Inventory item updated successfully',
                data: { item },
            });
        }
        catch (error) {
            next(error);
        }
    }
    // Delete item
    async deleteItem(req, res, next) {
        try {
            const item = await inventory_service_1.inventoryService.deleteItem(req.params.id);
            if (!item) {
                res.status(404).json({
                    success: false,
                    message: 'Inventory item not found',
                });
                return;
            }
            res.status(200).json({
                success: true,
                message: 'Inventory item deleted successfully',
            });
        }
        catch (error) {
            next(error);
        }
    }
    // Get items by department
    async getItemsByDepartment(req, res, next) {
        try {
            const items = await inventory_service_1.inventoryService.getItemsByDepartment(req.params.departmentId);
            res.status(200).json({
                success: true,
                data: { items, total: items.length },
            });
        }
        catch (error) {
            next(error);
        }
    }
    // Get low stock items
    async getLowStockItems(req, res, next) {
        try {
            const threshold = req.query.threshold
                ? parseInt(req.query.threshold)
                : 5;
            const items = await inventory_service_1.inventoryService.getLowStockItems(threshold);
            res.status(200).json({
                success: true,
                data: { items, total: items.length },
            });
        }
        catch (error) {
            next(error);
        }
    }
    // Get categories
    async getCategories(_req, res, next) {
        try {
            const categories = await inventory_service_1.inventoryService.getCategories();
            res.status(200).json({
                success: true,
                data: { categories },
            });
        }
        catch (error) {
            next(error);
        }
    }
    // Get statistics
    async getStatistics(req, res, next) {
        try {
            const { department } = req.query;
            const statistics = await inventory_service_1.inventoryService.getStatistics(department);
            res.status(200).json({
                success: true,
                data: { statistics },
            });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.InventoryController = InventoryController;
exports.inventoryController = new InventoryController();
//# sourceMappingURL=inventory.controller.js.map