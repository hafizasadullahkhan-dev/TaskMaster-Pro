import Task from '../models/Task.js';
import { validationResult } from 'express-validator';

export const createTask = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const { title, description, status, priority, dueDate, recurrence, reminder, soundType } = req.body;
    const task = await Task.create({
      title, description, status, priority, dueDate, recurrence, reminder, soundType, user: req.user.id,
    });
    res.status(201).json({ status: 'success', data: task });
  } catch (error) { next(error); }
};

export const getTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ status: 'success', count: tasks.length, data: tasks });
  } catch (error) { next(error); }
};

export const updateTask = async (req, res, next) => {
  try {
    let task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    if (task.user.toString() !== req.user.id) return res.status(401).json({ message: 'Unauthorized' });

    // 🔄 RECURRENCE LOGIC (Agar task complete ho raha hai)
    if (req.body.status === 'completed' && task.status !== 'completed') {
      req.body.completedAt = new Date();

      const recType = typeof task.recurrence === 'string' ? task.recurrence : task.recurrence?.type;
      const recDays = typeof task.recurrence === 'object' ? task.recurrence?.days : [];

      if (recType && recType !== 'none') {
        let nextDate = task.dueDate ? new Date(task.dueDate) : new Date();
        
        if (recType === 'daily') nextDate.setDate(nextDate.getDate() + 1);
        if (recType === 'weekly') nextDate.setDate(nextDate.getDate() + 7);
        if (recType === 'monthly') nextDate.setMonth(nextDate.getMonth() + 1);
        
        if (recType === 'custom' && recDays.length > 0) {
          let currentDay = nextDate.getDay();
          let daysToAdd = 1;
          let found = false;
          for (let i = 1; i <= 7; i++) {
            let checkDay = (currentDay + i) % 7;
            if (recDays.includes(checkDay)) { daysToAdd = i; found = true; break; }
          }
          nextDate.setDate(nextDate.getDate() + (found ? daysToAdd : 7));
        }

        await Task.create({
          title: task.title, description: task.description, priority: task.priority,
          recurrence: task.recurrence, dueDate: nextDate, reminder: task.reminder,
          soundType: task.soundType, user: req.user.id,
        });
      }
    } 
    // 👇 REOPEN LOGIC (Agar task ko wapas pending kiya ja raha hai)
    else if (req.body.status && req.body.status !== 'completed') {
      req.body.completedAt = null; 
    }

    task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.status(200).json({ status: 'success', data: task });
  } catch (error) { next(error); }
};

export const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    if (task.user.toString() !== req.user.id) return res.status(401).json({ message: 'Unauthorized' });
    await task.deleteOne();
    res.status(200).json({ status: 'success', message: 'Task removed' });
  } catch (error) { next(error); }
};