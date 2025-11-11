import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import { VacationService } from './vacation.service';
import { AppError } from '../../middlewares/errorHandler';
import { VacationStatus } from './vacation.model';

const vacationService = new VacationService();

export class VacationController {
  async applyVacation(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const vacation = await vacationService.applyVacation({
        ...req.body,
        employeeId: req.user!.id,
      });

      res.status(201).json({
        success: true,
        message: 'Vacation application submitted successfully',
        data: { vacation },
      });
    } catch (error) {
      next(error);
    }
  }

  async reviewByChief(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { status, remarks } = req.body;
      if (!status) {
        throw new AppError('Status is required', 400);
      }

      const vacation = await vacationService.reviewVacationByChief(
        req.params.id,
        req.user!.id,
        status,
        remarks
      );

      res.json({
        success: true,
        message: 'Vacation reviewed successfully',
        data: { vacation },
      });
    } catch (error) {
      next(error);
    }
  }

  async reviewByPrincipal(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { status, remarks } = req.body;
      if (!status) {
        throw new AppError('Status is required', 400);
      }

      const vacation = await vacationService.reviewVacationByPrincipal(
        req.params.id,
        req.user!.id,
        status,
        remarks
      );

      res.json({
        success: true,
        message: 'Vacation reviewed successfully',
        data: { vacation },
      });
    } catch (error) {
      next(error);
    }
  }

  async getVacationById(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const vacation = await vacationService.getVacationById(req.params.id);

      // Check if user is the owner or has permission to view all vacations
      const userId = req.user!.id;
      const isOwner = vacation.employee._id.toString() === userId;
      const hasViewAllPermission =
        req.user!.role &&
        ['super_admin', 'principal', 'chief_instructor'].includes(
          req.user!.role
        );

      if (!isOwner && !hasViewAllPermission) {
        res.status(403).json({
          success: false,
          message:
            'Access denied: You can only view your own vacation requests',
        });
        return;
      }

      res.json({
        success: true,
        data: { vacation },
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllVacations(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { status, department, employee } = req.query;
      const vacations = await vacationService.getAllVacations({
        status: status as VacationStatus,
        department: department as string,
        employee: employee as string,
      });

      res.json({
        success: true,
        count: vacations.length,
        data: { vacations },
      });
    } catch (error) {
      next(error);
    }
  }

  async getMyVacations(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const vacations = await vacationService.getVacationsByEmployee(
        req.user!.id
      );
      res.json({
        success: true,
        count: vacations.length,
        data: { vacations },
      });
    } catch (error) {
      next(error);
    }
  }

  async getVacationsByDepartment(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const vacations = await vacationService.getVacationsByDepartment(
        req.params.departmentId
      );
      res.json({
        success: true,
        count: vacations.length,
        data: { vacations },
      });
    } catch (error) {
      next(error);
    }
  }

  async getPendingForChief(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const vacations = await vacationService.getPendingVacationsForChief(
        req.user!.id
      );
      res.json({
        success: true,
        count: vacations.length,
        data: { vacations },
      });
    } catch (error) {
      next(error);
    }
  }

  async getPendingForPrincipal(
    _req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const vacations = await vacationService.getPendingVacationsForPrincipal();
      res.json({
        success: true,
        count: vacations.length,
        data: { vacations },
      });
    } catch (error) {
      next(error);
    }
  }

  async getVacationSummary(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = req.params.userId || req.user!.id;
      const summary = await vacationService.getVacationSummary(userId);
      res.json({
        success: true,
        data: { summary },
      });
    } catch (error) {
      next(error);
    }
  }

  async checkRewardEligibility(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const userId = req.params.userId || req.user!.id;
      const result = await vacationService.checkRewardEligibility(userId);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getStatistics(
    _req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const statistics = await vacationService.getVacationStatistics();
      res.json({
        success: true,
        data: { statistics },
      });
    } catch (error) {
      next(error);
    }
  }

  async downloadPDF(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const vacationId = req.params.id;
      const userId = req.user!.id;

      // Get vacation details with populated fields
      const vacation = await vacationService.getVacationByIdForPDF(vacationId);

      // Check if user has permission to download (only approved vacations and own requests)
      if (vacation.status !== VacationStatus.APPROVED) {
        throw new AppError(
          'PDF can only be downloaded for approved vacations',
          403
        );
      }

      // Allow employee or admins to download
      const isOwner = vacation.employee._id.toString() === userId;
      const isAdmin = ['super_admin', 'principal', 'general_shakha'].includes(
        req.user!.role
      );

      if (!isOwner && !isAdmin) {
        throw new AppError(
          'You do not have permission to download this vacation approval',
          403
        );
      }

      // Import PDF service dynamically
      const { VacationPDFService } = await import('../../utils/pdf.util');

      // Generate and send PDF
      VacationPDFService.generateApprovalLetter(vacation, res);
    } catch (error) {
      next(error);
    }
  }
}
