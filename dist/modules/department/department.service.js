"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DepartmentService = void 0;
const department_model_1 = require("./department.model");
const user_model_1 = require("../user/user.model");
const errorHandler_1 = require("../../middlewares/errorHandler");
class DepartmentService {
    async createDepartment(data) {
        if (data.chiefInstructor) {
            const chief = await user_model_1.User.findById(data.chiefInstructor);
            if (!chief || chief.role !== user_model_1.UserRole.CHIEF_INSTRUCTOR) {
                throw new errorHandler_1.AppError('Invalid chief instructor', 400);
            }
        }
        const department = await department_model_1.Department.create(data);
        return department;
    }
    async getAllDepartments() {
        const departments = await department_model_1.Department.find({ isActive: true })
            .populate('chiefInstructor', 'name email phone')
            .sort({ name: 1 });
        return departments;
    }
    async getDepartmentById(id) {
        const department = await department_model_1.Department.findById(id).populate('chiefInstructor', 'name email phone');
        if (!department) {
            throw new errorHandler_1.AppError('Department not found', 404);
        }
        return department;
    }
    async updateDepartment(id, data) {
        if (data.chiefInstructor) {
            const chief = await user_model_1.User.findById(data.chiefInstructor);
            if (!chief || chief.role !== user_model_1.UserRole.CHIEF_INSTRUCTOR) {
                throw new errorHandler_1.AppError('Invalid chief instructor', 400);
            }
        }
        const department = await department_model_1.Department.findByIdAndUpdate(id, data, {
            new: true,
            runValidators: true,
        }).populate('chiefInstructor', 'name email phone');
        if (!department) {
            throw new errorHandler_1.AppError('Department not found', 404);
        }
        return department;
    }
    async deleteDepartment(id) {
        const department = await department_model_1.Department.findByIdAndDelete(id);
        if (!department) {
            throw new errorHandler_1.AppError('Department not found', 404);
        }
    }
    async assignChiefInstructor(departmentId, chiefInstructorId) {
        const chief = await user_model_1.User.findById(chiefInstructorId);
        if (!chief || chief.role !== user_model_1.UserRole.CHIEF_INSTRUCTOR) {
            throw new errorHandler_1.AppError('Invalid chief instructor', 400);
        }
        const department = await department_model_1.Department.findByIdAndUpdate(departmentId, { chiefInstructor: chiefInstructorId }, { new: true }).populate('chiefInstructor', 'name email phone');
        if (!department) {
            throw new errorHandler_1.AppError('Department not found', 404);
        }
        return department;
    }
}
exports.DepartmentService = DepartmentService;
//# sourceMappingURL=department.service.js.map