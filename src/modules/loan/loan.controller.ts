import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
import { loanService } from './loan.service';
import { AppError } from '../../middlewares/errorHandler';

export class LoanController {
  // Create loan request
  async createLoan(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const user = req.user;

      // Only Chief Instructors and Craft Instructors can request loans
      if (
        user &&
        user.role !== 'chief_instructor' &&
        user.role !== 'craft_instructor'
      ) {
        throw new AppError(
          'Only Chief Instructors and Craft Instructors can request inventory loans',
          403
        );
      }

      // Validate required fields
      if (!req.body.sourceLab) {
        throw new AppError(
          'Source lab (lab that has the item) is required',
          400
        );
      }
      if (!req.body.destinationLab) {
        throw new AppError(
          'Destination lab (lab that needs the item) is required',
          400
        );
      }

      // Verify the inventory item belongs to the source lab
      const InventoryItem = (await import('../inventory/inventory.model'))
        .InventoryItem;
      const item = await InventoryItem.findById(req.body.inventoryItem).select(
        'lab'
      );
      if (!item) {
        throw new AppError('Inventory item not found', 404);
      }
      if (item.lab.toString() !== req.body.sourceLab) {
        throw new AppError(
          'Selected item does not belong to the source lab',
          400
        );
      }

      const loan = await loanService.createLoan({
        ...req.body,
        requestedBy: req.user!.id,
      });

      res.status(201).json({
        success: true,
        message: 'Loan request created successfully',
        data: { loan },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get all loans
  async getAllLoans(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const user = (req as any).user;
      let { sourceLab, destinationLab, status, requestedBy, inventoryItem } =
        req.query;
      let departmentFilter: string | undefined;

      // Chief Instructor, General Head, and Craft Instructor can only see their department's loans
      if (
        user &&
        (user.role === 'chief_instructor' ||
          user.role === 'general_head' ||
          user.role === 'craft_instructor')
      ) {
        const User = (await import('../user/user.model')).User;
        const fullUser = await User.findById(user.id).select('department');
        if (fullUser && fullUser.department) {
          departmentFilter = fullUser.department.toString();
        }
      }

      const loans = await loanService.getAllLoans({
        sourceLab,
        destinationLab,
        status,
        requestedBy,
        inventoryItem,
        department: departmentFilter,
      });

      res.status(200).json({
        success: true,
        data: { loans, total: loans.length },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get loan by ID
  async getLoanById(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const loan = await loanService.getLoanById(req.params.id);

      if (!loan) {
        res.status(404).json({
          success: false,
          message: 'Loan not found',
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: { loan },
      });
    } catch (error) {
      next(error);
    }
  }

  // Approve loan
  async approveLoan(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const loan = await loanService.approveLoan(req.params.id, req.user!.id);

      res.status(200).json({
        success: true,
        message: 'Loan approved successfully',
        data: { loan },
      });
    } catch (error) {
      next(error);
    }
  }

  // Reject loan
  async rejectLoan(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const loan = await loanService.rejectLoan(req.params.id);

      res.status(200).json({
        success: true,
        message: 'Loan rejected successfully',
        data: { loan },
      });
    } catch (error) {
      next(error);
    }
  }

  // Return loan
  async returnLoan(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const loan = await loanService.returnLoan(req.params.id, req.body);

      res.status(200).json({
        success: true,
        message: 'Loan returned successfully',
        data: { loan },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get loans by lab
  async getLoansByLab(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const loans = await loanService.getLoansByLab(req.params.labId);

      res.status(200).json({
        success: true,
        data: { loans, total: loans.length },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get my active loans
  async getMyActiveLoans(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const loans = await loanService.getActiveLoansByUser(req.user!.id);

      res.status(200).json({
        success: true,
        data: { loans, total: loans.length },
      });
    } catch (error) {
      next(error);
    }
  }

  // Get my loan history (all loans)
  async getMyLoanHistory(
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const loans = await loanService.getAllLoansByUser(req.user!.id);

      res.status(200).json({
        success: true,
        data: { loans, total: loans.length },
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
      const { lab } = req.query;
      const statistics = await loanService.getStatistics(lab as string);

      res.status(200).json({
        success: true,
        data: { statistics },
      });
    } catch (error) {
      next(error);
    }
  }
}

export const loanController = new LoanController();
