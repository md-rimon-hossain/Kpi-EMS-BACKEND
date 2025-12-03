import { Router } from 'express';
import { DepartmentController } from './department.controller';
import { authenticate } from '../../middlewares/auth.middleware';
import { requirePermission } from '../../middlewares/permission.middleware';
import { Permission } from '../../types/permissions';

const router = Router();
const departmentController = new DepartmentController();

router.use(authenticate);

/**
 * @route   GET /api/departments
 * @desc    Get all departments
 * @access  Private (All authenticated users)
 */
router.get(
  '/',
  requirePermission(Permission.VIEW_DEPARTMENTS),
  (req, res, next) => departmentController.getAllDepartments(req, res, next)
);

/**
 * @route   GET /api/departments/:id
 * @desc    Get department by ID
 * @access  Private (All authenticated users)
 */
router.get(
  '/:id',
  requirePermission(Permission.VIEW_DEPARTMENTS),
  (req, res, next) => departmentController.getDepartmentById(req, res, next)
);

/**
 * @route   POST /api/departments
 * @desc    Create new department
 * @access  Private (Requires CREATE_DEPARTMENT permission)
 */
router.post(
  '/',
  requirePermission(Permission.CREATE_DEPARTMENT),
  (req, res, next) => departmentController.createDepartment(req, res, next)
);

/**
 * @route   PUT /api/departments/:id
 * @desc    Update department
 * @access  Private (Requires EDIT_DEPARTMENT permission)
 */
router.put(
  '/:id',
  requirePermission(Permission.EDIT_DEPARTMENT),
  (req, res, next) => departmentController.updateDepartment(req, res, next)
);

/**
 * @route   DELETE /api/departments/:id
 * @desc    Delete department
 * @access  Private (Requires DELETE_DEPARTMENT permission - Super Admin only)
 */
router.delete(
  '/:id',
  requirePermission(Permission.DELETE_DEPARTMENT),
  (req, res, next) => departmentController.deleteDepartment(req, res, next)
);

export default router;


