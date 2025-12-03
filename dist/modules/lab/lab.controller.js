"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
            const user = req.user;
            let { department, search } = req.query;
            // Chief Instructor, General Head, and Craft Instructor can only see their department's labs
            if (user &&
                (user.role === 'chief_instructor' ||
                    user.role === 'general_head' ||
                    user.role === 'craft_instructor')) {
                const User = (await Promise.resolve().then(() => __importStar(require('../user/user.model')))).User;
                const fullUser = await User.findById(user.id).select('department');
                if (fullUser && fullUser.department) {
                    department = fullUser.department.toString();
                }
            }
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