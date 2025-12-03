import { Request, Response, NextFunction } from 'express';
import { inventoryService } from './inventory.service';

export class InventoryController {
  // Create inventory item
  async createItem(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const item = await inventoryService.createItem(req.body);

      res.status(201).json({
        success: true,
        message: 'Inventory item created successfully',
        data: { item },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get all items
  async getAllItems(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { department, category, status, search } = req.query;
      const items = await inventoryService.getAllItems({
        department,
        category,
        status,
        search,
      });

      res.status(200).json({
        success: true,
        data: { items, total: items.length },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get item by ID
  async getItemById(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const item = await inventoryService.getItemById(req.params.id);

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
    } catch (error) {
      next(error);
    }
  }

  // Update item
  async updateItem(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const item = await inventoryService.updateItem(req.params.id, req.body);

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
    } catch (error) {
      next(error);
    }
  }

  // Delete item
  async deleteItem(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const item = await inventoryService.deleteItem(req.params.id);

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
    } catch (error) {
      next(error);
    }
  }

  // Get items by department
  async getItemsByDepartment(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const items = await inventoryService.getItemsByDepartment(
        req.params.departmentId
      );

      res.status(200).json({
        success: true,
        data: { items, total: items.length },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get low stock items
  async getLowStockItems(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const threshold = req.query.threshold
        ? parseInt(req.query.threshold as string)
        : 5;
      const items = await inventoryService.getLowStockItems(threshold);

      res.status(200).json({
        success: true,
        data: { items, total: items.length },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get categories
  async getCategories(
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const categories = await inventoryService.getCategories();

      res.status(200).json({
        success: true,
        data: { categories },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get statistics
  async getStatistics(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { department } = req.query;
      const statistics = await inventoryService.getStatistics(
        department as string
      );

      res.status(200).json({
        success: true,
        data: { statistics },
      });
    } catch (error) {
      next(error);
    }
  }
}

export const inventoryController = new InventoryController();
