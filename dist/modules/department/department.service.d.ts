import { IDepartment } from './department.model';
export declare class DepartmentService {
    createDepartment(data: {
        name: string;
        code: string;
        chiefInstructor?: string;
        description?: string;
    }): Promise<IDepartment>;
    getAllDepartments(): Promise<IDepartment[]>;
    getDepartmentById(id: string): Promise<IDepartment>;
    updateDepartment(id: string, data: {
        name?: string;
        code?: string;
        chiefInstructor?: string;
        description?: string;
        isActive?: boolean;
    }): Promise<IDepartment>;
    deleteDepartment(id: string): Promise<void>;
    assignChiefInstructor(departmentId: string, chiefInstructorId: string): Promise<IDepartment>;
}
//# sourceMappingURL=department.service.d.ts.map