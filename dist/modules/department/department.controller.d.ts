import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middlewares/auth.middleware';
export declare class DepartmentController {
    createDepartment(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    getAllDepartments(_req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    getDepartmentById(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    updateDepartment(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
    deleteDepartment(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
}
//# sourceMappingURL=department.controller.d.ts.map