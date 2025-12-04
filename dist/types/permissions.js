"use strict";
/**
 * Backend Permission Types
 * Shared with frontend for consistency
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Permission = exports.UserRole = void 0;
exports.hasPermission = hasPermission;
exports.hasAnyPermission = hasAnyPermission;
exports.hasAllPermissions = hasAllPermissions;
exports.getRolePermissions = getRolePermissions;
var UserRole;
(function (UserRole) {
    UserRole["SUPER_ADMIN"] = "super_admin";
    UserRole["REGISTRAR_HEAD"] = "registrar_head";
    UserRole["PRINCIPAL"] = "principal";
    UserRole["VICE_PRINCIPAL"] = "vice_principal";
    UserRole["GENERAL_HEAD"] = "general_head";
    UserRole["GENERAL_SHAKHA"] = "general_shakha";
    UserRole["CHIEF_INSTRUCTOR"] = "chief_instructor";
    UserRole["INSTRUCTOR"] = "instructor";
    UserRole["CRAFT_INSTRUCTOR"] = "craft_instructor";
    UserRole["ASSISTANT_INSTRUCTOR"] = "assistant_instructor";
    UserRole["OFFICE_STAFF"] = "office_staff";
    UserRole["LAB_ASSISTANT"] = "lab_assistant";
    UserRole["LIBRARY_STAFF"] = "library_staff";
    UserRole["OTHER_EMPLOYEE"] = "other_employee";
})(UserRole || (exports.UserRole = UserRole = {}));
var Permission;
(function (Permission) {
    // User Management
    Permission["VIEW_ALL_USERS"] = "view_all_users";
    Permission["CREATE_USER"] = "create_user";
    Permission["EDIT_USER"] = "edit_user";
    Permission["DELETE_USER"] = "delete_user";
    Permission["MANAGE_USER_ROLES"] = "manage_user_roles";
    // Department Management
    Permission["VIEW_DEPARTMENTS"] = "view_departments";
    Permission["CREATE_DEPARTMENT"] = "create_department";
    Permission["EDIT_DEPARTMENT"] = "edit_department";
    Permission["DELETE_DEPARTMENT"] = "delete_department";
    // Vacation Management
    Permission["APPLY_VACATION"] = "apply_vacation";
    Permission["VIEW_OWN_VACATIONS"] = "view_own_vacations";
    Permission["VIEW_ALL_VACATIONS"] = "view_all_vacations";
    Permission["VIEW_DEPARTMENT_VACATIONS"] = "view_department_vacations";
    Permission["APPROVE_AS_CHIEF"] = "approve_as_chief";
    Permission["APPROVE_AS_PRINCIPAL"] = "approve_as_principal";
    Permission["REJECT_VACATION"] = "reject_vacation";
    Permission["CANCEL_VACATION"] = "cancel_vacation";
    Permission["DOWNLOAD_VACATION_PDF"] = "download_vacation_pdf";
    // Profile & Settings
    Permission["VIEW_OWN_PROFILE"] = "view_own_profile";
    Permission["EDIT_OWN_PROFILE"] = "edit_own_profile";
    Permission["VIEW_OTHERS_PROFILE"] = "view_others_profile";
    Permission["CHANGE_PASSWORD"] = "change_password";
    // Dashboard & Reports
    Permission["VIEW_DASHBOARD"] = "view_dashboard";
    Permission["VIEW_REPORTS"] = "view_reports";
    Permission["VIEW_STATISTICS"] = "view_statistics";
    // System Settings
    Permission["MANAGE_SYSTEM_SETTINGS"] = "manage_system_settings";
    Permission["VIEW_SYSTEM_LOGS"] = "view_system_logs";
    // Inventory Management
    Permission["VIEW_INVENTORY"] = "view_inventory";
    Permission["CREATE_INVENTORY"] = "create_inventory";
    Permission["EDIT_INVENTORY"] = "edit_inventory";
    Permission["DELETE_INVENTORY"] = "delete_inventory";
    // Lab Management
    Permission["VIEW_LABS"] = "view_labs";
    Permission["CREATE_LAB"] = "create_lab";
    Permission["EDIT_LAB"] = "edit_lab";
    Permission["DELETE_LAB"] = "delete_lab";
    // Loan Management
    Permission["VIEW_LOANS"] = "view_loans";
    Permission["VIEW_OWN_LOANS"] = "view_own_loans";
    Permission["REQUEST_LOAN"] = "request_loan";
    Permission["APPROVE_LOAN"] = "approve_loan";
    Permission["RETURN_LOAN"] = "return_loan";
})(Permission || (exports.Permission = Permission = {}));
/**
 * Role Permission Matrix
 */
