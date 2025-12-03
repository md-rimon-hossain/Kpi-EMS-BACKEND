/**
 * Role-Based Access Control (RBAC) Middleware
 * Protects backend routes with permission checks
 */
import { Request, Response, NextFunction } from 'express';
import { UserRole, Permission } from '../types/permissions';
/**
 * Extend Express Request to include user
 */
export interface AuthRequest extends Request {
    user?: {
        id: string;
        email: string;
        role: UserRole;
        department?: string;
    };
}
/**
 * Middleware to check if user has a specific permission
 * Usage: router.post('/users', requirePermission(Permission.CREATE_USER), createUser);
 */
export declare function requirePermission(permission: Permission): (req: AuthRequest, res: Response, next: NextFunction) => void;
/**
 * Middleware to check if user has any of the specified permissions
 * Usage: router.get('/users', requireAnyPermission([Permission.VIEW_ALL_USERS, Permission.VIEW_DEPARTMENT_USERS]), getUsers);
 */
export declare function requireAnyPermission(permissions: Permission[]): (req: AuthRequest, res: Response, next: NextFunction) => void;
/**
 * Middleware to check if user has all of the specified permissions
 * Usage: router.delete('/users/:id', requireAllPermissions([Permission.DELETE_USER, Permission.VIEW_ALL_USERS]), deleteUser);
 */
export declare function requireAllPermissions(permissions: Permission[]): (req: AuthRequest, res: Response, next: NextFunction) => void;
/**
 * Middleware to check if user has a specific role
 * Usage: router.post('/settings', requireRole(UserRole.SUPER_ADMIN), updateSettings);
 */
export declare function requireRole(role: UserRole | UserRole[]): (req: AuthRequest, res: Response, next: NextFunction) => void;
/**
 * Middleware to ensure user is admin (super_admin, principal, vice_principal)
 * Usage: router.get('/reports', requireAdmin, getReports);
 */
export declare function requireAdmin(req: AuthRequest, res: Response, next: NextFunction): void;
/**
 * Middleware to ensure user is management (includes general_shakha, chief_instructor)
 * Usage: router.get('/statistics', requireManagement, getStatistics);
 */
export declare function requireManagement(req: AuthRequest, res: Response, next: NextFunction): void;
/**
 * Middleware to check if user owns the resource or has permission
 * Usage: router.get('/profile/:id', requireOwnerOrPermission(Permission.VIEW_OTHERS_PROFILE), getProfile);
 */
export declare function requireOwnerOrPermission(permission: Permission): (req: AuthRequest, res: Response, next: NextFunction) => void;
/**
 * Middleware to check if user is in the same department or has permission
 * Usage: router.get('/vacations/department', requireSameDepartmentOrPermission(Permission.VIEW_ALL_VACATIONS), getDepartmentVacations);
 */
export declare function requireSameDepartmentOrPermission(permission: Permission): (req: AuthRequest, res: Response, next: NextFunction) => void;
//# sourceMappingURL=permission.middleware.d.ts.map