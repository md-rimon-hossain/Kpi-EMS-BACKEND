"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.labController = exports.LabController = void 0;
const lab_service_1 = require("./lab.service");
class LabController {
    // Create lab
    async createLab(req, res, next) {
        try {
            const lab = await lab_service_1.labService.createLab(req.body);
            res.status(201).json({
                success: true,
                message: 'Lab created successfully',
                data: { lab },
            });
        }
        catch (error) {
            next(error);
        }
    }
    // Get all labs
    async getAllLabs(req, res, next) {
        try {
            const { department, search } = req.query;
            const labs = await lab_service_1.labService.getAllLabs({ department, search });
            res.status(200).json({
                success: true,
                data: { labs, total: labs.length },
            });
        }
        catch (error) {
            next(error);
        }
    }
    // Get lab by ID
    async getLabById(req, res, next) {
        try {
            const lab = await lab_service_1.labService.getLabById(req.params.id);
            if (!lab) {
                res.status(404).json({
                    success: false,
                    message: 'Lab not found',
                });
                return;
            }
            res.status(200).json({
                success: true,
                data: { lab },
            });
        }
        catch (error) {
            next(error);
        }
    }
    // Update lab
    async updateLab(req, res, next) {
        try {
            const lab = await lab_service_1.labService.updateLab(req.params.id, req.body);
            if (!lab) {
                res.status(404).json({
                    success: false,
                    message: 'Lab not found',
                });
                return;
            }
            res.status(200).json({
                success: true,
                message: 'Lab updated successfully',
                data: { lab },
            });
        }
        catch (error) {
            next(error);
        }
    }
    // Delete lab
    async deleteLab(req, res, next) {
        try {
            const lab = await lab_service_1.labService.deleteLab(req.params.id);
            if (!lab) {
                res.status(404).json({
                    success: false,
                    message: 'Lab not found',
                });
                return;
            }
            res.status(200).json({
                success: true,
                message: 'Lab deleted successfully',
            });
        }
        catch (error) {
            next(error);
        }
    }
    // Get labs by department
    async getLabsByDepartment(req, res, next) {
        try {
            const labs = await lab_service_1.labService.getLabsByDepartment(req.params.departmentId);
            res.status(200).json({
                success: true,
                data: { labs, total: labs.length },
            });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.LabController = LabController;
exports.labController = new LabController();
//# sourceMappingURL=lab.controller.js.map