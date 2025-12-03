import { Request, Response, NextFunction } from 'express';
export declare class InventoryController {
    createItem(req: Request, res: Response, next: NextFunction): Promise<void>;
    getAllItems(req: Request, res: Response, next: NextFunction): Promise<void>;
    getItemById(req: Request, res: Response, next: NextFunction): Promise<void>;
    updateItem(req: Request, res: Response, next: NextFunction): Promise<void>;
    deleteItem(req: Request, res: Response, next: NextFunction): Promise<void>;
    getItemsByDepartment(req: Request, res: Response, next: NextFunction): Promise<void>;
    getLowStockItems(req: Request, res: Response, next: NextFunction): Promise<void>;
    getStatistics(req: Request, res: Response, next: NextFunction): Promise<void>;
    getDashboardStats(req: Request, res: Response, next: NextFunction): Promise<void>;
}
export declare const inventoryController: InventoryController;
//# sourceMappingURL=inventory.controller.d.ts.map