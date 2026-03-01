const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

// All routes require authentication
router.use(auth);

// Only CLIENT can create tasks
router.post('/', roleCheck('CLIENT'), taskController.createTask);
router.get('/', taskController.getAllTasks);
router.get('/my-tasks', taskController.getMyTasks);
router.get('/my-assigned', taskController.getMyAssignedTasks);
router.get('/:id', taskController.getTaskById);
router.put('/:id/status',  taskController.updateTaskStatus);
router.put('/:id/assign',  taskController.assignDeveloper);
router.put('/:id/submit',   roleCheck('DEVELOPER'), taskController.submitTask);
router.post('/:id/dispute', taskController.raiseDispute);
router.delete('/:id',       taskController.deleteTask);

module.exports = router;
