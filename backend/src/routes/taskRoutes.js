const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.use(auth);

router.post('/', roleCheck('CLIENT'), taskController.createTask);
router.get('/', taskController.getAllTasks);
router.get('/my-tasks', taskController.getMyTasks);
router.get('/my-assigned', taskController.getMyAssignedTasks);

router.post('/:id/reports',                      roleCheck('DEVELOPER'),     taskController.submitProgressReport);
router.get('/:id/reports',                                                    taskController.getProgressReports);
router.patch('/:id/reports/:reportId',           roleCheck('ADMIN'),          taskController.updateReportStatus);
router.get('/:id/detail',                                                     taskController.getTaskArbitrationDetail);

router.get('/:id', taskController.getTaskById);
router.put('/:id', roleCheck('CLIENT'), taskController.updateTask);
router.put('/:id/status',  taskController.updateTaskStatus);
router.put('/:id/extend-deadline', roleCheck('CLIENT'), taskController.extendDeadline);
router.put('/:id/assign',  taskController.assignDeveloper);
router.put('/:id/submit',   roleCheck('DEVELOPER'), taskController.submitTask);
router.post('/:id/dispute', taskController.raiseDispute);
router.delete('/:id',       taskController.deleteTask);

module.exports = router;
