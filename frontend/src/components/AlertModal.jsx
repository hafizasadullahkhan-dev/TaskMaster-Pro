const AlertModal = ({ alerts, onDismiss, onSnooze }) => {
  if (!alerts || alerts.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-amber-50 border-b border-amber-100 p-5 md:p-6 rounded-t-3xl">
          <div className="flex items-center justify-center mb-3">
            <div className="bg-amber-100 p-3 rounded-full">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-8 w-8 text-amber-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
            </div>
          </div>
          <h2 className="text-xl md:text-2xl font-extrabold text-center text-slate-900">
            {alerts.length === 1 ? 'Task Alert' : `${alerts.length} Task Alerts`}
          </h2>
          <p className="text-center text-slate-600 text-sm mt-1">
            Sound band karne ke liye Dismiss ya Snooze click karein
          </p>
        </div>

        {/* Alerts List */}
        <div className="p-4 md:p-5 space-y-3">
          {alerts.map((alert) => (
            <div
              key={alert.key}
              className="bg-slate-50 border border-slate-200 rounded-2xl p-4"
            >
              <p className="text-[10px] uppercase tracking-wider font-bold text-amber-600 mb-1">
                {alert.type === 'reminder' ? '⏰ Reminder' : '🔔 Due Now'}
              </p>
              <h3 className="font-bold text-slate-800 text-sm md:text-base mb-1">
                {alert.task.title}
              </h3>
              {alert.task.dueDate && (
                <p className="text-xs text-slate-500 mb-3">
                  Due:{' '}
                  {new Date(alert.task.dueDate).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              )}

              <div className="flex gap-2">
                <button
                  onClick={() => onDismiss(alert.key)}
                  className="flex-1 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 rounded-lg transition-colors"
                >
                  Dismiss
                </button>
                <button
                  onClick={() => onSnooze(alert.key, 5)}
                  className="flex-1 bg-amber-100 hover:bg-amber-200 text-amber-700 text-xs font-bold py-2.5 rounded-lg transition-colors"
                >
                  Snooze 5m
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Dismiss All (only when multiple) */}
        {alerts.length > 1 && (
          <div className="px-4 md:px-5 pb-4 md:pb-5">
            <button
              onClick={() => alerts.forEach((a) => onDismiss(a.key))}
              className="w-full bg-red-50 hover:bg-red-100 text-red-600 text-sm font-bold py-3 rounded-xl transition-colors"
            >
              Dismiss All
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AlertModal;