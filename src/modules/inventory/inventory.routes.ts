import { Router } from 'express';
import { inventoryController } from './inventory.controller';
import { authenticate } from '../../middlewares/auth.middleware';
import { requirePermission } from '../../middlewares/permission.middleware';
import { Permission } from '../../types/permissions';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Create inventory item
router.post(
  '/',
  requirePermission(Permission.CREATE_INVENTORY),
  inventoryController.createItem.bind(inventoryController)
);

// Get all items
router.get(
  '/',
  requirePermission(Permission.VIEW_INVENTORY),
  inventoryController.getAllItems.bind(inventoryController)
);

// Get categories
router.get(
  '/categories',
  requirePermission(Permission.VIEW_INVENTORY),
  inventoryController.getCategories.bind(inventoryController)
);

// Get statistics
router.get(
  '/statistics',
  requirePermission(Permission.VIEW_INVENTORY),
  inventoryController.getStatistics.bind(inventoryController)
);

// Get low stock items
router.get(
  '/low-stock',
  requirePermission(Permission.VIEW_INVENTORY),
  inventoryController.getLowStockItems.bind(inventoryController)
);

// Get items by department
router.get(
  '/department/:departmentId',
  requirePermission(Permission.VIEW_INVENTORY),
  inventoryController.getItemsByDepartment.bind(inventoryController)
);

// Get item by ID
router.get(
  '/:id',
  requirePermission(Permission.VIEW_INVENTORY),
  inventoryController.getItemById.bind(inventoryController)
);

// Update item
router.put(
  '/:id',
  requirePermission(Permission.EDIT_INVENTORY),
  inventoryController.updateItem.bind(inventoryController)
);

// Delete item
router.delete(
  '/:id',
  requirePermission(Permission.DELETE_INVENTORY),
  inventoryController.deleteItem.bind(inventoryController)
);

export default router;
