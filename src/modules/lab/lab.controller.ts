import { Request, Response, NextFunction } from 'express';
import { labService } from './lab.service';

export class LabController {
  // Create lab
  async createLab(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const lab = await labService.createLab(req.body);

      res.status(201).json({
        success: true,
        message: 'Lab created successfully',
        data: { lab },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get all labs
  async getAllLabs(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { department, search } = req.query;
      const labs = await labService.getAllLabs({ department, search });

      res.status(200).json({
        success: true,
        data: { labs, total: labs.length },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get lab by ID
  async getLabById(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const lab = await labService.getLabById(req.params.id);

      if (!lab) {
        res.status(404).json({
          success: false,
          message: 'Lab not found',
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: { lab },
      });
    } catch (error) {
      next(error);
    }
  }

  // Update lab
  async updateLab(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const lab = await labService.updateLab(req.params.id, req.body);

      if (!lab) {
        res.status(404).json({
          success: false,
          message: 'Lab not found',
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Lab updated successfully',
        data: { lab },
      });
    } catch (error) {
      next(error);
    }
  }

  // Delete lab
  async deleteLab(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const lab = await labService.deleteLab(req.params.id);

      if (!lab) {
        res.status(404).json({
          success: false,
          message: 'Lab not found',
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Lab deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  // Get labs by department
  async getLabsByDepartment(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const labs = await labService.getLabsByDepartment(
        req.params.departmentId
      );

      res.status(200).json({
        success: true,
        data: { labs, total: labs.length },
      });
    } catch (error) {
      next(error);
    }
  }
}

export const labController = new LabController();
