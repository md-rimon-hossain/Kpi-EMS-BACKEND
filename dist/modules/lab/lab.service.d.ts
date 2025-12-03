import { ILab } from './lab.model';
export declare class LabService {
    createLab(labData: Partial<ILab>): Promise<ILab>;
    getAllLabs(filters?: any): Promise<ILab[]>;
    getLabById(id: string): Promise<ILab | null>;
    updateLab(id: string, updateData: Partial<ILab>): Promise<ILab | null>;
    deleteLab(id: string): Promise<ILab | null>;
    getLabsByDepartment(departmentId: string): Promise<ILab[]>;
}
export declare const labService: LabService;
//# sourceMappingURL=lab.service.d.ts.map