"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const department_controller_1 = require("./department.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const permission_middleware_1 = require("../../middlewares/permission.middleware");
const permissions_1 = require("../../types/permissions");
const router = (0, express_1.Router)();
const departmentController = new department_controller_1.DepartmentController();
router.use(auth_middleware_1.authenticate);
/**
 * @route   GET /api/departments
 * @desc    Get all departments
 * @access  Private (All authenticated users)
 */
router.get('/', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_DEPARTMENTS), (req, res, next) => departmentController.getAllDepartments(req, res, next));
/**
 * @route   GET /api/departments/:id
 * @desc    Get department by ID
 * @access  Private (All authenticated users)
 */
router.get('/:id', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_DEPARTMENTS), (req, res, next) => departmentController.getDepartmentById(req, res, next));
/**
 * @route   POST /api/departments
 * @desc    Create new department
 * @access  Private (Requires CREATE_DEPARTMENT permission)
 */
router.post('/', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.CREATE_DEPARTMENT), (req, res, next) => departmentController.createDepartment(req, res, next));
/**
 * @route   PUT /api/departments/:id
 * @desc    Update department
 * @access  Private (Requires EDIT_DEPARTMENT permission)
 */
router.put('/:id', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.EDIT_DEPARTMENT), (req, res, next) => departmentController.updateDepartment(req, res, next));
/**
 * @route   DELETE /api/departments/:id
 * @desc    Delete department
 * @access  Private (Requires DELETE_DEPARTMENT permission - Super Admin only)
 */
router.delete('/:id', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.DELETE_DEPARTMENT), (req, res, next) => departmentController.deleteDepartment(req, res, next));
exports.default = router;
//# sourceMappingURL=department.routes.js.map