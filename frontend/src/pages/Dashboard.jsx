import { useState, useEffect, useMemo } from 'react';
import Navbar from '../components/Navbar';
import TaskCard from '../components/TaskCard';
import AlertModal from '../components/AlertModal'; // 👈 NEW
import api from '../api/axios';
import { useTaskNotifications } from '../hooks/useTaskNotifications';
import { playCompleteSound } from '../utils/playSound';

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [editingTask, setEditingTask] = useState(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [recurrenceType, setRecurrenceType] = useState('none');
  const [customDays, setCustomDays] = useState([]);
  const [reminder, setReminder] = useState(0);
  const [soundType, setSoundType] = useState('chime');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 👇 Destructure new API
  const { activeAlerts, dismissAlert, snoozeAlert } = useTaskNotifications(tasks);

  const daysOfWeek = [
    { label: 'S', value: 0 }, { label: 'M', value: 1 }, { label: 'T', value: 2 },
    { label: 'W', value: 3 }, { label: 'T', value: 4 }, { label: 'F', value: 5 }, { label: 'S', value: 6 }
  ];

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await api.get('/tasks');
      setTasks(response.data.data);
    } catch (err) { setError('Failed to load tasks.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTasks(); }, []);

  const handleDayToggle = (dayValue) => {
    if (customDays.includes(dayValue)) setCustomDays(customDays.filter(d => d !== dayValue));
    else setCustomDays([...customDays, dayValue]);
  };

  const formatForInput = (dateString) => {
    if (!dateString) return '';
    const d = new Date(dateString);
    const pad = (num) => String(num).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const handleEditClick = (task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description || '');
    setPriority(task.priority);
    setDueDate(task.dueDate ? formatForInput(task.dueDate) : '');
    const recType = typeof task.recurrence === 'string' ? task.recurrence : task.recurrence?.type || 'none';
    setRecurrenceType(recType);
    setCustomDays(typeof task.recurrence === 'object' ? task.recurrence.days || [] : []);
    setReminder(task.reminder || 0);
    setSoundType(task.soundType || 'chime');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setEditingTask(null);
    setTitle(''); setDescription(''); setPriority('medium'); setDueDate('');
    setRecurrenceType('none'); setCustomDays([]); setReminder(0); setSoundType('chime');
    setError('');
  };

  const handleSubmitTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (recurrenceType === 'custom' && customDays.length === 0) return setError('Select at least one day.');

    setIsSubmitting(true); setError('');
    const payload = {
      title, description, priority,
      recurrence: { type: recurrenceType, days: customDays },
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      reminder, soundType
    };

    try {
      if (editingTask) {
        const response = await api.put(`/tasks/${editingTask._id}`, payload);
        setTasks(tasks.map(t => t._id === editingTask._id ? response.data.data : t));
      } else {
        const response = await api.post('/tasks', payload);
        setTasks([response.data.data, ...tasks]);
      }
      resetForm();
    } catch (err) { setError('Failed to save task.'); }
    finally { setIsSubmitting(false); }
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(tasks.filter((task) => task._id !== id));
      if (editingTask?._id === id) resetForm();
    } catch (err) { setError('Failed to delete task.'); }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const response = await api.put(`/tasks/${id}`, { status: newStatus });
      setTasks(tasks.map((task) => (task._id === id ? response.data.data : task)));

      if (newStatus === 'completed') {
        playCompleteSound();
        const recType = typeof response.data.data.recurrence === 'string'
          ? response.data.data.recurrence
          : response.data.data.recurrence?.type;
        if (recType !== 'none') fetchTasks();
      }
    } catch (err) { setError('Failed to update task.'); }
  };

  const filteredTasks = useMemo(() => {
    if (activeTab === 'incoming') return tasks.filter(t => t.status !== 'completed');
    if (activeTab === 'history') return tasks.filter(t => t.status === 'completed');
    return tasks;
  }, [tasks, activeTab]);

  const groupedTasks = useMemo(() => {
    const groups = { overdue: [], today: [], tomorrow: [], upcoming: [], noDate: [], completed: [] };
    const now = new Date(); const todayStr = now.toDateString();
    const tomorrow = new Date(now); tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toDateString();

    filteredTasks.forEach(task => {
      if (task.status === 'completed') { groups.completed.push(task); return; }
      if (!task.dueDate) { groups.noDate.push(task); return; }
      const due = new Date(task.dueDate); const dueStr = due.toDateString();
      if (due < now && dueStr !== todayStr) groups.overdue.push(task);
      else if (dueStr === todayStr) groups.today.push(task);
      else if (dueStr === tomorrowStr) groups.tomorrow.push(task);
      else groups.upcoming.push(task);
    });
    return groups;
  }, [filteredTasks]);

  return (
    <div className="min-h-screen bg-slate-50/50 pb-12">
      <Navbar />

      {/* 👇 Alert Modal (only renders when alerts exist) */}
      <AlertModal
        alerts={activeAlerts}
        onDismiss={dismissAlert}
        onSnooze={snoozeAlert}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">

          {/* Form Column - Mobile par pehle */}
          <div className="lg:col-span-4 order-1">
            <div className={`bg-white rounded-3xl shadow-xl border p-5 md:p-8 lg:sticky lg:top-28 transition-colors duration-300 ${editingTask ? 'border-indigo-400 ring-2 ring-indigo-100' : 'border-slate-100'}`}>
              <div className="flex justify-between items-center mb-4 md:mb-6">
                <h2 className="text-lg md:text-xl font-bold">{editingTask ? 'Edit Task' : 'Add New Task'}</h2>
                {editingTask && <button onClick={resetForm} className="text-xs font-bold text-red-500 bg-red-50 px-2 py-1 rounded-md">Cancel</button>}
              </div>

              {error && <div className="mb-4 text-xs text-red-600 bg-red-50 p-2 rounded-lg">{error}</div>}

              <form onSubmit={handleSubmitTask} className="space-y-3 md:space-y-4">
                <div>
                  <label className="block text-xs md:text-sm font-semibold mb-1.5">Task Title *</label>
                  <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2.5 md:px-4 md:py-3 rounded-xl border bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm" placeholder="Meeting with client" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                  <div>
                    <label className="block text-xs md:text-sm font-semibold mb-1.5">Due Date</label>
                    <input type="datetime-local" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full px-3 py-2.5 md:px-4 md:py-3 rounded-xl border bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-xs md:text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs md:text-sm font-semibold mb-1.5">Repeat</label>
                    <select value={recurrenceType} onChange={(e) => setRecurrenceType(e.target.value)} className="w-full px-3 py-2.5 md:px-4 md:py-3 rounded-xl border bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-xs md:text-sm">
                      <option value="none">Never</option>
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="custom">Custom Days</option>
                    </select>
                  </div>
                </div>

                {recurrenceType === 'custom' && (
                  <div className="bg-indigo-50/50 p-3 md:p-4 rounded-xl border border-indigo-100 animate-fade-in">
                    <label className="block text-[10px] md:text-xs font-bold text-indigo-900 mb-2 uppercase tracking-wider">Select Days</label>
                    <div className="flex justify-between gap-1">
                      {daysOfWeek.map((day, idx) => (
                        <button key={idx} type="button" onClick={() => handleDayToggle(day.value)} className={`w-8 h-8 md:w-9 md:h-9 rounded-full text-[10px] md:text-xs font-bold transition-all ${customDays.includes(day.value) ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-100'}`}>
                          {day.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 md:gap-4 bg-amber-50/50 p-3 md:p-4 rounded-xl border border-amber-100">
                  <div>
                    <label className="block text-[10px] md:text-xs font-bold text-amber-900 mb-1.5 uppercase tracking-wider">Reminder</label>
                    <select value={reminder} onChange={(e) => setReminder(Number(e.target.value))} className="w-full px-2 py-1.5 md:px-3 md:py-2 rounded-lg border border-amber-200 bg-white text-xs md:text-sm outline-none">
                      <option value={0}>None</option>
                      <option value={5}>5m</option>
                      <option value={10}>10m</option>
                      <option value={15}>15m</option>
                      <option value={30}>30m</option>
                      <option value={60}>1h</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] md:text-xs font-bold text-amber-900 mb-1.5 uppercase tracking-wider">Sound</label>
                    <select value={soundType} onChange={(e) => setSoundType(e.target.value)} className="w-full px-2 py-1.5 md:px-3 md:py-2 rounded-lg border border-amber-200 bg-white text-xs md:text-sm outline-none">
                      <option value="chime">Chime</option>
                      <option value="bell">Bell</option>
                      <option value="beep">Beep</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs md:text-sm font-semibold mb-1.5">Description</label>
                  <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2.5 md:px-4 md:py-3 rounded-xl border bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none resize-none h-20 md:h-24 text-sm" placeholder="Details..." />
                </div>

                <div className="flex gap-2">
                  {['low', 'medium', 'high'].map((level) => (
                    <button key={level} type="button" onClick={() => setPriority(level)} className={`flex-1 py-1.5 md:py-2 rounded-xl text-[10px] md:text-xs font-bold capitalize border transition-all ${priority === level ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-500'}`}>
                      {level}
                    </button>
                  ))}
                </div>

                <button type="submit" disabled={isSubmitting} className={`w-full text-white font-bold py-3 md:py-3.5 rounded-xl transition-all shadow-lg text-sm md:text-base ${editingTask ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-slate-900 hover:bg-slate-800'}`}>
                  {isSubmitting ? 'Saving...' : editingTask ? 'Update Task' : 'Create Task'}
                </button>
              </form>
            </div>
          </div>

          {/* Task List Column */}
          <div className="lg:col-span-8 order-2">
            <div className="flex items-center gap-1 md:gap-2 mb-6 bg-slate-200/50 p-1 md:p-1.5 rounded-2xl overflow-x-auto whitespace-nowrap w-full sm:w-fit">
              {[{ id: 'all', label: 'All' }, { id: 'incoming', label: 'Incoming' }, { id: 'history', label: 'History' }].map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`px-4 md:px-5 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-bold transition-all ${activeTab === tab.id ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}>
                  {tab.label}
                </button>
              ))}
            </div>

            {loading ? <p>Loading...</p> : (
              <div className="space-y-6 md:space-y-8">
                {Object.entries(groupedTasks).map(([groupName, groupTasks]) => {
                  if (groupTasks.length === 0) return null;
                  const titles = { overdue: '⚠️ Overdue', today: '🔥 Due Today', tomorrow: '⏳ Due Tomorrow', upcoming: '📅 Upcoming', noDate: '📌 No Date', completed: '✅ History' };
                  return (
                    <div key={groupName}>
                      <h3 className="text-xs md:text-sm font-extrabold uppercase tracking-wider mb-3 md:mb-4 text-slate-600">{titles[groupName]} ({groupTasks.length})</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                        {groupTasks.map(task => (
                          <TaskCard key={task._id} task={task} onDelete={handleDeleteTask} onStatusChange={handleStatusChange} onEdit={handleEditClick} />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
export default Dashboard;