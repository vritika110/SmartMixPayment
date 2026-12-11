/**
 * Plays a crisp Paytm-style two-tone chime via Web Audio API,
 * followed by optional spoken voice announcement via SpeechSynthesis.
 */
export function playSoundboxChimeAndSpeak(text, lang = 'hi-IN') {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      const notes = [
        { freq: 880, start: 0, duration: 0.12 },
        { freq: 1174.66, start: 0.13, duration: 0.18 },
      ];

      notes.forEach(({ freq, start, duration }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + start);
        gain.gain.setValueAtTime(0.001, now + start);
        gain.gain.exponentialRampToValueAtTime(0.18, now + start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + start);
        osc.stop(now + start + duration + 0.02);
      });
    }
  } catch {
    // AudioContext blocked or unavailable
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window && text) {
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang;
      utter.rate = 0.98;
      utter.pitch = 1.02;
      const voices = window.speechSynthesis.getVoices();
      const matched =
        voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(lang.split('-')[0].toLowerCase()));
      if (matched) {
        utter.voice = matched;
      }
      setTimeout(() => window.speechSynthesis.speak(utter), 260);
    } catch {
      // SpeechSynthesis unavailable
    }
  }
}

export function stopSoundboxSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
