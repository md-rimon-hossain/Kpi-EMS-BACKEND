/**
 * Backend Permission Types
 * Shared with frontend for consistency
 */
export declare enum UserRole {
    SUPER_ADMIN = "super_admin",
    REGISTRAR_HEAD = "registrar_head",// Full admin access for Register branch
    PRINCIPAL = "principal",
    VICE_PRINCIPAL = "vice_principal",
    GENERAL_HEAD = "general_head",// Chief instructor level access for General branch
    GENERAL_SHAKHA = "general_shakha",
    CHIEF_INSTRUCTOR = "chief_instructor",
    INSTRUCTOR = "instructor",
    CRAFT_INSTRUCTOR = "craft_instructor",
    ASSISTANT_INSTRUCTOR = "assistant_instructor",
    OFFICE_STAFF = "office_staff",
    LAB_ASSISTANT = "lab_assistant",
    LIBRARY_STAFF = "library_staff",
    OTHER_EMPLOYEE = "other_employee"
}
export declare enum Permission {
    VIEW_ALL_USERS = "view_all_users",
    CREATE_USER = "create_user",
    EDIT_USER = "edit_user",
    DELETE_USER = "delete_user",
    MANAGE_USER_ROLES = "manage_user_roles",
    VIEW_DEPARTMENTS = "view_departments",
    CREATE_DEPARTMENT = "create_department",
    EDIT_DEPARTMENT = "edit_department",
    DELETE_DEPARTMENT = "delete_department",
    APPLY_VACATION = "apply_vacation",
    VIEW_OWN_VACATIONS = "view_own_vacations",
    VIEW_ALL_VACATIONS = "view_all_vacations",
    VIEW_DEPARTMENT_VACATIONS = "view_department_vacations",
    APPROVE_AS_CHIEF = "approve_as_chief",
    APPROVE_AS_PRINCIPAL = "approve_as_principal",
    REJECT_VACATION = "reject_vacation",
    CANCEL_VACATION = "cancel_vacation",
    DOWNLOAD_VACATION_PDF = "download_vacation_pdf",
    VIEW_OWN_PROFILE = "view_own_profile",
    EDIT_OWN_PROFILE = "edit_own_profile",
    VIEW_OTHERS_PROFILE = "view_others_profile",
    CHANGE_PASSWORD = "change_password",
    VIEW_DASHBOARD = "view_dashboard",
    VIEW_REPORTS = "view_reports",
    VIEW_STATISTICS = "view_statistics",
    MANAGE_SYSTEM_SETTINGS = "manage_system_settings",
    VIEW_SYSTEM_LOGS = "view_system_logs",
    VIEW_INVENTORY = "view_inventory",
    CREATE_INVENTORY = "create_inventory",
    EDIT_INVENTORY = "edit_inventory",
    DELETE_INVENTORY = "delete_inventory",
    VIEW_LABS = "view_labs",
    CREATE_LAB = "create_lab",
    EDIT_LAB = "edit_lab",
    DELETE_LAB = "delete_lab",
    VIEW_LOANS = "view_loans",
    VIEW_OWN_LOANS = "view_own_loans",
    REQUEST_LOAN = "request_loan",
    APPROVE_LOAN = "approve_loan",
    RETURN_LOAN = "return_loan"
}
/**
 * Check if a role has a specific permission
 */
export declare function hasPermission(role: UserRole, permission: Permission): boolean;
/**
 * Check if a role has any of the specified permissions
 */
export declare function hasAnyPermission(role: UserRole, permissions: Permission[]): boolean;
/**
 * Check if a role has all of the specified permissions
 */
export declare function hasAllPermissions(role: UserRole, permissions: Permission[]): boolean;
/**
 * Get all permissions for a role
 */
export declare function getRolePermissions(role: UserRole): Permission[];
//# sourceMappingURL=permissions.d.ts.map