const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// All routes require authentication
router.use(auth);

router.post('/', projectController.createProject);
router.get('/', projectController.getAllProjects);
router.get('/my-projects', projectController.getMyProjects);
router.get('/my-purchases', projectController.getMyPurchases);
router.get('/admin/all', roleCheck('ADMIN'), projectController.adminGetAllProjects);
router.patch('/admin/:id/approval', roleCheck('ADMIN'), projectController.adminSetProjectApproval);
router.get('/:id', projectController.getProjectById);
router.get('/:id/purchases', projectController.getProjectPurchases);
router.put('/:id', projectController.updateProject);
router.put('/:id/toggle-status', projectController.toggleProjectStatus);
router.delete('/:id', projectController.deleteProject);

module.exports = router;