const ROLE_PERMISSIONS = {
    [UserRole.SUPER_ADMIN]: Object.values(Permission), // All permissions
    // Registrar Head - Full admin access (same as SUPER_ADMIN) for Register branch
    [UserRole.REGISTRAR_HEAD]: Object.values(Permission),
    [UserRole.PRINCIPAL]: [
        Permission.VIEW_ALL_USERS,
        Permission.CREATE_USER,
        Permission.EDIT_USER,
        Permission.VIEW_DEPARTMENTS,
        Permission.CREATE_DEPARTMENT,
        Permission.EDIT_DEPARTMENT,
        Permission.APPLY_VACATION,
        Permission.VIEW_OWN_VACATIONS,
        Permission.VIEW_ALL_VACATIONS,
        Permission.APPROVE_AS_PRINCIPAL,
        Permission.REJECT_VACATION,
        Permission.DOWNLOAD_VACATION_PDF,
        Permission.VIEW_OWN_PROFILE,
        Permission.EDIT_OWN_PROFILE,
        Permission.VIEW_OTHERS_PROFILE,
        Permission.CHANGE_PASSWORD,
        Permission.VIEW_DASHBOARD,
        Permission.VIEW_REPORTS,
        Permission.VIEW_STATISTICS,
        // Inventory & Lab & Loan Management
        Permission.VIEW_INVENTORY,
        Permission.VIEW_LABS,
        Permission.VIEW_LOANS,
        Permission.APPROVE_LOAN,
    ],
    [UserRole.VICE_PRINCIPAL]: [
        Permission.VIEW_ALL_USERS,
        Permission.VIEW_DEPARTMENTS,
        Permission.APPLY_VACATION,
        Permission.VIEW_OWN_VACATIONS,
        Permission.VIEW_ALL_VACATIONS,
        Permission.DOWNLOAD_VACATION_PDF,
        Permission.VIEW_OWN_PROFILE,
        Permission.EDIT_OWN_PROFILE,
        Permission.VIEW_OTHERS_PROFILE,
        Permission.CHANGE_PASSWORD,
        Permission.VIEW_DASHBOARD,
        Permission.VIEW_REPORTS,
        Permission.VIEW_STATISTICS,
        // Inventory & Lab & Loan Management
        Permission.VIEW_INVENTORY,
        Permission.VIEW_LABS,
        Permission.VIEW_LOANS,
    ],
    // General Head - Chief Instructor level access for General branch
    [UserRole.GENERAL_HEAD]: [
        Permission.VIEW_ALL_USERS,
        Permission.VIEW_DEPARTMENTS,
        Permission.APPLY_VACATION,
        Permission.VIEW_OWN_VACATIONS,
        Permission.VIEW_DEPARTMENT_VACATIONS,
        Permission.APPROVE_AS_CHIEF,
        Permission.REJECT_VACATION,
        Permission.DOWNLOAD_VACATION_PDF,
        Permission.VIEW_OWN_PROFILE,
        Permission.EDIT_OWN_PROFILE,
        Permission.VIEW_OTHERS_PROFILE,
        Permission.CHANGE_PASSWORD,
        Permission.VIEW_DASHBOARD,
        Permission.VIEW_STATISTICS,
        // Inventory & Lab & Loan Management (Chief Instructor level)
        Permission.VIEW_INVENTORY,
        Permission.CREATE_INVENTORY,
        Permission.EDIT_INVENTORY,
        Permission.DELETE_INVENTORY,
        Permission.VIEW_LABS,
        Permission.CREATE_LAB,
        Permission.EDIT_LAB,
        Permission.DELETE_LAB,
        Permission.VIEW_LOANS,
        Permission.REQUEST_LOAN,
        Permission.APPROVE_LOAN,
        Permission.RETURN_LOAN,
    ],
    [UserRole.GENERAL_SHAKHA]: [
        Permission.VIEW_ALL_USERS,
        Permission.CREATE_USER,
        Permission.EDIT_USER,
        Permission.VIEW_DEPARTMENTS,
        Permission.APPLY_VACATION,
        Permission.VIEW_OWN_VACATIONS,
        Permission.VIEW_ALL_VACATIONS,
        Permission.DOWNLOAD_VACATION_PDF,
        Permission.VIEW_OWN_PROFILE,
        Permission.EDIT_OWN_PROFILE,
        Permission.VIEW_OTHERS_PROFILE,
        Permission.CHANGE_PASSWORD,
        Permission.VIEW_DASHBOARD,
        Permission.VIEW_STATISTICS,
        // Inventory & Lab Management
        Permission.VIEW_INVENTORY,
        Permission.CREATE_INVENTORY,
        Permission.EDIT_INVENTORY,
        Permission.VIEW_LABS,
        Permission.VIEW_LOANS,
    ],
    [UserRole.CHIEF_INSTRUCTOR]: [
        Permission.VIEW_ALL_USERS,
        Permission.VIEW_DEPARTMENTS,
        Permission.APPLY_VACATION,
        Permission.VIEW_OWN_VACATIONS,
        Permission.VIEW_DEPARTMENT_VACATIONS,
        Permission.APPROVE_AS_CHIEF,
        Permission.REJECT_VACATION,
        Permission.DOWNLOAD_VACATION_PDF,
        Permission.VIEW_OWN_PROFILE,
        Permission.EDIT_OWN_PROFILE,
        Permission.VIEW_OTHERS_PROFILE,
        Permission.CHANGE_PASSWORD,
        Permission.VIEW_DASHBOARD,
        Permission.VIEW_STATISTICS,
        // Inventory & Lab & Loan Management (Department Level - Same as General Head)
        Permission.VIEW_INVENTORY,
        Permission.CREATE_INVENTORY,
        Permission.EDIT_INVENTORY,
        Permission.DELETE_INVENTORY,
        Permission.VIEW_LABS,
        Permission.CREATE_LAB,
        Permission.EDIT_LAB,
        Permission.DELETE_LAB,
        Permission.VIEW_LOANS,
        Permission.REQUEST_LOAN,
        Permission.APPROVE_LOAN,
        Permission.RETURN_LOAN,
    ],
    // All staff roles have basic permissions
    [UserRole.INSTRUCTOR]: [
        Permission.VIEW_DEPARTMENTS,
        Permission.APPLY_VACATION,
        Permission.VIEW_OWN_VACATIONS,
        Permission.DOWNLOAD_VACATION_PDF,
        Permission.VIEW_OWN_PROFILE,
        Permission.EDIT_OWN_PROFILE,
        Permission.CHANGE_PASSWORD,
        Permission.VIEW_DASHBOARD,
        // Inventory & Loan Management
        Permission.VIEW_INVENTORY,
        Permission.VIEW_LABS,
        Permission.REQUEST_LOAN,
        Permission.VIEW_OWN_LOANS,
        Permission.RETURN_LOAN,
    ],
    [UserRole.CRAFT_INSTRUCTOR]: [
        Permission.VIEW_DEPARTMENTS,
        Permission.APPLY_VACATION,
        Permission.VIEW_OWN_VACATIONS,
        Permission.DOWNLOAD_VACATION_PDF,
        Permission.VIEW_OWN_PROFILE,
        Permission.EDIT_OWN_PROFILE,
        Permission.CHANGE_PASSWORD,
        Permission.VIEW_DASHBOARD,
        // Inventory, Lab & Loan Management
        Permission.VIEW_INVENTORY,
        Permission.VIEW_LABS,
        Permission.VIEW_LOANS,
        Permission.REQUEST_LOAN,
        Permission.VIEW_OWN_LOANS,
    ],
    [UserRole.ASSISTANT_INSTRUCTOR]: [
        Permission.VIEW_DEPARTMENTS,
        Permission.APPLY_VACATION,
        Permission.VIEW_OWN_VACATIONS,
        Permission.DOWNLOAD_VACATION_PDF,
        Permission.VIEW_OWN_PROFILE,
        Permission.EDIT_OWN_PROFILE,
        Permission.CHANGE_PASSWORD,
        Permission.VIEW_DASHBOARD,
        // Loan Management
        Permission.VIEW_LABS,
        Permission.REQUEST_LOAN,
        Permission.VIEW_OWN_LOANS,
    ],
    [UserRole.OFFICE_STAFF]: [
        Permission.VIEW_DEPARTMENTS,
        Permission.APPLY_VACATION,
        Permission.VIEW_OWN_VACATIONS,
        Permission.DOWNLOAD_VACATION_PDF,
        Permission.VIEW_OWN_PROFILE,
        Permission.EDIT_OWN_PROFILE,
        Permission.CHANGE_PASSWORD,
        Permission.VIEW_DASHBOARD,
    ],
    [UserRole.LAB_ASSISTANT]: [
        Permission.VIEW_DEPARTMENTS,
        Permission.APPLY_VACATION,
        Permission.VIEW_OWN_VACATIONS,
        Permission.DOWNLOAD_VACATION_PDF,
        Permission.VIEW_OWN_PROFILE,
        Permission.EDIT_OWN_PROFILE,
        Permission.CHANGE_PASSWORD,
        Permission.VIEW_DASHBOARD,
        // Loan Management
        Permission.VIEW_LABS,
        Permission.REQUEST_LOAN,
        Permission.VIEW_OWN_LOANS,
        Permission.RETURN_LOAN,
    ],
    [UserRole.LIBRARY_STAFF]: [
        Permission.VIEW_DEPARTMENTS,
        Permission.APPLY_VACATION,
        Permission.VIEW_OWN_VACATIONS,
        Permission.DOWNLOAD_VACATION_PDF,
        Permission.VIEW_OWN_PROFILE,
        Permission.EDIT_OWN_PROFILE,
        Permission.CHANGE_PASSWORD,
        Permission.VIEW_DASHBOARD,
    ],
    [UserRole.OTHER_EMPLOYEE]: [
        Permission.VIEW_DEPARTMENTS,
        Permission.APPLY_VACATION,
        Permission.VIEW_OWN_VACATIONS,
        Permission.DOWNLOAD_VACATION_PDF,
        Permission.VIEW_OWN_PROFILE,
        Permission.EDIT_OWN_PROFILE,
        Permission.CHANGE_PASSWORD,
        Permission.VIEW_DASHBOARD,
    ],
};
/**
 * Check if a role has a specific permission
 */
function hasPermission(role, permission) {
    return ROLE_PERMISSIONS[role]?.includes(permission) || false;
}
/**
 * Check if a role has any of the specified permissions
 */
function hasAnyPermission(role, permissions) {
    return permissions.some((permission) => hasPermission(role, permission));
}
/**
 * Check if a role has all of the specified permissions
 */
function hasAllPermissions(role, permissions) {
    return permissions.every((permission) => hasPermission(role, permission));
}
/**
 * Get all permissions for a role
 */
function getRolePermissions(role) {
    return ROLE_PERMISSIONS[role] || [];
}
//# sourceMappingURL=permissions.js.map