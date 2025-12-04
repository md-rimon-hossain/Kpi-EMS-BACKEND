import { Request, Response, NextFunction } from 'express';
import { inventoryService } from './inventory.service';
import { AppError } from '../../middlewares/errorHandler';
import { User } from '../user/user.model';

export class InventoryController {
  // Create inventory item
  async createItem(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const imageBuffer = req.file?.buffer;
      const user = (req as any).user;

      // Parse FormData fields (they come as strings)
      const itemData: any = {
        itemName: req.body.itemName,
        quantity: parseInt(req.body.quantity, 10),
        condition: req.body.condition,
        status: req.body.status || 'available',
        description: req.body.description,
        lab: req.body.lab, // Lab is required
      };

      // Validate lab is provided
      if (!itemData.lab) {
        throw new AppError('Lab is required', 400);
      }

      // Role-based department and lab selection
      // Chief Instructor, General Head, and Craft Instructor can only create for their department
      if (
        user.role === 'chief_instructor' ||
        user.role === 'general_head' ||
        user.role === 'craft_instructor'
      ) {
        // Fetch user's department from database since req.user doesn't include it
        const fullUser = await User.findById(user.id).select('department');

        if (!fullUser || !fullUser.department) {
          throw new AppError(
            'User must be assigned to a department to create inventory items',
            400
          );
        }

        itemData.department = fullUser.department.toString();

        // Verify the selected lab belongs to user's department
        const Lab = (await import('../lab/lab.model')).Lab;
        const lab = await Lab.findById(itemData.lab).select('department');
        if (!lab || lab.department.toString() !== itemData.department) {
          throw new AppError(
            'You can only add inventory to labs in your department',
            403
          );
        }
      } else {
        // Admin, Registrar Head, and others can choose any department
        itemData.department = req.body.department;

        if (!itemData.department) {
          throw new AppError('Department is required', 400);
        }

        // Verify the selected lab belongs to the selected department
        const Lab = (await import('../lab/lab.model')).Lab;
        const lab = await Lab.findById(itemData.lab).select('department');
        if (!lab || lab.department.toString() !== itemData.department) {
          throw new AppError(
            'Selected lab does not belong to the selected department',
            400
          );
        }
      }

      const item = await inventoryService.createItem(itemData, imageBuffer);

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
      const user = (req as any).user;
      let { department, lab, category, condition, status, search } = req.query;

      // Chief Instructor, General Head, and Craft Instructor can only see their department's inventory
      if (
        user &&
        (user.role === 'chief_instructor' ||
          user.role === 'general_head' ||
          user.role === 'craft_instructor')
      ) {
        const fullUser = await User.findById(user.id).select('department');
        console.log('🔍 Fetching inventory for role:', user.role);
        console.log('👤 Full user department:', fullUser?.department);

        if (fullUser && fullUser.department) {
          // Extract the _id whether it's populated or not
          department =
            typeof fullUser.department === 'object' && fullUser.department._id
              ? fullUser.department._id.toString()
              : fullUser.department.toString();
          console.log('✅ Department filter applied:', department);
        } else {
          console.log('⚠️ No department found for user:', user.id);
        }
      }

      const items = await inventoryService.getAllItems({
        department,
        lab,
        category,
        condition,
        status,
        search,
      });

      console.log('📦 Inventory items returned:', items.length);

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
      const imageBuffer = req.file?.buffer;

      // Parse FormData fields (they come as strings)
      const updateData: any = {};
      if (req.body.itemName) updateData.itemName = req.body.itemName;
      if (req.body.quantity)
        updateData.quantity = parseInt(req.body.quantity, 10);
      if (req.body.condition) updateData.condition = req.body.condition;
      if (req.body.status) updateData.status = req.body.status;
      if (req.body.department) updateData.department = req.body.department;
      if (req.body.description !== undefined)
        updateData.description = req.body.description;

      const item = await inventoryService.updateItem(
        req.params.id,
        updateData,
        imageBuffer
      );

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

  // Get dashboard statistics
  async getDashboardStats(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const user = (req as any).user;
      let departmentId: string | undefined;

      // Chief Instructor, General Head, and Craft Instructor can only see their department
      if (
        user.role === 'chief_instructor' ||
        user.role === 'general_head' ||
        user.role === 'craft_instructor'
      ) {
        // Fetch user's department from database since req.user doesn't include it
        const fullUser = await User.findById(user.id).select('department');
        if (fullUser && fullUser.department) {
          departmentId = fullUser.department.toString();
        }
      } else if (req.query.department) {
        departmentId = req.query.department as string;
      }

      const stats = await inventoryService.getDashboardStats(departmentId);

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const inventoryController = new InventoryController();
