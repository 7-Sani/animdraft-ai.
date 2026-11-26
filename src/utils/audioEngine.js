/**
 * Shared Browser Audio, Web Speech TTS & Web Audio WAV Synthesis Engine.
 * Fixes Chrome speechSynthesis stalled queues / missing voice selection,
 * adds WAV synthesis & local audio file playback for Studio & Dashboard.
 */

export const VOICE_PROFILES = {
  Rohan: { pitch: 0.96, rate: 1.0, gender: 'male', langHints: ['en-IN', 'hi-IN', 'en'] },
  Aditi: { pitch: 1.14, rate: 1.02, gender: 'female', langHints: ['en-IN', 'hi-IN', 'en'] },
  Priya: { pitch: 1.16, rate: 1.0, gender: 'female', langHints: ['en-IN', 'hi-IN', 'en'] },
  Kabir: { pitch: 0.84, rate: 0.94, gender: 'male', langHints: ['hi-IN', 'en-IN', 'en'] },
  Elara: { pitch: 1.12, rate: 0.98, gender: 'female', langHints: ['en-GB', 'en-US', 'en'] },
  sarah: { pitch: 1.12, rate: 1.0, gender: 'female', langHints: ['en-US', 'en-GB', 'en'] },
  david: { pitch: 0.88, rate: 0.96, gender: 'male', langHints: ['en-US', 'en-GB', 'en'] },
  marcus: { pitch: 0.82, rate: 0.95, gender: 'male', langHints: ['en-US', 'en'] },
  rohan: { pitch: 0.96, rate: 1.0, gender: 'male', langHints: ['en-IN', 'hi-IN', 'en'] },
  priya: { pitch: 1.15, rate: 1.0, gender: 'female', langHints: ['en-IN', 'hi-IN', 'en'] },
  kabir: { pitch: 0.84, rate: 0.94, gender: 'male', langHints: ['hi-IN', 'en-IN', 'en'] }
};

export const SFX_PRESETS = [
  { id: 'chime', label: 'Story Chime', durationSec: 2.2 },
  { id: 'ambient', label: 'Valley Breeze Pad', durationSec: 4.0 },
  { id: 'whoosh', label: 'Scene Transition', durationSec: 1.4 },
  { id: 'sparkle', label: 'Magic Sparkle', durationSec: 2.0 }
];

let activeFallbackTimer = null;
let activeFallbackCtx = null;

function clearFallbackPlayback() {
  if (activeFallbackTimer) {
    clearTimeout(activeFallbackTimer);
    activeFallbackTimer = null;
  }
  if (activeFallbackCtx) {
    try {
      activeFallbackCtx.close();
    } catch {
      // Ignore Web Audio close errors
    }
    activeFallbackCtx = null;
  }
}

/**
 * Stop any ongoing speech synthesis or Web Audio fallback preview.
 */
export function stopDialogue() {
  clearFallbackPlayback();
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore browser speech cancellation error
    }
  }
}

/**
 * Select the best matching system SpeechSynthesisVoice for a character profile.
 */
function pickMatchingVoice(profile) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices?.() || [];
  if (!voices.length) return null;

  const femaleHints = ['female', 'woman', 'zira', 'hazel', 'aria', 'jenny', 'neerja', 'swara', 'heera', 'veena', 'samantha', 'victoria', 'google uk english female', 'google हिन्दी'];
  const maleHints = ['male', 'man', 'david', 'mark', 'ravi', 'prabhat', 'george', 'daniel', 'alex', 'google uk english male'];
  const genderHints = profile.gender === 'female' ? femaleHints : maleHints;

  for (const lang of profile.langHints) {
    const matching = voices.filter((v) => (v.lang || '').toLowerCase().startsWith(lang.toLowerCase()));
    const gendered = matching.find((v) => genderHints.some((h) => (v.name || '').toLowerCase().includes(h)));
    if (gendered) return gendered;
    if (matching[0]) return matching[0];
  }
  return voices.find((v) => genderHints.some((h) => (v.name || '').toLowerCase().includes(h))) || voices[0];
}

/**
 * Generate a real PCM WAV Blob & Object URL for Web Audio / <audio> playback and download.
 */
