// Web Audio API を使った効果音（わらべうた木琴・ぷにっ・ぱたん・ぱりぽり咀嚼音）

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

/** ユーザー操作時に AudioContext を有効化する（iOS Safari 対策） */
export function unlockAudio() {
  try {
    const ctx = getContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  } catch {
    // 音が鳴らなくても続行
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
    gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.014, duration * 0.2));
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
  const length = Math.floor(ctx.sampleRate * 0.25);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

// わらべうた「お・せ・ん・べ ／ や・け・た・か・な？」＝ ソ・ラ・ソ・ソ ／ ソ・ラ・ラ・ソ・ラ
const CHANT_NOTES = [392, 440, 392, 392, 392, 440, 440, 392, 440];

/** わらべうた1音ごとのぽんぽん木琴音 */
export function playChantStep(stepIndex = 0, muted = false) {
  if (muted) return;
  const freq = CHANT_NOTES[stepIndex % CHANT_NOTES.length];
  const isLast = stepIndex === CHANT_NOTES.length - 1;
  playTone({
    freq,
    duration: isLast ? 0.24 : 0.13,
    type: 'triangle',
    gainPeak: isLast ? 0.24 : 0.19,
  });
  if (isLast) {
    // 「な？」で焼き上がった合図のキラキラ倍音（1オクターブ上）
    playTone({ freq: freq * 2, duration: 0.26, type: 'sine', gainPeak: 0.09, delay: 0.04 });
  }
}

/** まだ焼けていない生せんべいを触ったときの「ぷにっ」音 */
export function playPuni(muted = false) {
  if (muted) return;
  playTone({ freq: 250, endFreq: 370, duration: 0.08, type: 'sine', gainPeak: 0.16, delay: 0 });
  playTone({ freq: 370, endFreq: 230, duration: 0.09, type: 'sine', gainPeak: 0.14, delay: 0.06 });
}

/** 「ぱたん！」とひっくり返って焼き色がつく音（レアのときは特別チャイム付き） */
export function playFlip(isRare = false, muted = false) {
  if (muted) return;
  // ぱたん！の軽快な返し音
  playTone({ freq: 190, endFreq: 340, duration: 0.09, type: 'triangle', gainPeak: 0.22, delay: 0 });
  // 焼けたよチャイム
  playTone({ freq: 523.25, duration: 0.12, type: 'triangle', gainPeak: 0.18, delay: 0.07 });
  playTone({ freq: 659.25, duration: 0.18, type: 'triangle', gainPeak: 0.2, delay: 0.15 });

  if (isRare) {
    const sparkle = [783.99, 880, 1046.5, 1318.5];
    sparkle.forEach((freq, idx) => {
      playTone({ freq, duration: 0.16, type: 'sine', gainPeak: 0.14, delay: 0.22 + idx * 0.065 });
    });
  }
}

/** おせんべいをかじる「ぱりっ！」「ぽりっ！」のリアルな咀嚼音 */
export function playCrunch(isFinishBite = false, muted = false) {
  if (muted) return;
  try {
    const ctx = getContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const buf = getNoiseBuffer(ctx);
    // 3連の細かなクラック音を重ねて「パリッ！」の歯ごたえを作る
    const bursts = [
      { delay: 0, dur: 0.045, freq: 1950, peak: 0.32 },
      { delay: 0.032, dur: 0.05, freq: 2450, peak: 0.28 },
      { delay: 0.068, dur: 0.055, freq: 1700, peak: 0.22 },
    ];

    bursts.forEach((b) => {
      const now = ctx.currentTime + b.delay;
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(b.freq, now);
      filter.Q.setValueAtTime(2.2, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(b.peak, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + b.dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      src.stop(now + b.dur + 0.01);
    });

    if (isFinishBite) {
      playTone({ freq: 587.33, endFreq: 783.99, duration: 0.13, type: 'triangle', gainPeak: 0.15, delay: 0.09 });
    }
  } catch {
    // 無視
  }
}

/** 全部食べて「ごちそうさま！」の和風ファンファーレ */
export function playGochisousama(muted = false) {
  if (muted) return;
  const notes = [440, 523.25, 587.33, 659.25, 880];
  notes.forEach((freq, idx) => {
    playTone({
      freq,
      duration: idx === notes.length - 1 ? 0.42 : 0.13,
      type: 'triangle',
      gainPeak: 0.19,
      delay: 0.08 + idx * 0.095,
    });
  });
}
