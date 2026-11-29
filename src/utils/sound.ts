let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  startTimeOffset = 0,
  volume = 0.14,
  type: OscillatorType = 'sine',
) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime + startTimeOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio context blocks in restricted environments
  }
}

export function playTapChime(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0.14, 0, 0.1, 'sine'); // C5
}

export function playSuccessChime(enabled: boolean) {
  if (!enabled) return;
  // Warm major triad xylophone chime: C5 - E5 - G5 - C6
  playTone(523.25, 0.22, 0, 0.13, 'triangle');
  playTone(659.25, 0.22, 0.09, 0.13, 'triangle');
  playTone(783.99, 0.26, 0.18, 0.14, 'triangle');
  playTone(1046.5, 0.42, 0.27, 0.15, 'sine');
}

export function playGentleNudge(enabled: boolean) {
  if (!enabled) return;
  // Soft low marimba double-tap, never harsh
  playTone(261.63, 0.14, 0, 0.09, 'sine');
  playTone(220.0, 0.18, 0.1, 0.08, 'sine');
}

export function playFanfare(enabled: boolean) {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 659.25, 1046.5];
  const offsets = [0, 0.11, 0.22, 0.34, 0.46];
  notes.forEach((freq, idx) => {
    playTone(freq, idx === notes.length - 1 ? 0.55 : 0.2, offsets[idx], 0.14, 'triangle');
  });
}

export function stopSpeaking() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore speech synthesis errors
  }
}

export function speakPrompt(text: string, enabled: boolean) {
  if (!enabled) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.92;
    utterance.pitch = 1.08;
    utterance.volume = 0.95;

    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find(
        (v) =>
          v.lang.startsWith('en') &&
          (v.name.includes('Samantha') ||
            v.name.includes('Google US English') ||
            v.name.includes('Natural') ||
            v.name.includes('Aria')),
      ) || voices.find((v) => v.lang.startsWith('en'));

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis restrictions
  }
}
