import { InventoryItem, IInventoryItem, ItemStatus } from './inventory.model';
import { CloudinaryUtil } from '../../utils/cloudinary.util';

export class InventoryService {
  // Create inventory item
  async createItem(
    itemData: Partial<IInventoryItem>,
    imageBuffer?: Buffer
  ): Promise<IInventoryItem> {
    let imageUrl: string | undefined;
    let imagePublicId: string | undefined;

    // Upload image to Cloudinary if provided
    if (imageBuffer) {
      const uploadResult = await CloudinaryUtil.uploadImage(
        imageBuffer,
        'inventory'
      );
      imageUrl = uploadResult.url;
      imagePublicId = uploadResult.publicId;
    }

    const item = await InventoryItem.create({
      itemName: itemData.itemName,
      quantity: itemData.quantity,
      availableQuantity: itemData.quantity, // Initially same as quantity
      condition: itemData.condition,
      status: itemData.status || 'available',
      department: itemData.department,
      lab: itemData.lab,
      description: itemData.description,
      image: imageUrl,
      imagePublicId: imagePublicId,
    });

    return item.populate([
      { path: 'department', select: 'name code' },
      { path: 'lab', select: 'name labCode' },
    ]);
  }

  // Get all items
  async getAllItems(filters?: any): Promise<IInventoryItem[]> {
    const query: any = { isActive: true };

    if (filters?.department) {
      query.department = filters.department;
    }
    if (filters?.lab) {
      query.lab = filters.lab;
    }
    if (filters?.status) {
      query.status = filters.status;
    }
    if (filters?.condition) {
      query.condition = filters.condition;
    }
    if (filters?.search) {
      query.$or = [
        { itemName: { $regex: filters.search, $options: 'i' } },
        { name: { $regex: filters.search, $options: 'i' } },
        { serialNumber: { $regex: filters.search, $options: 'i' } },
        { description: { $regex: filters.search, $options: 'i' } },
      ];
    }

    return InventoryItem.find(query)
      .populate('department', 'name code')
      .populate('lab', 'name labCode')
      .sort({ createdAt: -1 });
  }

  // Get item by ID
  async getItemById(id: string): Promise<IInventoryItem | null> {
    return InventoryItem.findOne({ _id: id, isActive: true })
      .populate('department', 'name code')
      .populate('lab', 'name labCode');
  }

  // Update item
  async updateItem(
    id: string,
    updateData: Partial<IInventoryItem>,
    imageBuffer?: Buffer
  ): Promise<IInventoryItem | null> {
    const existingItem = await InventoryItem.findOne({
      _id: id,
      isActive: true,
    });
    if (!existingItem) return null;

    // Handle image update
    if (imageBuffer) {
      // Delete old image from Cloudinary if exists
      if (existingItem.imagePublicId) {
        await CloudinaryUtil.deleteImage(existingItem.imagePublicId);
      }

      // Upload new image
      const uploadResult = await CloudinaryUtil.uploadImage(
        imageBuffer,
        'inventory'
      );
      updateData.image = uploadResult.url;
      updateData.imagePublicId = uploadResult.publicId;
    }

    return InventoryItem.findOneAndUpdate(
      { _id: id, isActive: true },
      updateData,
      { new: true, runValidators: true }
    )
      .populate('department', 'name code')
      .populate('lab', 'name labCode');
  }

  // Delete item (soft delete)
  async deleteItem(id: string): Promise<IInventoryItem | null> {
    const item = await InventoryItem.findOne({ _id: id });
    if (!item) return null;

    // Delete image from Cloudinary if exists
    if (item.imagePublicId) {
      await CloudinaryUtil.deleteImage(item.imagePublicId);
    }

    return InventoryItem.findOneAndUpdate(
      { _id: id },
      { isActive: false },
      { new: true }
    );
  }

  // Update available quantity
  async updateAvailableQuantity(itemId: string, change: number): Promise<void> {
    await InventoryItem.findByIdAndUpdate(itemId, {
      $inc: { availableQuantity: change },
    });

    const item = await InventoryItem.findById(itemId);
    if (item) {
      if (item.availableQuantity === 0) {
        item.status = ItemStatus.LOANED;
      } else if (item.availableQuantity > 0) {
        item.status = ItemStatus.AVAILABLE;
      }
      await item.save();
    }
  }

