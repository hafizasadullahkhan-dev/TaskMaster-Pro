import express from 'express';
import { check } from 'express-validator';
import { createTask, getTasks, updateTask, deleteTask } from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

const taskValidation = [
  check('title', 'Task title is required').not().isEmpty(),
  check('status', 'Invalid status').optional().isIn(['pending', 'in-progress', 'completed']),
  check('priority', 'Invalid priority').optional().isIn(['low', 'medium', 'high']),
  // 👇 Date Validation (ISO 8601 format)
  check('dueDate', 'Invalid date format').optional({ nullable: true }).isISO8601().toDate(),
];

router.use(protect);

router
  .route('/')
  .post(taskValidation, createTask)
  .get(getTasks);

router
  .route('/:id')
  .put(updateTask)
  .delete(deleteTask);

export default router;