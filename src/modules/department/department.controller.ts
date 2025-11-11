import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import { DepartmentService } from './department.service';

const departmentService = new DepartmentService();

export class DepartmentController {
  async createDepartment(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const department = await departmentService.createDepartment(req.body);
      res.status(201).json({
        success: true,
        message: 'Department created successfully',
        data: { department },
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllDepartments(
    _req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const departments = await departmentService.getAllDepartments();
      res.json({
        success: true,
        count: departments.length,
        data: { departments },
      });
    } catch (error) {
      next(error);
    }
  }

  async getDepartmentById(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const department = await departmentService.getDepartmentById(
        req.params.id
      );
      res.json({
        success: true,
        data: { department },
      });
    } catch (error) {
      next(error);
    }
  }

  async updateDepartment(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const department = await departmentService.updateDepartment(
        req.params.id,
        req.body
      );
      res.json({
        success: true,
        message: 'Department updated successfully',
        data: { department },
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteDepartment(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      await departmentService.deleteDepartment(req.params.id);
      res.json({
        success: true,
        message: 'Department deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}
