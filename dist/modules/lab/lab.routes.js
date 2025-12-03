"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const lab_controller_1 = require("./lab.controller");
const auth_middleware_1 = require("../../middlewares/auth.middleware");
const permission_middleware_1 = require("../../middlewares/permission.middleware");
const permissions_1 = require("../../types/permissions");
const router = (0, express_1.Router)();
// All routes require authentication
router.use(auth_middleware_1.authenticate);
// Create lab
router.post('/', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.CREATE_LAB), lab_controller_1.labController.createLab.bind(lab_controller_1.labController));
// Get all labs
router.get('/', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_LABS), lab_controller_1.labController.getAllLabs.bind(lab_controller_1.labController));
// Get labs by department
router.get('/department/:departmentId', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_LABS), lab_controller_1.labController.getLabsByDepartment.bind(lab_controller_1.labController));
// Get lab by ID
router.get('/:id', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.VIEW_LABS), lab_controller_1.labController.getLabById.bind(lab_controller_1.labController));
// Update lab
router.put('/:id', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.EDIT_LAB), lab_controller_1.labController.updateLab.bind(lab_controller_1.labController));
// Delete lab
router.delete('/:id', (0, permission_middleware_1.requirePermission)(permissions_1.Permission.DELETE_LAB), lab_controller_1.labController.deleteLab.bind(lab_controller_1.labController));
exports.default = router;
//# sourceMappingURL=lab.routes.js.map