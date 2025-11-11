/**
 * Role-Based Access Control (RBAC) Middleware
 * Protects backend routes with permission checks
 */

import { Request, Response, NextFunction } from 'express';
import {
  UserRole,
  Permission,
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
} from '../types/permissions';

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
export function requirePermission(permission: Permission) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const user = req.user;

      if (!user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
        return;
      }

      if (!hasPermission(user.role, permission)) {
        res.status(403).json({
          success: false,
          message: 'Insufficient permissions',
          details: {
            required: permission,
            userRole: user.role,
          },
        });
        return;
      }

      next();
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Permission check failed',
      });
    }
  };
}

/**
 * Middleware to check if user has any of the specified permissions
 * Usage: router.get('/users', requireAnyPermission([Permission.VIEW_ALL_USERS, Permission.VIEW_DEPARTMENT_USERS]), getUsers);
 */
export function requireAnyPermission(permissions: Permission[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const user = req.user;

      if (!user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
        return;
      }

      if (!hasAnyPermission(user.role, permissions)) {
        res.status(403).json({
          success: false,
          message: 'Insufficient permissions',
          details: {
            requiredAny: permissions,
            userRole: user.role,
          },
        });
        return;
      }

      next();
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Permission check failed',
      });
    }
  };
}

/**
 * Middleware to check if user has all of the specified permissions
 * Usage: router.delete('/users/:id', requireAllPermissions([Permission.DELETE_USER, Permission.VIEW_ALL_USERS]), deleteUser);
 */
export function requireAllPermissions(permissions: Permission[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const user = req.user;

      if (!user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
        return;
      }

      if (!hasAllPermissions(user.role, permissions)) {
        res.status(403).json({
          success: false,
          message: 'Insufficient permissions',
          details: {
            requiredAll: permissions,
            userRole: user.role,
          },
        });
        return;
      }

      next();
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Permission check failed',
      });
    }
  };
}

/**
 * Middleware to check if user has a specific role
 * Usage: router.post('/settings', requireRole(UserRole.SUPER_ADMIN), updateSettings);
 */
export function requireRole(role: UserRole | UserRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const user = req.user;

      if (!user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
        return;
      }

      const allowedRoles = Array.isArray(role) ? role : [role];

      if (!allowedRoles.includes(user.role)) {
        res.status(403).json({
          success: false,
          message: 'Insufficient role privileges',
          details: {
            required: allowedRoles,
            userRole: user.role,
          },
        });
        return;
      }

      next();
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Role check failed',
      });
    }
  };
}

/**
 * Middleware to ensure user is admin (super_admin, principal, vice_principal)
 * Usage: router.get('/reports', requireAdmin, getReports);
 */
export function requireAdmin(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  const adminRoles = [
    UserRole.SUPER_ADMIN,
    UserRole.PRINCIPAL,
    UserRole.VICE_PRINCIPAL,
  ];
  return requireRole(adminRoles)(req, res, next);
}

/**
 * Middleware to ensure user is management (includes general_shakha, chief_instructor)
 * Usage: router.get('/statistics', requireManagement, getStatistics);
 */
export function requireManagement(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  const managementRoles = [
    UserRole.SUPER_ADMIN,
    UserRole.PRINCIPAL,
    UserRole.VICE_PRINCIPAL,
    UserRole.GENERAL_SHAKHA,
    UserRole.CHIEF_INSTRUCTOR,
  ];
  return requireRole(managementRoles)(req, res, next);
}

/**
 * Middleware to check if user owns the resource or has permission
 * Usage: router.get('/profile/:id', requireOwnerOrPermission(Permission.VIEW_OTHERS_PROFILE), getProfile);
 */
export function requireOwnerOrPermission(permission: Permission) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const user = req.user;

      if (!user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
        return;
      }

      const resourceUserId = req.params.id || req.params.userId;
      const isOwner = resourceUserId === user.id;
      const hasPermissionCheck = hasPermission(user.role, permission);

      if (!isOwner && !hasPermissionCheck) {
        res.status(403).json({
          success: false,
          message: 'Access denied: You can only access your own resources',
        });
        return;
      }

      next();
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Authorization check failed',
      });
    }
  };
}

/**
 * Middleware to check if user is in the same department or has permission
 * Usage: router.get('/vacations/department', requireSameDepartmentOrPermission(Permission.VIEW_ALL_VACATIONS), getDepartmentVacations);
 */
export function requireSameDepartmentOrPermission(permission: Permission) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const user = req.user;

      if (!user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
        return;
      }

      const resourceDepartment =
        req.params.departmentId || req.query.departmentId;
      const isSameDepartment = resourceDepartment === user.department;
      const hasPermissionCheck = hasPermission(user.role, permission);

      if (!isSameDepartment && !hasPermissionCheck) {
        res.status(403).json({
          success: false,
          message:
            'Access denied: You can only access your own department resources',
        });
        return;
      }

      next();
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Authorization check failed',
      });
    }
  };
}
