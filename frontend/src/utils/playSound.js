export const playSound = (type = 'chime') => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    const ctx = new AudioContext();
    if (ctx.state === 'suspended') ctx.resume();

    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    const now = ctx.currentTime;

    if (type === 'chime') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(1108.73, now + 0.1);
      gainNode.gain.setValueAtTime(0.1, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      osc.start(now);
      osc.stop(now + 0.8);
    } else if (type === 'bell') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(659.25, now);
      osc.frequency.setValueAtTime(783.99, now + 0.15);
      gainNode.gain.setValueAtTime(0.2, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
      osc.start(now);
      osc.stop(now + 1.2);
    } else if (type === 'beep') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(440, now);
      gainNode.gain.setValueAtTime(0.05, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (type === 'complete') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(554.37, now + 0.12);
      osc.frequency.setValueAtTime(659.25, now + 0.24);
      gainNode.gain.setValueAtTime(0.12, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
      osc.start(now);
      osc.stop(now + 0.9);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      gainNode.gain.setValueAtTime(0.1, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      osc.start(now);
      osc.stop(now + 0.6);
    }

    setTimeout(() => {
      if (ctx.state !== 'closed') ctx.close().catch(() => {});
    }, 1500);
  } catch (e) {
    console.error('Audio play failed', e);
  }
};

export const playSuccessSound = () => playSound('chime');
export const playCompleteSound = () => playSound('complete');

// ==========================================
// 🔔 CONTINUOUS RINGTONE (Alarm-style)
// ==========================================
// Play karta hai gentle 2-note melody, phir 3.5s pause, phir repeat.
// Return: stop function (call karein to ringtone band ho jayegi)
export const startRingtone = (type = 'chime') => {
  let stopped = false;
  let repeatTimeout = null;

  // Gentle melodies — short, low-volume, not irritating
  const melodies = {
    chime: [
      { freq: 880, start: 0, dur: 0.25 },       // A5
      { freq: 1108.73, start: 0.18, dur: 0.3 }, // C#6
    ],
    bell: [
      { freq: 659.25, start: 0, dur: 0.35 },    // E5
      { freq: 783.99, start: 0.25, dur: 0.4 },  // G5
    ],
    beep: [
      { freq: 523.25, start: 0, dur: 0.15 },    // C5
      { freq: 523.25, start: 0.22, dur: 0.15 }, // C5 (double beep)
    ],
  };

  const playOnce = () => {
    if (stopped) return;

    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;

      const ctx = new AudioContext();
      if (ctx.state === 'suspended') ctx.resume();

      const now = ctx.currentTime;
      const notes = melodies[type] || melodies.chime;

      notes.forEach((note) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine'; // 🎵 Sine = softest wave, never harsh
        osc.frequency.setValueAtTime(note.freq, now + note.start);

        // Gentle volume envelope (0 → 0.07 → 0)
        gain.gain.setValueAtTime(0.001, now + note.start);
        gain.gain.linearRampToValueAtTime(0.07, now + note.start + 0.02);
        gain.gain.exponentialRampToValueAtTime(
          0.001,
          now + note.start + note.dur
        );

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + note.start);
        osc.stop(now + note.start + note.dur + 0.05);
      });

      // Context cleanup after melody finishes
      setTimeout(() => {
        if (ctx.state !== 'closed') ctx.close().catch(() => {});
      }, 1500);
    } catch (e) {
      console.error('Ringtone play failed', e);
    }

    // 🔁 Next repeat after 3.5 seconds (4s total cycle)
    repeatTimeout = setTimeout(playOnce, 3500);
  };

  playOnce();

  // Return stop function
  return () => {
    stopped = true;
    if (repeatTimeout) clearTimeout(repeatTimeout);
  };
};