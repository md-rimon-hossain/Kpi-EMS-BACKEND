import { Request, Response, NextFunction } from 'express';
import { chatbotService, ChatMessage, ChatContext } from './chatbot.service';
import { User } from '../user/user.model';
import { Vacation } from '../vacation/vacation.model';
import { InventoryItem } from '../inventory/inventory.model';
import { Loan } from '../loan/loan.model';

export class ChatbotController {
  /**
   * Send message to chatbot
   */
  async sendMessage(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const user = (req as any).user;
      const { message, chatHistory } = req.body;

      if (!message || typeof message !== 'string') {
        res.status(400).json({
          success: false,
          message: 'Message is required',
        });
        return;
      }

      // Get full user details
      const fullUser = await User.findById(user.id)
        .select('role department vacationBalance')
        .populate('department', 'name');

      // Build context with user-specific data
      const context: ChatContext = {
        userId: user.id,
        userRole: fullUser?.role,
        userDepartment: (fullUser?.department as any)?.name,
      };

      // Add vacation balance if available
      if (fullUser?.vacationBalance !== undefined) {
        context.vacationBalance = {
          annual: fullUser.vacationBalance || 0,
          sick: 0,
          casual: 0,
        };
      }

      // Add department statistics for chief instructors and above
      if (
        fullUser?.role &&
        [
          'chief_instructor',
          'general_head',
          'principal',
          'super_admin',
          'registrar_head',
        ].includes(fullUser.role)
      ) {
        const stats = await this.getDepartmentStats(
          fullUser.department as any,
          fullUser.role
        );
        context.departmentStats = stats;
      }

      // Format chat history
      const formattedHistory: ChatMessage[] = Array.isArray(chatHistory)
        ? chatHistory.map((msg: any) => ({
            role: msg.role === 'user' ? 'user' : 'assistant',
            content: msg.content,
            timestamp: msg.timestamp ? new Date(msg.timestamp) : undefined,
          }))
        : [];

      // Generate response
      const response = await chatbotService.generateResponse(
        message,
        formattedHistory,
        context
      );

      res.status(200).json({
        success: true,
        data: {
          response,
          timestamp: new Date(),
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get quick suggestions based on user role
   */
  async getQuickSuggestions(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const user = (req as any).user;

      const fullUser = await User.findById(user.id).select('role');
      const suggestions = chatbotService.getQuickSuggestions(fullUser?.role);

      res.status(200).json({
        success: true,
        data: {
          suggestions,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user context for chatbot
   */
  async getUserContext(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const user = (req as any).user;

      const fullUser = await User.findById(user.id)
        .select('name email role department vacationBalance')
        .populate('department', 'name code');

      if (!fullUser) {
        res.status(404).json({
          success: false,
          message: 'User not found',
        });
        return;
      }

      // Get vacation statistics
      const vacationStats = await Vacation.aggregate([
        { $match: { requestedBy: fullUser._id } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]);

      const vacationSummary: Record<string, number> = {
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
      };

      vacationStats.forEach((stat) => {
        vacationSummary[stat._id] = stat.count;
        vacationSummary.total += stat.count;
      });

      // Get loan statistics for chief/craft instructors
      let loanStats;
      if (['chief_instructor', 'craft_instructor'].includes(fullUser.role)) {
        const loans = await Loan.find({
          requestedBy: fullUser._id,
          isActive: true,
        });
        loanStats = {
          total: loans.length,
          active: loans.filter((l) => l.status === 'active').length,
          pending: loans.filter((l) => l.status === 'pending').length,
          overdue: loans.filter((l) => l.status === 'overdue').length,
        };
      }

      // Get department stats for managers
      let departmentStats;
      if (
        fullUser.department &&
        [
          'chief_instructor',
          'general_head',
          'principal',
          'super_admin',
          'registrar_head',
        ].includes(fullUser.role)
      ) {
        departmentStats = await this.getDepartmentStats(
          fullUser.department as any,
          fullUser.role
        );
      }

      res.status(200).json({
        success: true,
        data: {
          user: {
            name: fullUser.name,
            email: fullUser.email,
            role: fullUser.role,
            department: (fullUser.department as any)?.name,
          },
          vacationBalance: fullUser.vacationBalance || {
            annual: 20,
            sick: 14,
            casual: 10,
          },
          vacationStats: vacationSummary,
          loanStats,
          departmentStats,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Helper: Get department statistics
   */
  private async getDepartmentStats(
    departmentId: any,
    userRole: string
  ): Promise<any> {
    try {
      const isAdmin = ['super_admin', 'principal', 'registrar_head'].includes(
        userRole
      );

      // Count users
      const userQuery = isAdmin ? {} : { department: departmentId };
      const totalUsers = await User.countDocuments(userQuery);

      // Count pending vacations
      const vacationQuery = isAdmin
        ? { status: 'pending' }
        : { status: 'pending', department: departmentId };
      const pendingVacations = await Vacation.countDocuments(vacationQuery);

      // Count inventory
      const inventoryQuery = isAdmin ? {} : { department: departmentId };
      const totalInventory = await InventoryItem.countDocuments(inventoryQuery);

      // Count active loans
      const loanQuery = isAdmin
        ? { status: { $in: ['active', 'pending'] } }
        : {};
      let activeLoans = 0;

      if (isAdmin) {
        activeLoans = await Loan.countDocuments(loanQuery);
      } else {
        // For department heads, count loans where either source or destination lab is in their department
        const loans = await Loan.find(loanQuery).populate(
          'sourceLab destinationLab'
        );
        activeLoans = loans.filter((loan: any) => {
          const sourceLabDept = loan.sourceLab?.department?.toString();
          const destLabDept = loan.destinationLab?.department?.toString();
          return (
            sourceLabDept === departmentId.toString() ||
            destLabDept === departmentId.toString()
          );
        }).length;
      }

      return {
        totalUsers,
        pendingVacations,
        totalInventory,
        activeLoans,
      };
    } catch (error) {
      console.error('Error getting department stats:', error);
      return {};
    }
  }
}

export const chatbotController = new ChatbotController();
