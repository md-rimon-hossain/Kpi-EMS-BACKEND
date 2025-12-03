"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const inventory_controller_1 = require("./inventory.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const permission_middleware_1 = require("../../middlewares/permission.middleware");
const upload_middleware_1 = require("../../middlewares/upload.middleware");
const permissions_1 = require("../../types/permissions");
const router = (0, express_1.Router)();
// All routes require authentication
router.use(auth_middleware_1.authenticate);
// Create inventory item (with image upload)
router.post('/', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.CREATE_INVENTORY), upload_middleware_1.upload.single('image'), // Type assertion for multer middleware
inventory_controller_1.inventoryController.createItem.bind(inventory_controller_1.inventoryController));
// Get all items
router.get('/', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_INVENTORY), inventory_controller_1.inventoryController.getAllItems.bind(inventory_controller_1.inventoryController));
// Get dashboard statistics (comprehensive)
router.get('/dashboard/stats', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_INVENTORY), inventory_controller_1.inventoryController.getDashboardStats.bind(inventory_controller_1.inventoryController));
// Get statistics
router.get('/statistics', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_INVENTORY), inventory_controller_1.inventoryController.getStatistics.bind(inventory_controller_1.inventoryController));
// Get low stock items
router.get('/low-stock', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_INVENTORY), inventory_controller_1.inventoryController.getLowStockItems.bind(inventory_controller_1.inventoryController));
// Get items by department
router.get('/department/:departmentId', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_INVENTORY), inventory_controller_1.inventoryController.getItemsByDepartment.bind(inventory_controller_1.inventoryController));
// Get item by ID
router.get('/:id', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_INVENTORY), inventory_controller_1.inventoryController.getItemById.bind(inventory_controller_1.inventoryController));
// Update item (with image upload)
router.put('/:id', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.EDIT_INVENTORY), upload_middleware_1.upload.single('image'), // Type assertion for multer middleware
inventory_controller_1.inventoryController.updateItem.bind(inventory_controller_1.inventoryController));
// Delete item
router.delete('/:id', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.DELETE_INVENTORY), inventory_controller_1.inventoryController.deleteItem.bind(inventory_controller_1.inventoryController));
exports.default = router;
//# sourceMappingURL=inventory.routes.js.map