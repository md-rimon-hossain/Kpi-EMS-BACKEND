"use strict";
/**
 * Role-Based Access Control (RBAC) Middleware
 * Protects backend routes with permission checks
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.requirePermission = requirePermission;
exports.requireAnyPermission = requireAnyPermission;
exports.requireAllPermissions = requireAllPermissions;
exports.requireRole = requireRole;
exports.requireAdmin = requireAdmin;
exports.requireManagement = requireManagement;
exports.requireOwnerOrPermission = requireOwnerOrPermission;
exports.requireSameDepartmentOrPermission = requireSameDepartmentOrPermission;
const permissions_1 = require("../types/permissions");
/**
 * Middleware to check if user has a specific permission
 * Usage: router.post('/users', requirePermission(Permission.CREATE_USER), createUser);
 */
function requirePermission(permission) {
    return (req, res, next) => {
        try {
            const user = req.user;
            if (!user) {
                res.status(401).json({
                    success: false,
                    message: 'Authentication required',
                });
                return;
            }
            if (!(0, permissions_1.hasPermission)(user.role, permission)) {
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
        }
        catch (error) {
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
function requireAnyPermission(permissions) {
    return (req, res, next) => {
        try {
            const user = req.user;
            if (!user) {
                res.status(401).json({
                    success: false,
                    message: 'Authentication required',
                });
                return;
            }
            if (!(0, permissions_1.hasAnyPermission)(user.role, permissions)) {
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
        }
        catch (error) {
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
function requireAllPermissions(permissions) {
    return (req, res, next) => {
        try {
            const user = req.user;
            if (!user) {
                res.status(401).json({
                    success: false,
                    message: 'Authentication required',
                });
                return;
            }
            if (!(0, permissions_1.hasAllPermissions)(user.role, permissions)) {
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
        }
        catch (error) {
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
function requireRole(role) {
    return (req, res, next) => {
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
        }
        catch (error) {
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
function requireAdmin(req, res, next) {
    const adminRoles = [
        permissions_1.UserRole.SUPER_ADMIN,
        permissions_1.UserRole.PRINCIPAL,
        permissions_1.UserRole.VICE_PRINCIPAL,
    ];
    return requireRole(adminRoles)(req, res, next);
}
/**
 * Middleware to ensure user is management (includes general_shakha, chief_instructor)
 * Usage: router.get('/statistics', requireManagement, getStatistics);
 */
function requireManagement(req, res, next) {
    const managementRoles = [
        permissions_1.UserRole.SUPER_ADMIN,
        permissions_1.UserRole.PRINCIPAL,
        permissions_1.UserRole.VICE_PRINCIPAL,
        permissions_1.UserRole.GENERAL_SHAKHA,
        permissions_1.UserRole.CHIEF_INSTRUCTOR,
    ];
    return requireRole(managementRoles)(req, res, next);
}
/**
 * Middleware to check if user owns the resource or has permission
 * Usage: router.get('/profile/:id', requireOwnerOrPermission(Permission.VIEW_OTHERS_PROFILE), getProfile);
 */
function requireOwnerOrPermission(permission) {
    return (req, res, next) => {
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
            const hasPermissionCheck = (0, permissions_1.hasPermission)(user.role, permission);
            if (!isOwner && !hasPermissionCheck) {
                res.status(403).json({
                    success: false,
                    message: 'Access denied: You can only access your own resources',
                });
                return;
            }
            next();
        }
        catch (error) {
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
function requireSameDepartmentOrPermission(permission) {
    return (req, res, next) => {
        try {
            const user = req.user;
            if (!user) {
                res.status(401).json({
                    success: false,
                    message: 'Authentication required',
                });
                return;
            }
            const resourceDepartment = req.params.departmentId || req.query.departmentId;
            const isSameDepartment = resourceDepartment === user.department;
            const hasPermissionCheck = (0, permissions_1.hasPermission)(user.role, permission);
            if (!isSameDepartment && !hasPermissionCheck) {
                res.status(403).json({
                    success: false,
                    message: 'Access denied: You can only access your own department resources',
                });
                return;
            }
            next();
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: 'Authorization check failed',
            });
        }
    };
}
//# sourceMappingURL=permission.middleware.js.map