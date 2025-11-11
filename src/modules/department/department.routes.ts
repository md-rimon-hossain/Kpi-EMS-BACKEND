import { Router } from 'express';
import { DepartmentController } from './department.controller';
import { authenticate, authorize } from '../../middlewares/auth.middleware';
import { UserRole } from '../user/user.model';

const router = Router();
const departmentController = new DepartmentController();

router.use(authenticate);

router.get('/', (req, res, next) =>
  departmentController.getAllDepartments(req, res, next)
);
router.get('/:id', (req, res, next) =>
  departmentController.getDepartmentById(req, res, next)
);

router.post(
  '/',
  authorize(UserRole.SUPER_ADMIN, UserRole.GENERAL_SHAKHA),
  (req, res, next) => departmentController.createDepartment(req, res, next)
);

router.put(
  '/:id',
  authorize(UserRole.SUPER_ADMIN, UserRole.GENERAL_SHAKHA),
  (req, res, next) => departmentController.updateDepartment(req, res, next)
);

router.delete(
  '/:id',
  authorize(UserRole.SUPER_ADMIN, UserRole.GENERAL_SHAKHA),
  (req, res, next) => departmentController.deleteDepartment(req, res, next)
);

export default router;