export function createSynthesizedWavUrl({ presetId = 'voice_cadence', durationSec = 2.6, seedText = '' } = {}) {
  const sampleRate = 22050;
  const numSamples = Math.max(8000, Math.floor(sampleRate * durationSec));
  const dataBytes = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);

  const writeStr = (offset, s) => {
    for (let i = 0; i < s.length; i += 1) {
      view.setUint8(offset + i, s.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataBytes, true);

  let hash = 0;
  for (let i = 0; i < seedText.length; i += 1) {
    hash = ((hash << 5) - hash + seedText.charCodeAt(i)) | 0;
  }

  for (let i = 0; i < numSamples; i += 1) {
    const t = i / sampleRate;
    const progress = t / durationSec;
    let sample;

    if (presetId === 'whoosh') {
      const env = Math.sin(Math.PI * progress);
      const sweepFreq = 140 + 460 * Math.sin(Math.PI * progress);
      const noise = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
      const white = (noise - Math.floor(noise)) * 2 - 1;
      sample = (0.45 * Math.sin(2 * Math.PI * sweepFreq * t) + 0.35 * white) * env * 0.36;
    } else if (presetId === 'ambient') {
      const env = Math.min(1, t * 2) * Math.min(1, (durationSec - t) * 1.5);
      sample = (
        0.4 * Math.sin(2 * Math.PI * 220 * t) +
        0.3 * Math.sin(2 * Math.PI * 277.18 * t) +
        0.25 * Math.sin(2 * Math.PI * 329.63 * t)
      ) * env * 0.25;
    } else if (presetId === 'sparkle') {
      const step = Math.floor(t * 7);
      const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1318.51];
      const f = notes[step % notes.length];
      const localEnv = Math.exp(-((t * 7) % 1) * 4.5) * (1 - progress * 0.4);
      sample = Math.sin(2 * Math.PI * f * t) * localEnv * 0.32;
    } else {
      // 'chime' or subtle voice-cadence audio track bed
      const notes = [392.0, 493.88, 587.33, 783.99];
      const idx = Math.min(notes.length - 1, Math.floor(progress * notes.length));
      const baseFreq = notes[idx] + ((Math.abs(hash) % 5) * 4);
      const noteProgress = (progress * notes.length) % 1;
      const env = Math.sin(Math.PI * Math.min(1, t * 5)) * Math.exp(-noteProgress * 2.2) * (1 - progress * 0.35);
      sample = (0.7 * Math.sin(2 * Math.PI * baseFreq * t) + 0.25 * Math.sin(4 * Math.PI * baseFreq * t)) * env * 0.28;
    }

    const clamped = Math.max(-1, Math.min(1, sample));
    view.setInt16(44 + i * 2, Math.round(clamped * 32767), true);
  }

  const blob = new Blob([buffer], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}

/**
 * Play a short Web Audio verification cue when OS SpeechSynthesis voices are unavailable.
 */
function playWebAudioFallback({ durationMs = 1500, volume = 0.8, pitch = 1.0, onEnd }) {
  clearFallbackPlayback();
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    activeFallbackTimer = setTimeout(() => {
      activeFallbackTimer = null;
      if (onEnd) onEnd();
    }, 600);
    return;
  }

  try {
    const ctx = new AudioCtx();
    activeFallbackCtx = ctx;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const notes = [330 * pitch, 392 * pitch, 440 * pitch, 494 * pitch];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.14);
      gain.gain.setValueAtTime(0.001, now + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.02, volume * 0.14), now + i * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 0.35);
    });

    activeFallbackTimer = setTimeout(() => {
      clearFallbackPlayback();
      if (onEnd) onEnd();
    }, Math.max(900, Math.min(2600, durationMs)));
  } catch {
    if (onEnd) onEnd();
  }
}

/**
 * Speak dialogue robustly with Chrome resume unlock, best matching voice,
 * real volume/rate/pitch control, and Web Audio fallback if no TTS engine is active.
 */
export function speakDialogue({
  text,
  voiceId = 'Rohan',
  volume = 80,
  rate = 1.0,
  pitchOverride = null,
  onStart,
  onEnd,
  onFallbackUsed
}) {
  const cleanText = String(text || '').trim();
  if (!cleanText) {
    if (onEnd) onEnd();
    return false;
  }

  const profile = VOICE_PROFILES[voiceId] || VOICE_PROFILES.Rohan;
  const clampedVol = Math.max(0, Math.min(1, Number(volume) / 100));
  if (clampedVol <= 0.001) {
    if (onEnd) onEnd();
    return false;
  }

  stopDialogue();

  const hasSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
  if (!hasSpeech) {
    if (onStart) onStart();
    if (onFallbackUsed) onFallbackUsed();
    playWebAudioFallback({ durationMs: 1400, volume: clampedVol, pitch: profile.pitch, onEnd });
    return true;
  }

  let finished = false;
  let started = false;
  let safetyTimer = null;

  const finishOnce = () => {
    if (finished) return;
    finished = true;
    if (safetyTimer) clearTimeout(safetyTimer);
    if (onEnd) onEnd();
  };

  const utterance = new window.SpeechSynthesisUtterance(cleanText);
  utterance.volume = clampedVol;
  utterance.rate = Math.max(0.5, Math.min(2.0, rate || profile.rate));
  utterance.pitch = pitchOverride ?? profile.pitch;

  const matched = pickMatchingVoice(profile);
  if (matched) utterance.voice = matched;

  utterance.onstart = () => {
    started = true;
    if (onStart) onStart();
  };
  utterance.onend = () => finishOnce();
  utterance.onerror = () => {
    if (!started) {
      if (onFallbackUsed) onFallbackUsed();
      playWebAudioFallback({ durationMs: 1200, volume: clampedVol, pitch: profile.pitch, onEnd: finishOnce });
    } else {
      finishOnce();
    }
  };

  try {
    // Chrome pause-queue recovery
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    if (onStart) onStart();
    window.speechSynthesis.speak(utterance);
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }

    // Watchdog in case headless/system SpeechSynthesis silently stalls without firing onend
    const estMs = Math.max(4000, Math.min(25000, cleanText.length * 85));
    safetyTimer = setTimeout(() => {
      if (!finished && !window.speechSynthesis.speaking) {
        if (!started) {
          if (onFallbackUsed) onFallbackUsed();
          playWebAudioFallback({ durationMs: 1100, volume: clampedVol, pitch: profile.pitch, onEnd: finishOnce });
        } else {
          finishOnce();
        }
      }
    }, estMs);
    return true;
  } catch {
    if (onFallbackUsed) onFallbackUsed();
    playWebAudioFallback({ durationMs: 1200, volume: clampedVol, pitch: profile.pitch, onEnd: finishOnce });
    return true;
  }
}
