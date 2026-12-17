import { useState, useEffect, useMemo } from 'react';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import TaskCard from '../components/TaskCard';

const CalendarPage = () => {
  const [tasks, setTasks] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await api.get('/tasks');
        setTasks(response.data.data);
      } catch (err) { console.error(err); }
    };
    fetchTasks();
  }, []);

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]; // Short names for mobile

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const selectedDateTasks = useMemo(() => {
    return tasks.filter(task => {
      if (!task.dueDate) return false;
      const taskDate = new Date(task.dueDate);
      return taskDate.getDate() === selectedDate.getDate() &&
             taskDate.getMonth() === selectedDate.getMonth() &&
             taskDate.getFullYear() === selectedDate.getFullYear();
    });
  }, [tasks, selectedDate]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      const response = await api.put(`/tasks/${id}`, { status: newStatus });
      setTasks(tasks.map((task) => (task._id === id ? response.data.data : task)));
    } catch (err) { console.error(err); }
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(tasks.filter((task) => task._id !== id));
    } catch (err) { console.error(err); }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-12">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 md:pt-10">
        
        <div className="mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900">Calendar & History</h1>
          <p className="text-slate-500 text-sm md:text-base mt-1">View your scheduled tasks by date.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
          
          {/* Calendar Grid */}
          <div className="lg:col-span-2 bg-white p-4 md:p-6 rounded-3xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-center mb-4 md:mb-6">
              <h2 className="text-lg md:text-xl font-bold text-slate-800">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h2>
              <div className="flex gap-1 md:gap-2">
                <button onClick={prevMonth} className="p-1.5 md:p-2 hover:bg-slate-100 rounded-lg">←</button>
                <button onClick={nextMonth} className="p-1.5 md:p-2 hover:bg-slate-100 rounded-lg">→</button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center mb-2">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => ( // Short names for mobile
                <div key={i} className="text-[10px] md:text-xs font-bold text-slate-400 py-1 md:py-2">{day}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                <div key={`empty-${i}`} className="h-12 md:h-20"></div>
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
                const isSelected = date.toDateString() === selectedDate.toDateString();
                const isToday = date.toDateString() === new Date().toDateString();
                const hasTasks = tasks.some(t => t.dueDate && new Date(t.dueDate).toDateString() === date.toDateString());

                return (
                  <div 
                    key={day} 
                    onClick={() => setSelectedDate(date)}
                    className={`h-12 md:h-20 p-1 md:p-2 border rounded-lg md:rounded-xl cursor-pointer transition-all flex flex-col items-center justify-center relative
                      ${isSelected ? 'border-indigo-600 bg-indigo-50' : 'border-transparent hover:bg-slate-50'}
                    `}
                  >
                    <span className={`text-[11px] md:text-sm font-bold ${isToday ? 'bg-indigo-600 text-white w-5 h-5 md:w-7 md:h-7 flex items-center justify-center rounded-full' : 'text-slate-700'}`}>
                      {day}
                    </span>
                    {hasTasks && <div className="w-1 h-1 md:w-1.5 md:h-1.5 bg-amber-500 rounded-full absolute bottom-1 md:bottom-2"></div>}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Date Tasks */}
          <div className="bg-white p-4 md:p-6 rounded-3xl shadow-sm border border-slate-200 h-auto lg:h-150 overflow-y-auto">
            <h3 className="text-sm md:text-lg font-bold text-slate-800 border-b pb-3 md:pb-4 mb-3 md:mb-4">
              {selectedDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </h3>
            
            {selectedDateTasks.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-slate-400 text-sm">No tasks for this date.</p>
              </div>
            ) : (
              <div className="space-y-3 md:space-y-4">
                {selectedDateTasks.map(task => (
                  <TaskCard key={task._id} task={task} onDelete={handleDeleteTask} onStatusChange={handleStatusChange} />
                ))}
              </div>
            )}
          </div>
        </div>

      </main>
    </div>
  );
};

export default CalendarPage;