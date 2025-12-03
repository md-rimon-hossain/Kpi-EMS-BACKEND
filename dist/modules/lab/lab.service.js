"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.labService = exports.LabService = void 0;
const lab_model_1 = require("./lab.model");
class LabService {
    // Create lab
    async createLab(labData) {
        const lab = await lab_model_1.Lab.create(labData);
        return lab.populate([
            { path: 'department', select: 'name code' },
            { path: 'labIncharge', select: 'name email' },
        ]);
    }
    // Get all labs
    async getAllLabs(filters) {
        const query = { isActive: true };
        if (filters?.department) {
            query.department = filters.department;
        }
        if (filters?.search) {
            query.$or = [
                { name: { $regex: filters.search, $options: 'i' } },
                { labCode: { $regex: filters.search, $options: 'i' } },
            ];
        }
        return lab_model_1.Lab.find(query)
            .populate([
            { path: 'department', select: 'name code' },
            { path: 'labIncharge', select: 'name email' },
        ])
            .sort({ labCode: 1 });
    }
    // Get lab by ID
    async getLabById(id) {
        return lab_model_1.Lab.findOne({ _id: id, isActive: true }).populate([
            { path: 'department', select: 'name code' },
            { path: 'labIncharge', select: 'name email role' },
        ]);
    }
    // Update lab
    async updateLab(id, updateData) {
        return lab_model_1.Lab.findOneAndUpdate({ _id: id, isActive: true }, updateData, {
            new: true,
            runValidators: true,
        }).populate([
            { path: 'department', select: 'name code' },
            { path: 'labIncharge', select: 'name email' },
        ]);
    }
    // Delete lab (soft delete)
    async deleteLab(id) {
        return lab_model_1.Lab.findOneAndUpdate({ _id: id }, { isActive: false }, { new: true });
    }
    // Get labs by department
    async getLabsByDepartment(departmentId) {
        return lab_model_1.Lab.find({ department: departmentId, isActive: true })
            .populate([
            { path: 'department', select: 'name code' },
            { path: 'labIncharge', select: 'name email' },
        ])
            .sort({ labCode: 1 });
    }
}
exports.LabService = LabService;
exports.labService = new LabService();
//# sourceMappingURL=lab.service.js.map