  // Get items by department
  async getItemsByDepartment(departmentId: string): Promise<IInventoryItem[]> {
    return InventoryItem.find({ department: departmentId, isActive: true })
      .populate('department', 'name code')
      .sort({ name: 1 });
  }

  // Get low stock items
  async getLowStockItems(threshold: number = 5): Promise<IInventoryItem[]> {
    return InventoryItem.find({
      isActive: true,
      availableQuantity: { $lte: threshold },
    })
      .populate('department', 'name code')
      .sort({ availableQuantity: 1 });
  }

  // Get inventory statistics
  async getStatistics(departmentId?: string): Promise<any> {
    const query: any = { isActive: true };
    if (departmentId) {
      query.department = departmentId;
    }

    const [totalItems, availableItems, loanedItems, maintenanceItems] =
      await Promise.all([
        InventoryItem.countDocuments(query),
        InventoryItem.countDocuments({
          ...query,
          status: ItemStatus.AVAILABLE,
        }),
        InventoryItem.countDocuments({ ...query, status: ItemStatus.LOANED }),
        InventoryItem.countDocuments({
          ...query,
          status: ItemStatus.MAINTENANCE,
        }),
      ]);

    const totalQuantity = await InventoryItem.aggregate([
      { $match: query },
      { $group: { _id: null, total: { $sum: '$quantity' } } },
    ]);

    const availableQuantity = await InventoryItem.aggregate([
      { $match: query },
      { $group: { _id: null, total: { $sum: '$availableQuantity' } } },
    ]);

    return {
      totalItems,
      availableItems,
      loanedItems,
      maintenanceItems,
      totalQuantity: totalQuantity[0]?.total || 0,
      availableQuantity: availableQuantity[0]?.total || 0,
    };
  }

  // Get dashboard statistics (comprehensive)
  async getDashboardStats(departmentId?: string): Promise<any> {
    const query: any = { isActive: true };
    if (departmentId) {
      query.department = departmentId;
    }

    // Count by status
    const statusCounts = await InventoryItem.aggregate([
      { $match: query },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    // Count by condition
    const conditionCounts = await InventoryItem.aggregate([
      { $match: query },
      { $group: { _id: '$condition', count: { $sum: 1 } } },
    ]);

    // Low stock items (available quantity < 5)
    const lowStockCount = await InventoryItem.countDocuments({
      ...query,
      availableQuantity: { $lt: 5, $gt: 0 },
    });

    // Out of stock items
    const outOfStockCount = await InventoryItem.countDocuments({
      ...query,
      availableQuantity: 0,
    });

    // Total quantities
    const quantities = await InventoryItem.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalQuantity: { $sum: '$quantity' },
          availableQuantity: { $sum: '$availableQuantity' },
          loanedQuantity: {
            $sum: { $subtract: ['$quantity', '$availableQuantity'] },
          },
        },
      },
    ]);

    // Recent items (last 10)
    const recentItems = await InventoryItem.find(query)
      .populate('department', 'name code')
      .sort({ createdAt: -1 })
      .limit(10)
      .select(
        'name serialNumber image condition status quantity department createdAt'
      );

    // Department-wise summary
    const departmentStats = await InventoryItem.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$department',
          count: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' },
        },
      },
      {
        $lookup: {
          from: 'departments',
          localField: '_id',
          foreignField: '_id',
          as: 'department',
        },
      },
      { $unwind: '$department' },
      {
        $project: {
          departmentName: '$department.name',
          departmentCode: '$department.code',
          count: 1,
          totalQuantity: 1,
        },
      },
    ]);

    return {
      overview: {
        totalItems: await InventoryItem.countDocuments(query),
        totalQuantity: quantities[0]?.totalQuantity || 0,
        availableQuantity: quantities[0]?.availableQuantity || 0,
        loanedQuantity: quantities[0]?.loanedQuantity || 0,
        lowStockCount,
        outOfStockCount,
      },
      byStatus: statusCounts.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {} as Record<string, number>),
      byCondition: conditionCounts.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {} as Record<string, number>),
      recentItems,
      departmentStats,
    };
  }
}

export const inventoryService = new InventoryService();
