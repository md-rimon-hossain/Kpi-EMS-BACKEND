export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
    timestamp?: Date;
}
export interface ChatContext {
    userId?: string;
    userRole?: string;
    userDepartment?: string;
    vacationBalance?: {
        annual: number;
        sick: number;
        casual: number;
    };
    departmentStats?: {
        totalUsers?: number;
        pendingVacations?: number;
        totalInventory?: number;
        activeLoans?: number;
    };
}
declare class ChatbotService {
    constructor();
    /**
     * Generate chat response with context
     */
    generateResponse(message: string, chatHistory: ChatMessage[], context: ChatContext): Promise<string>;
    /**
     * Build enhanced context with user-specific data
     */
    private buildEnhancedContext;
    /**
     * Generate quick response suggestions
     */
    getQuickSuggestions(userRole?: string): string[];
}
export declare const chatbotService: ChatbotService;
export {};
//# sourceMappingURL=chatbot.service.d.ts.map