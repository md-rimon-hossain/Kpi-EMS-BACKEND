import { Department, IDepartment } from './department.model';
import { User, UserRole } from '../user/user.model';
import { AppError } from '../../middlewares/errorHandler';

export class DepartmentService {
  async createDepartment(data: {
    name: string;
    code: string;
    chiefInstructor?: string;
    description?: string;
  }): Promise<IDepartment> {
    if (data.chiefInstructor) {
      const chief = await User.findById(data.chiefInstructor);
      if (!chief || chief.role !== UserRole.CHIEF_INSTRUCTOR) {
        throw new AppError('Invalid chief instructor', 400);
      }
    }

    const department = await Department.create(data);
    return department;
  }

  async getAllDepartments(): Promise<IDepartment[]> {
    const departments = await Department.find({ isActive: true })
      .populate('chiefInstructor', 'name email phone')
      .sort({ name: 1 });
    return departments;
  }

  async getDepartmentById(id: string): Promise<IDepartment> {
    const department = await Department.findById(id).populate(
      'chiefInstructor',
      'name email phone'
    );

    if (!department) {
      throw new AppError('Department not found', 404);
    }

    return department;
  }

  async updateDepartment(
    id: string,
    data: {
      name?: string;
      code?: string;
      chiefInstructor?: string;
      description?: string;
      isActive?: boolean;
    }
  ): Promise<IDepartment> {
    if (data.chiefInstructor) {
      const chief = await User.findById(data.chiefInstructor);
      if (!chief || chief.role !== UserRole.CHIEF_INSTRUCTOR) {
        throw new AppError('Invalid chief instructor', 400);
      }
    }

    const department = await Department.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    }).populate('chiefInstructor', 'name email phone');

    if (!department) {
      throw new AppError('Department not found', 404);
    }

    return department;
  }

  async deleteDepartment(id: string): Promise<void> {
    const department = await Department.findByIdAndDelete(id);
    if (!department) {
      throw new AppError('Department not found', 404);
    }
  }

  async assignChiefInstructor(
    departmentId: string,
    chiefInstructorId: string
  ): Promise<IDepartment> {
    const chief = await User.findById(chiefInstructorId);
    if (!chief || chief.role !== UserRole.CHIEF_INSTRUCTOR) {
      throw new AppError('Invalid chief instructor', 400);
    }

    const department = await Department.findByIdAndUpdate(
      departmentId,
      { chiefInstructor: chiefInstructorId },
      { new: true }
    ).populate('chiefInstructor', 'name email phone');

    if (!department) {
      throw new AppError('Department not found', 404);
    }

    return department;
  }
}
