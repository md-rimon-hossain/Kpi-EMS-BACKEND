import { Router } from 'express';
import { labController } from './lab.controller';
import { authenticate } from '../../middlewares/auth.middleware';
import { requirePermission } from '../../middlewares/permission.middleware';
import { Permission } from '../../types/permissions';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Create lab
router.post(
  '/',
  requirePermission(Permission.CREATE_LAB),
  labController.createLab.bind(labController)
);

// Get all labs
router.get(
  '/',
  requirePermission(Permission.VIEW_LABS),
  labController.getAllLabs.bind(labController)
);

// Get labs by department
router.get(
  '/department/:departmentId',
  requirePermission(Permission.VIEW_LABS),
  labController.getLabsByDepartment.bind(labController)
);

// Get lab by ID
router.get(
  '/:id',
  requirePermission(Permission.VIEW_LABS),
  labController.getLabById.bind(labController)
);

// Update lab
router.put(
  '/:id',
  requirePermission(Permission.EDIT_LAB),
  labController.updateLab.bind(labController)
);

// Delete lab
router.delete(
  '/:id',
  requirePermission(Permission.DELETE_LAB),
  labController.deleteLab.bind(labController)
);

export default router;
