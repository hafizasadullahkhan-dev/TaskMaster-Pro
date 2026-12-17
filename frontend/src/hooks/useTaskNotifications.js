import { useEffect, useRef, useState } from 'react';
import { startRingtone } from '../utils/playSound';

export const useTaskNotifications = (tasks) => {
  const audioUnlocked = useRef(false);
  const ringtoneStop = useRef(null);
  const activeAlertsRef = useRef([]);
  const snoozeTimers = useRef([]);

  const [activeAlerts, setActiveAlerts] = useState([]);

  // Keep ref in sync (check loop ke liye)
  useEffect(() => {
    activeAlertsRef.current = activeAlerts;
  }, [activeAlerts]);

  // 🔓 Unlock audio on first user interaction (browser policy)
  useEffect(() => {
    const unlock = () => {
      if (audioUnlocked.current) return;
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) {
          const ctx = new AudioContext();
          if (ctx.state === 'suspended') ctx.resume();
          audioUnlocked.current = true;
        }
      } catch (e) {
        /* ignore */
      }
    };

    window.addEventListener('click', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    window.addEventListener('touchstart', unlock, { once: true });

    return () => {
      window.removeEventListener('click', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
    };
  }, []);

  // 🔔 Manage ringtone based on active alerts
  // - Alerts > 0 = ringtone play (if not already)
  // - Alerts = 0 = ringtone stop
  useEffect(() => {
    if (activeAlerts.length > 0 && !ringtoneStop.current) {
      const soundType = activeAlerts[0]?.task?.soundType || 'chime';
      ringtoneStop.current = startRingtone(soundType);
    } else if (activeAlerts.length === 0 && ringtoneStop.current) {
      ringtoneStop.current();
      ringtoneStop.current = null;
    }
  }, [activeAlerts]);

  // 🕐 Check loop — every 1 second (exact-time accuracy)
  useEffect(() => {
    const checkNotifications = () => {
      const now = new Date();
      const today = now.toDateString();

      tasks.forEach((task) => {
        if (task.status === 'completed' || !task.dueDate) return;
        const due = new Date(task.dueDate);

        // ⏰ 1) Reminder check (due time se pehle)
        if (task.reminder > 0) {
          const reminderTime = new Date(due.getTime() - task.reminder * 60000);
          if (now >= reminderTime && now < due) {
            const key = `remind_${task._id}_${task.dueDate}`;
            const dismissedDate = localStorage.getItem(key);

            // Fire karein agar aaj dismiss nahi kiya
            if (dismissedDate !== today) {
              setActiveAlerts((prev) => {
                if (prev.some((a) => a.key === key)) return prev;
                return [
                  ...prev,
                  { key, taskId: task._id, type: 'reminder', task },
                ];
              });
            }
          }
        }

        // 🔔 2) Due time check (exact time)
        if (now >= due) {
          const key = `due_${task._id}_${task.dueDate}`;
          const dismissedDate = localStorage.getItem(key);

          if (dismissedDate !== today) {
            setActiveAlerts((prev) => {
              if (prev.some((a) => a.key === key)) return prev;
              return [...prev, { key, taskId: task._id, type: 'due', task }];
            });
          }
        }
      });
    };

    checkNotifications();
    const interval = setInterval(checkNotifications, 1000);
    return () => clearInterval(interval);
  }, [tasks]);

  // ✅ Dismiss: sound stop + aaj dobara nahi bajegi
  const dismissAlert = (alertKey) => {
    localStorage.setItem(alertKey, new Date().toDateString());
    setActiveAlerts((prev) => prev.filter((a) => a.key !== alertKey));
  };

  // 💤 Snooze: sound stop + X minutes baad wapas aayegi
  const snoozeAlert = (alertKey, minutes = 5) => {
    const alert = activeAlertsRef.current.find((a) => a.key === alertKey);
    if (!alert) return;

    // Original alert aaj dobara na aaye
    localStorage.setItem(alertKey, new Date().toDateString());

    // Active se remove karein (sound band ho jayegi agar yeh last thi)
    setActiveAlerts((prev) => prev.filter((a) => a.key !== alertKey));

    // Snooze timer
    const timer = setTimeout(() => {
      const newKey = `snooze_${alert.taskId}_${Date.now()}`;
      setActiveAlerts((prev) => [
        ...prev,
        { key: newKey, taskId: alert.taskId, type: alert.type, task: alert.task },
      ]);
    }, minutes * 60000);

    snoozeTimers.current.push(timer);
  };

  // 🧹 Cleanup on unmount
  useEffect(() => {
    return () => {
      if (ringtoneStop.current) {
        ringtoneStop.current();
        ringtoneStop.current = null;
      }
      snoozeTimers.current.forEach(clearTimeout);
    };
  }, []);

  return { activeAlerts, dismissAlert, snoozeAlert };
};