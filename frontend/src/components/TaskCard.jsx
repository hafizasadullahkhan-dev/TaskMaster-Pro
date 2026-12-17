const TaskCard = ({ task, onDelete, onStatusChange, onEdit }) => {
  const priorityColors = {
    high: 'bg-rose-50 text-rose-600 border-rose-200',
    medium: 'bg-amber-50 text-amber-600 border-amber-200',
    low: 'bg-emerald-50 text-emerald-600 border-emerald-200',
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const formatDueDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    const isOverdue = date < now && task.status !== 'completed';
    const timeString = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    if (isToday) return { text: `Today, ${timeString}`, color: 'text-amber-600 bg-amber-50' };
    if (isOverdue) return { text: `Overdue: ${dateStr}`, color: 'text-rose-600 bg-rose-50 font-bold' };
    return { text: `${dateStr}, ${timeString}`, color: 'text-indigo-600 bg-indigo-50' };
  };

  const getRecurrenceText = () => {
    if (!task.recurrence || task.recurrence.type === 'none' || task.recurrence === 'none') return null;
    if (task.recurrence.type === 'custom' && task.recurrence.days.length > 0) {
      const daysMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      return `Repeats on ${task.recurrence.days.sort().map(d => daysMap[d]).join(', ')}`;
    }
    return `Repeats ${typeof task.recurrence === 'string' ? task.recurrence : task.recurrence.type}`;
  };

  const dateInfo = formatDueDate(task.dueDate);
  const recurrenceText = getRecurrenceText();

  return (
    <div className={`animate-fade-in bg-white rounded-2xl p-4 md:p-5 border transition-all duration-300 group hover:-translate-y-1 hover:shadow-xl ${
      task.status === 'completed' ? 'border-emerald-100 opacity-80 bg-emerald-50/30' : 'border-slate-200 shadow-sm'
    }`}>
      <div className="flex justify-between items-start mb-2 md:mb-3">
        <div>
          <h3 className={`font-bold text-base md:text-lg leading-tight ${task.status === 'completed' ? 'line-through text-slate-500' : 'text-slate-800'}`}>
            {task.title}
          </h3>
          {recurrenceText && <span className="text-[10px] text-indigo-500 font-semibold flex items-center gap-1 mt-1">🔄 {recurrenceText}</span>}
          {task.reminder > 0 && task.status !== 'completed' && (
            <span className="text-[10px] text-amber-600 font-semibold flex items-center gap-1 mt-1">🔔 {task.reminder} mins before</span>
          )}
        </div>
        <span className={`text-[9px] md:text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-md border ${priorityColors[task.priority]}`}>
          {task.priority}
        </span>
      </div>

      <p className="text-slate-500 text-xs md:text-sm mb-3 md:mb-4 line-clamp-2">{task.description || 'No description'}</p>

      <div className="flex flex-wrap gap-2 mb-3 md:mb-4">
        {dateInfo && (
          <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] md:text-xs font-semibold ${dateInfo.color}`}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 md:h-3.5 md:w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            {dateInfo.text}
          </div>
        )}
        
        {task.status === 'completed' && task.completedAt && (
          <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] md:text-xs font-semibold text-emerald-700 bg-emerald-100/50">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 md:h-3.5 md:w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
            Done: {formatDateTime(task.completedAt)}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-3 md:pt-4 border-t border-slate-100">
        <span className={`text-[10px] md:text-xs font-bold px-2 py-1 md:px-3 md:py-1.5 rounded-lg ${
          task.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
        }`}>
          {task.status.toUpperCase()}
        </span>
        
        {/* 👇 Mobile Friendly Buttons (Always visible on mobile) */}
        <div className="flex gap-1.5 md:gap-2 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-200">
          <button onClick={() => onEdit(task)} className="text-[10px] md:text-xs bg-indigo-50 text-indigo-600 hover:bg-indigo-500 hover:text-white px-2 py-1.5 md:px-3 md:py-1.5 rounded-lg font-semibold transition-colors">Edit</button>
          
          {task.status === 'completed' ? (
            <button onClick={() => onStatusChange(task._id, 'pending')} className="text-[10px] md:text-xs bg-amber-100 text-amber-700 hover:bg-amber-200 px-2 py-1.5 md:px-3 md:py-1.5 rounded-lg font-semibold transition-colors">Reopen</button>
          ) : (
            <button onClick={() => onStatusChange(task._id, 'completed')} className="text-[10px] md:text-xs bg-emerald-500 hover:bg-emerald-600 text-white px-2 py-1.5 md:px-3 md:py-1.5 rounded-lg font-semibold shadow-sm transition-colors">Done</button>
          )}
          
          <button onClick={() => onDelete(task._id)} className="text-[10px] md:text-xs bg-red-50 text-red-600 hover:bg-red-500 hover:text-white px-2 py-1.5 md:px-3 md:py-1.5 rounded-lg font-semibold transition-colors">Delete</button>
        </div>
      </div>
    </div>
  );
};
export default TaskCard;