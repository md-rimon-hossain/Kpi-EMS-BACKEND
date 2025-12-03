import { IInventoryItem } from './inventory.model';
export declare class InventoryService {
    createItem(itemData: Partial<IInventoryItem>): Promise<IInventoryItem>;
    getAllItems(filters?: any): Promise<IInventoryItem[]>;
    getItemById(id: string): Promise<IInventoryItem | null>;
    updateItem(id: string, updateData: Partial<IInventoryItem>): Promise<IInventoryItem | null>;
    deleteItem(id: string): Promise<IInventoryItem | null>;
    updateAvailableQuantity(itemId: string, change: number): Promise<void>;
    getItemsByDepartment(departmentId: string): Promise<IInventoryItem[]>;
    getLowStockItems(threshold?: number): Promise<IInventoryItem[]>;
    getCategories(): Promise<string[]>;
    getStatistics(departmentId?: string): Promise<any>;
}
export declare const inventoryService: InventoryService;
//# sourceMappingURL=inventory.service.d.ts.map