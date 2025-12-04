"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatbotController = exports.ChatbotController = void 0;
const chatbot_service_1 = require("./chatbot.service");
const user_model_1 = require("../user/user.model");
const vacation_model_1 = require("../vacation/vacation.model");
const inventory_model_1 = require("../inventory/inventory.model");
const loan_model_1 = require("../loan/loan.model");
class ChatbotController {
    /**
     * Send message to chatbot
     */
    async sendMessage(req, res, next) {
        try {
            const user = req.user;
            const { message, chatHistory } = req.body;
            if (!message || typeof message !== 'string') {
                res.status(400).json({
                    success: false,
                    message: 'Message is required',
                });
                return;
            }
            // Get full user details
            const fullUser = await user_model_1.User.findById(user.id)
                .select('role department vacationBalance')
                .populate('department', 'name');
            // Build context with user-specific data
            const context = {
                userId: user.id,
                userRole: fullUser?.role,
                userDepartment: fullUser?.department?.name,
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
            if (fullUser?.role &&
                [
                    'chief_instructor',
                    'general_head',
                    'principal',
                    'super_admin',
                    'registrar_head',
                ].includes(fullUser.role)) {
                const stats = await this.getDepartmentStats(fullUser.department, fullUser.role);
                context.departmentStats = stats;
            }
            // Format chat history
            const formattedHistory = Array.isArray(chatHistory)
                ? chatHistory.map((msg) => ({
                    role: msg.role === 'user' ? 'user' : 'assistant',
                    content: msg.content,
                    timestamp: msg.timestamp ? new Date(msg.timestamp) : undefined,
                }))
                : [];
            // Generate response
            const response = await chatbot_service_1.chatbotService.generateResponse(message, formattedHistory, context);
            res.status(200).json({
                success: true,
                data: {
                    response,
                    timestamp: new Date(),
                },
            });
        }
        catch (error) {
            next(error);
        }
    }
    /**
     * Get quick suggestions based on user role
     */
    async getQuickSuggestions(req, res, next) {
        try {
            const user = req.user;
            const fullUser = await user_model_1.User.findById(user.id).select('role');
            const suggestions = chatbot_service_1.chatbotService.getQuickSuggestions(fullUser?.role);
            res.status(200).json({
                success: true,
                data: {
                    suggestions,
                },
            });
        }
        catch (error) {
            next(error);
        }
    }
    /**
     * Get user context for chatbot
     */
    async getUserContext(req, res, next) {
        try {
            const user = req.user;
            const fullUser = await user_model_1.User.findById(user.id)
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
            const vacationStats = await vacation_model_1.Vacation.aggregate([
                { $match: { requestedBy: fullUser._id } },
                {
                    $group: {
                        _id: '$status',
                        count: { $sum: 1 },
                    },
                },
            ]);
            const vacationSummary = {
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
                const loans = await loan_model_1.Loan.find({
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
            if (fullUser.department &&
                [
                    'chief_instructor',
                    'general_head',
                    'principal',
                    'super_admin',
                    'registrar_head',
                ].includes(fullUser.role)) {
                departmentStats = await this.getDepartmentStats(fullUser.department, fullUser.role);
            }
            res.status(200).json({
                success: true,
                data: {
                    user: {
                        name: fullUser.name,
                        email: fullUser.email,
                        role: fullUser.role,
                        department: fullUser.department?.name,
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
        }
        catch (error) {
            next(error);
        }
    }
    /**
     * Helper: Get department statistics
     */
    async getDepartmentStats(departmentId, userRole) {
        try {
            const isAdmin = ['super_admin', 'principal', 'registrar_head'].includes(userRole);
            // Count users
            const userQuery = isAdmin ? {} : { department: departmentId };
            const totalUsers = await user_model_1.User.countDocuments(userQuery);
            // Count pending vacations
            const vacationQuery = isAdmin
                ? { status: 'pending' }
                : { status: 'pending', department: departmentId };
            const pendingVacations = await vacation_model_1.Vacation.countDocuments(vacationQuery);
            // Count inventory
            const inventoryQuery = isAdmin ? {} : { department: departmentId };
            const totalInventory = await inventory_model_1.InventoryItem.countDocuments(inventoryQuery);
            // Count active loans
            const loanQuery = isAdmin
                ? { status: { $in: ['active', 'pending'] } }
                : {};
            let activeLoans = 0;
            if (isAdmin) {
                activeLoans = await loan_model_1.Loan.countDocuments(loanQuery);
            }
            else {
                // For department heads, count loans where either source or destination lab is in their department
                const loans = await loan_model_1.Loan.find(loanQuery).populate('sourceLab destinationLab');
                activeLoans = loans.filter((loan) => {
                    const sourceLabDept = loan.sourceLab?.department?.toString();
                    const destLabDept = loan.destinationLab?.department?.toString();
                    return (sourceLabDept === departmentId.toString() ||
                        destLabDept === departmentId.toString());
                }).length;
            }
            return {
                totalUsers,
                pendingVacations,
                totalInventory,
                activeLoans,
            };
        }
        catch (error) {
            console.error('Error getting department stats:', error);
            return {};
        }
    }
}
exports.ChatbotController = ChatbotController;
exports.chatbotController = new ChatbotController();
//# sourceMappingURL=chatbot.controller.js.map