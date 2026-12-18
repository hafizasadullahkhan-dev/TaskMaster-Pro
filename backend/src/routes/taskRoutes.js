import express from 'express';
import { body } from 'express-validator';
import { createTask, getTasks, updateTask, deleteTask } from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

const taskValidation = [
  body('title').not().isEmpty().withMessage('Task title is required'),
  body('status')
    .optional({ checkFalsy: true })
    .isIn(['pending', 'in-progress', 'completed'])
    .withMessage('Invalid status'),
  body('priority')
    .optional({ checkFalsy: true })
    .isIn(['low', 'medium', 'high'])
    .withMessage('Invalid priority'),
  body('dueDate')
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage('Invalid date format')
    .toDate(),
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