// Web Audio API による効果音（コイン投入・ピッ・ガコン！・プシュッ！・お天気チャイム・虹ファンファーレ）

let audioCtx = null;
let noiseBuffer = null;

function getContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  return audioCtx;
}

export function unlockAudio() {
  try {
    const ctx = getContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  } catch {
    // 無視
  }
}

function playTone({ freq, endFreq, duration = 0.12, type = 'triangle', gainPeak = 0.18, delay = 0 }) {
  try {
    const ctx = getContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.012, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // 無視
  }
}

function getNoiseBuffer(ctx) {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
  const length = Math.floor(ctx.sampleRate * 0.35);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

function playNoiseBurst({ freq = 2000, q = 1.5, duration = 0.12, gainPeak = 0.2, delay = 0 }) {
  try {
    const ctx = getContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, now);
    filter.Q.setValueAtTime(q, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  } catch {
    // 無視
  }
}

/** コインを入れたときの「チャリン♪」 */
export function playCoinInsert(muted = false) {
  if (muted) return;
  playTone({ freq: 1318.5, duration: 0.07, type: 'sine', gainPeak: 0.18, delay: 0 });
  playTone({ freq: 1975.5, duration: 0.22, type: 'sine', gainPeak: 0.2, delay: 0.065 });
  playTone({ freq: 2637, duration: 0.18, type: 'triangle', gainPeak: 0.1, delay: 0.07 });
}

/** 自販機ボタンを押して缶が「ピッ♪ → ガコン！」と落ちる音 */
export function playButtonAndDrop(muted = false) {
  if (muted) return;
  // ピッ♪
  playTone({ freq: 1046.5, duration: 0.08, type: 'sine', gainPeak: 0.18, delay: 0 });
  // ガコン！（重い落下音＋バウンド）
  playTone({ freq: 165, endFreq: 58, duration: 0.14, type: 'triangle', gainPeak: 0.28, delay: 0.16 });
  playNoiseBurst({ freq: 420, q: 1.2, duration: 0.07, gainPeak: 0.18, delay: 0.16 });
  playTone({ freq: 125, endFreq: 52, duration: 0.11, type: 'triangle', gainPeak: 0.2, delay: 0.28 });
}

/** 缶をタップして「プシュッ！」と開ける音 */
export function playCanOpen(muted = false) {
  if (muted) return;
  // プルタブのカチッ
  playTone({ freq: 920, endFreq: 1400, duration: 0.035, type: 'triangle', gainPeak: 0.16, delay: 0 });
  // プシュッ！シュワ〜
  playNoiseBurst({ freq: 3600, q: 1.1, duration: 0.18, gainPeak: 0.24, delay: 0.03 });
}

/** 正解のお天気になったときのキラキラ嬉しいメロディ */
export function playWeatherSuccess(muted = false) {
  if (muted) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    playTone({
      freq,
      duration: i === notes.length - 1 ? 0.3 : 0.11,
      type: 'triangle',
      gainPeak: 0.18,
      delay: 0.12 + i * 0.085,
    });
  });
}

/** ちがうお天気だったときのユーモラスなリアクション音（怖くないコミカル音） */
export function playWrongReaction(wrongType = 'puzzled', muted = false) {
  if (muted) return;
  if (wrongType === 'cold') {
    // ぶるぶるっ
    [0, 0.06, 0.12, 0.18].forEach((d, idx) => {
      playTone({ freq: idx % 2 === 0 ? 310 : 350, duration: 0.055, type: 'sine', gainPeak: 0.16, delay: 0.1 + d });
    });
  } else if (wrongType === 'hot') {
    // あちち〜（ぽよん⤴）
    playTone({ freq: 280, endFreq: 520, duration: 0.16, type: 'sine', gainPeak: 0.18, delay: 0.1 });
    playTone({ freq: 520, endFreq: 340, duration: 0.16, type: 'sine', gainPeak: 0.15, delay: 0.24 });
  } else {
    // あれれ〜（ぽよよ〜ん）
    playTone({ freq: 370, endFreq: 250, duration: 0.22, type: 'triangle', gainPeak: 0.18, delay: 0.1 });
  }
}

/** スペシャル「にじ」ボタンが出現したときのキラキラ音 */
export function playRainbowAppear(muted = false) {
  if (muted) return;
  const harp = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
  harp.forEach((freq, i) => {
    playTone({ freq, duration: 0.18, type: 'sine', gainPeak: 0.14, delay: i * 0.055 });
  });
}

/** 大きな虹がかかったフィナーレのファンファーレ */
export function playRainbowFinale(muted = false) {
  if (muted) return;
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((freq, i) => {
    playTone({
      freq,
      duration: i === notes.length - 1 ? 0.5 : 0.14,
      type: 'triangle',
      gainPeak: 0.2,
      delay: 0.14 + i * 0.1,
    });
  });
}
