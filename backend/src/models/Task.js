import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Please provide a task title'], trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 500 },
    status: { type: String, enum: ['pending', 'in-progress', 'completed'], default: 'pending' },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    dueDate: { type: Date },
    completedAt: { type: Date, default: null },
    recurrence: {
      type: { type: String, enum: ['none', 'daily', 'weekly', 'monthly', 'custom'], default: 'none' },
      days: { type: [Number], default: [] },
    },
    // 👇 NEW FIELDS
    reminder: { type: Number, default: 0 }, // 0 = no reminder, 5, 10, 15, 30, 60 mins
    soundType: { type: String, enum: ['chime', 'bell', 'beep'], default: 'chime' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

const Task = mongoose.model('Task', taskSchema);
export default Task;