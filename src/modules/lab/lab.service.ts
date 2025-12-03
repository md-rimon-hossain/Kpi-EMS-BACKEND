import { Lab, ILab } from './lab.model';

export class LabService {
  // Create lab
  async createLab(labData: Partial<ILab>): Promise<ILab> {
    const lab = await Lab.create(labData);
    return lab.populate([
      { path: 'department', select: 'name code' },
      { path: 'labIncharge', select: 'name email' },
    ]);
  }

  // Get all labs
  async getAllLabs(filters?: any): Promise<ILab[]> {
    const query: any = { isActive: true };

    if (filters?.department) {
      query.department = filters.department;
    }
    if (filters?.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: 'i' } },
        { labCode: { $regex: filters.search, $options: 'i' } },
      ];
    }

    return Lab.find(query)
      .populate([
        { path: 'department', select: 'name code' },
        { path: 'labIncharge', select: 'name email' },
      ])
      .sort({ labCode: 1 });
  }

  // Get lab by ID
  async getLabById(id: string): Promise<ILab | null> {
    return Lab.findOne({ _id: id, isActive: true }).populate([
      { path: 'department', select: 'name code' },
      { path: 'labIncharge', select: 'name email role' },
    ]);
  }

  // Update lab
  async updateLab(id: string, updateData: Partial<ILab>): Promise<ILab | null> {
    return Lab.findOneAndUpdate({ _id: id, isActive: true }, updateData, {
      new: true,
      runValidators: true,
    }).populate([
      { path: 'department', select: 'name code' },
      { path: 'labIncharge', select: 'name email' },
    ]);
  }

  // Delete lab (soft delete)
  async deleteLab(id: string): Promise<ILab | null> {
    return Lab.findOneAndUpdate(
      { _id: id },
      { isActive: false },
      { new: true }
    );
  }

  // Get labs by department
  async getLabsByDepartment(departmentId: string): Promise<ILab[]> {
    return Lab.find({ department: departmentId, isActive: true })
      .populate([
        { path: 'department', select: 'name code' },
        { path: 'labIncharge', select: 'name email' },
      ])
      .sort({ labCode: 1 });
  }
}

export const labService = new LabService();
