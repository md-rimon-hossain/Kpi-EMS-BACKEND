import { InventoryItem, IInventoryItem, ItemStatus } from './inventory.model';

export class InventoryService {
  // Create inventory item
  async createItem(itemData: Partial<IInventoryItem>): Promise<IInventoryItem> {
    const item = await InventoryItem.create({
      ...itemData,
      availableQuantity: itemData.quantity,
    });
    return item.populate('department', 'name code');
  }

  // Get all items
  async getAllItems(filters?: any): Promise<IInventoryItem[]> {
    const query: any = { isActive: true };

    if (filters?.department) {
      query.department = filters.department;
    }
    if (filters?.category) {
      query.category = filters.category;
    }
    if (filters?.status) {
      query.status = filters.status;
    }
    if (filters?.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: 'i' } },
        { itemCode: { $regex: filters.search, $options: 'i' } },
        { serialNumber: { $regex: filters.search, $options: 'i' } },
      ];
    }

    return InventoryItem.find(query)
      .populate('department', 'name code')
      .sort({ createdAt: -1 });
  }

  // Get item by ID
  async getItemById(id: string): Promise<IInventoryItem | null> {
    return InventoryItem.findOne({ _id: id, isActive: true }).populate(
      'department',
      'name code'
    );
  }

  // Update item
  async updateItem(
    id: string,
    updateData: Partial<IInventoryItem>
  ): Promise<IInventoryItem | null> {
    return InventoryItem.findOneAndUpdate(
      { _id: id, isActive: true },
      updateData,
      { new: true, runValidators: true }
    ).populate('department', 'name code');
  }

  // Delete item (soft delete)
  async deleteItem(id: string): Promise<IInventoryItem | null> {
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

  // Get categories
  async getCategories(): Promise<string[]> {
    return InventoryItem.distinct('category', { isActive: true });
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
}

export const inventoryService = new InventoryService();
