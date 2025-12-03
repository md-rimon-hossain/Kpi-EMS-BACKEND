"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.inventoryController = exports.InventoryController = void 0;
const inventory_service_1 = require("./inventory.service");
const errorHandler_1 = require("../../middlewares/errorHandler");
const user_model_1 = require("../user/user.model");
class InventoryController {
    // Create inventory item
    async createItem(req, res, next) {
        try {
            const imageBuffer = req.file?.buffer;
            const user = req.user;
            // Parse FormData fields (they come as strings)
            const itemData = {
                quantity: parseInt(req.body.quantity, 10),
                condition: req.body.condition,
                status: req.body.status || 'available',
                description: req.body.description,
            };
            // Role-based department selection
            // Chief Instructor, General Head, and Craft Instructor can only create for their department
            if (user.role === 'chief_instructor' ||
                user.role === 'general_head' ||
                user.role === 'craft_instructor') {
                // Fetch user's department from database since req.user doesn't include it
                const fullUser = await user_model_1.User.findById(user.id).select('department');
                if (!fullUser || !fullUser.department) {
                    throw new errorHandler_1.AppError('User must be assigned to a department to create inventory items', 400);
                }
                itemData.department = fullUser.department.toString();
            }
            else {
                // Admin, Registrar Head, and others can choose any department
                itemData.department = req.body.department;
                if (!itemData.department) {
                    throw new errorHandler_1.AppError('Department is required', 400);
                }
            }
            const item = await inventory_service_1.inventoryService.createItem(itemData, imageBuffer);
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
            const user = req.user;
            let { department, category, status, search } = req.query;
            // Chief Instructor, General Head, and Craft Instructor can only see their department's inventory
            if (user &&
                (user.role === 'chief_instructor' ||
                    user.role === 'general_head' ||
                    user.role === 'craft_instructor')) {
                const fullUser = await user_model_1.User.findById(user.id).select('department');
                console.log('🔍 Fetching inventory for role:', user.role);
                console.log('👤 Full user department:', fullUser?.department);
                if (fullUser && fullUser.department) {
                    // Extract the _id whether it's populated or not
                    department =
                        typeof fullUser.department === 'object' && fullUser.department._id
                            ? fullUser.department._id.toString()
                            : fullUser.department.toString();
                    console.log('✅ Department filter applied:', department);
                }
                else {
                    console.log('⚠️ No department found for user:', user.id);
                }
            }
            const items = await inventory_service_1.inventoryService.getAllItems({
                department,
                category,
                status,
                search,
            });
            console.log('📦 Inventory items returned:', items.length);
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
            const imageBuffer = req.file?.buffer;
            // Parse FormData fields (they come as strings)
            const updateData = {};
            if (req.body.quantity)
                updateData.quantity = parseInt(req.body.quantity, 10);
            if (req.body.condition)
                updateData.condition = req.body.condition;
            if (req.body.status)
                updateData.status = req.body.status;
            if (req.body.department)
                updateData.department = req.body.department;
            if (req.body.description !== undefined)
                updateData.description = req.body.description;
            const item = await inventory_service_1.inventoryService.updateItem(req.params.id, updateData, imageBuffer);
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
    // Get dashboard statistics
    async getDashboardStats(req, res, next) {
        try {
            const user = req.user;
            let departmentId;
            // Chief Instructor, General Head, and Craft Instructor can only see their department
            if (user.role === 'chief_instructor' ||
                user.role === 'general_head' ||
                user.role === 'craft_instructor') {
                // Fetch user's department from database since req.user doesn't include it
                const fullUser = await user_model_1.User.findById(user.id).select('department');
                if (fullUser && fullUser.department) {
                    departmentId = fullUser.department.toString();
                }
            }
            else if (req.query.department) {
                departmentId = req.query.department;
            }
            const stats = await inventory_service_1.inventoryService.getDashboardStats(departmentId);
            res.status(200).json({
                success: true,
                data: stats,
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