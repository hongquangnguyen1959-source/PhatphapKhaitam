// High-Fidelity Acoustic Physical Synthesis for Buddhist Temple Sounds:
// 1. Mộc Ngư (Wooden Fish / Muyu): Authentic deep hollow resonant wooden clack ("Cốc!")
// 2. Đại Hồng Chung / Chuông Chánh Niệm: Tibetan Singing Bowl / Temple Bell with rich soothing shimmer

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

/**
 * Authentic Buddhist Wooden Fish (Mộc Ngư / Muyu)
 * Recreates the physical acoustic properties:
 * - Wood stick strike impact (short noise impulse burst)
 * - Hollow wooden cavity resonant body (540Hz - 600Hz fundamental + 1150Hz overtone)
 * - Acoustic wooden chamber bandpass filtering with organic exponential decay
 */
export function playWoodenFish() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(1.0, now);
    masterGain.connect(ctx.destination);

    // ================= 1. INITIAL WOODEN STRIKE (TRANSIENT CLICK) =================
    // Generates the crisp physical impact of the wooden mallet hitting the wood shell
    const bufferSize = ctx.sampleRate * 0.025; // 25ms impulse
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.2));
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(2400, now);
    noiseFilter.Q.setValueAtTime(3.0, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.5, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterGain);

    noiseSource.start(now);
    noiseSource.stop(now + 0.03);

    // ================= 2. HOLLOW WOODEN CAVITY BODY (FUNDAMENTAL RESONANCE) =================
    // Main hollow body resonance: ~560Hz with subtle pitch envelope (wood tension)
    const bodyOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    const bodyFilter = ctx.createBiquadFilter();

    bodyOsc.type = 'sine';
    bodyOsc.frequency.setValueAtTime(610, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(530, now + 0.035);
    bodyOsc.frequency.exponentialRampToValueAtTime(510, now + 0.18);

    bodyFilter.type = 'bandpass';
    bodyFilter.frequency.setValueAtTime(550, now);
    bodyFilter.Q.setValueAtTime(5.5, now); // Natural wooden cavity Q-factor

    bodyGain.gain.setValueAtTime(0.9, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    bodyOsc.connect(bodyFilter);
    bodyFilter.connect(bodyGain);
    bodyGain.connect(masterGain);

    bodyOsc.start(now);
    bodyOsc.stop(now + 0.25);

    // ================= 3. SECONDARY OVERTONE (SLIT RESONANCE) =================
    // Slit and upper chamber resonance (~1120Hz)
    const overtoneOsc = ctx.createOscillator();
    const overtoneGain = ctx.createGain();

    overtoneOsc.type = 'triangle';
    overtoneOsc.frequency.setValueAtTime(1180, now);
    overtoneOsc.frequency.exponentialRampToValueAtTime(1080, now + 0.05);

    overtoneGain.gain.setValueAtTime(0.25, now);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    overtoneOsc.connect(bodyFilter);
    overtoneOsc.connect(overtoneGain);
    overtoneGain.connect(masterGain);

    overtoneOsc.start(now);
    overtoneOsc.stop(now + 0.15);

    // ================= 4. SUB-WOOD THUMP (WEIGHT & BODY) =================
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();

    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(280, now);
    subOsc.frequency.exponentialRampToValueAtTime(230, now + 0.04);

    subGain.gain.setValueAtTime(0.4, now);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

    subOsc.connect(subGain);
    subGain.connect(masterGain);

    subOsc.start(now);
    subOsc.stop(now + 0.18);

  } catch (err) {
    console.error('Wooden fish audio failed:', err);
  }
}

/**
 * Resonant Buddhist Temple Bell / Singing Bowl (Đại Hồng Chung)
 */
export function playZenBell() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const baseFreq = 432; // Sacred harmonic 432Hz
    const harmonics = [1, 2.02, 3.01, 4.18, 5.35];
    const gains = [0.65, 0.38, 0.22, 0.12, 0.06];

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.01, now);
    masterGain.gain.exponentialRampToValueAtTime(0.75, now + 0.04);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 5.5);
    masterGain.connect(ctx.destination);

    harmonics.forEach((harmonicRatio, idx) => {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * harmonicRatio, now);
      osc.detune.setValueAtTime((idx - 2) * 3.5, now);

      oscGain.gain.setValueAtTime(gains[idx], now);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 5.2 - idx * 0.4);

      osc.connect(oscGain);
      oscGain.connect(masterGain);

      osc.start(now);
      osc.stop(now + 5.5);
    });
  } catch (err) {
    console.error('Zen bell audio failed:', err);
  }
}
