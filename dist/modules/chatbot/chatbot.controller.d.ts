import { Request, Response, NextFunction } from 'express';
export declare class ChatbotController {
    /**
     * Send message to chatbot
     */
    sendMessage(req: Request, res: Response, next: NextFunction): Promise<void>;
    /**
     * Get quick suggestions based on user role
     */
    getQuickSuggestions(req: Request, res: Response, next: NextFunction): Promise<void>;
    /**
     * Get user context for chatbot
     */
    getUserContext(req: Request, res: Response, next: NextFunction): Promise<void>;
    /**
     * Helper: Get department statistics
     */
    private getDepartmentStats;
}
export declare const chatbotController: ChatbotController;
//# sourceMappingURL=chatbot.controller.d.ts.map