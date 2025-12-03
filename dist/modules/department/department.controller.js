"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DepartmentController = void 0;
const department_service_1 = require("./department.service");
const departmentService = new department_service_1.DepartmentService();
class DepartmentController {
    async createDepartment(req, res, next) {
        try {
            const department = await departmentService.createDepartment(req.body);
            res.status(201).json({
                success: true,
                message: 'Department created successfully',
                data: { department },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async getAllDepartments(_req, res, next) {
        try {
            const departments = await departmentService.getAllDepartments();
            res.json({
                success: true,
                count: departments.length,
                data: { departments },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async getDepartmentById(req, res, next) {
        try {
            const department = await departmentService.getDepartmentById(req.params.id);
            res.json({
                success: true,
                data: { department },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async updateDepartment(req, res, next) {
        try {
            const department = await departmentService.updateDepartment(req.params.id, req.body);
            res.json({
                success: true,
                message: 'Department updated successfully',
                data: { department },
            });
        }
        catch (error) {
            next(error);
        }
    }
    async deleteDepartment(req, res, next) {
        try {
            await departmentService.deleteDepartment(req.params.id);
            res.json({
                success: true,
                message: 'Department deleted successfully',
            });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.DepartmentController = DepartmentController;
//# sourceMappingURL=department.controller.js.map