// Synthesizes authentic resonant bell (Đại Hồng Chung / Singing Bowl) and Wooden Fish (Mõ)
// using standard Web Audio API without relying on external MP3 files.

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playZenBell() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Frequencies simulating a Tibetan singing bowl / Buddhist temple bell
    const baseFreq = 432; // Calming 432Hz fundamental
    const harmonics = [1, 2.01, 3.02, 4.2, 5.4];
    const gains = [0.6, 0.35, 0.2, 0.1, 0.05];

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.01, now);
    masterGain.gain.exponentialRampToValueAtTime(0.7, now + 0.04);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 5.5);
    masterGain.connect(ctx.destination);

    harmonics.forEach((harmonicRatio, idx) => {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * harmonicRatio, now);

      // Subtle detune to give natural shimmer/vibration
      osc.detune.setValueAtTime((idx - 2) * 4, now);

      oscGain.gain.setValueAtTime(gains[idx], now);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 5.0 - idx * 0.5);

      osc.connect(oscGain);
      oscGain.connect(masterGain);

      osc.start(now);
      osc.stop(now + 5.5);
    });
  } catch (err) {
    console.error('Audio playback failed:', err);
  }
}

export function playWoodenFish() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Wooden fish sound: quick hollow percussive burst with low-frequency resonance
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.12);

    gain.gain.setValueAtTime(0.8, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.2);
  } catch (err) {
    console.error('Wooden fish playback failed:', err);
  }
}
