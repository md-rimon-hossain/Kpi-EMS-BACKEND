import { Request, Response, NextFunction } from 'express';
export declare class LabController {
    createLab(req: Request, res: Response, next: NextFunction): Promise<void>;
    getAllLabs(req: Request, res: Response, next: NextFunction): Promise<void>;
    getLabById(req: Request, res: Response, next: NextFunction): Promise<void>;
    updateLab(req: Request, res: Response, next: NextFunction): Promise<void>;
    deleteLab(req: Request, res: Response, next: NextFunction): Promise<void>;
    getLabsByDepartment(req: Request, res: Response, next: NextFunction): Promise<void>;
}
export declare const labController: LabController;
//# sourceMappingURL=lab.controller.d.ts.map