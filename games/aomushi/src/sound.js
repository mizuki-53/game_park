// Web Audio API による効果音（1〜10の数が増える音階・もぐもぐ音・さなぎトントン・ちょうちょ変身）

let audioCtx = null;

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

// 1〜10こ食べるごとに1段ずつ上がる明るい長調音階（ド・レ・ミ・ファ・ソ・ラ・シ・高ド・高レ・高ミ）
const COUNT_SCALE_HZ = [
  261.63, // 1: ド
  293.66, // 2: レ
  329.63, // 3: ミ
  349.23, // 4: ファ
  392.00, // 5: ソ
  440.00, // 6: ラ
  493.88, // 7: シ
  523.25, // 8: 高ド
  587.33, // 9: 高レ
  659.25, // 10: 高ミ
];

/** 食べ物をつまんだときの可愛い「ぽっ♪」 */
export function playPickup(muted = false) {
  if (muted) return;
  playTone({ freq: 360, endFreq: 480, duration: 0.06, type: 'sine', gainPeak: 0.14 });
}

/**
 * あおむしが食べ物を1こ「ぱくっ！」と食べて数を数える音。
 * countNumber (1..10) に合わせて音階が1音ずつ上がり、数の増加を耳でも感じられる。
 */
export function playEatCount(countNumber = 1, muted = false) {
  if (muted) return;
  // ぱくっ！（やわらかい咀嚼バウンス音）
  playTone({ freq: 210, endFreq: 330, duration: 0.065, type: 'sine', gainPeak: 0.2, delay: 0 });
  // 数字のカウント木琴音
  const idx = Math.max(0, Math.min(COUNT_SCALE_HZ.length - 1, countNumber - 1));
  const noteFreq = COUNT_SCALE_HZ[idx];
  playTone({ freq: noteFreq, duration: 0.18, type: 'triangle', gainPeak: 0.22, delay: 0.055 });
  playTone({ freq: noteFreq * 2, duration: 0.14, type: 'sine', gainPeak: 0.08, delay: 0.065 });
}

/** 曜日クリア時のチャイム（土曜日の食べすぎ時だけはユーモラスな「おなかいたい〜」音） */
export function playStageClear(isStomachache = false, muted = false) {
  if (muted) return;
  if (isStomachache) {
    playTone({ freq: 360, endFreq: 240, duration: 0.22, type: 'sine', gainPeak: 0.19, delay: 0.12 });
    playTone({ freq: 250, endFreq: 175, duration: 0.28, type: 'triangle', gainPeak: 0.18, delay: 0.34 });
    return;
  }
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((freq, i) => {
    playTone({
      freq,
      duration: i === notes.length - 1 ? 0.24 : 0.1,
      type: 'triangle',
      gainPeak: 0.17,
      delay: 0.12 + i * 0.08,
    });
  });
}

/** さなぎをトントン叩く音（1・2・3回で少しずつ高くなる） */
export function playCocoonKnock(knockCount = 1, muted = false) {
  if (muted) return;
  const base = 280 + knockCount * 75;
  playTone({ freq: base, endFreq: base * 0.85, duration: 0.08, type: 'triangle', gainPeak: 0.22, delay: 0 });
  playTone({ freq: base * 1.15, duration: 0.09, type: 'triangle', gainPeak: 0.18, delay: 0.085 });
}

/** さなぎが割れてちょうちょに変身する華やかなハープ＆ファンファーレ */
export function playButterflyTransform(muted = false) {
  if (muted) return;
  const harp = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1318.5];
  harp.forEach((freq, i) => {
    playTone({
      freq,
      duration: i === harp.length - 1 ? 0.55 : 0.16,
      type: i === harp.length - 1 ? 'triangle' : 'sine',
      gainPeak: 0.17,
      delay: i * 0.075,
    });
  });
}

/** ごほうびタイムでお花が咲くときの「きらりん♪」 */
export function playFlowerBloom(muted = false) {
  if (muted) return;
  const pair = [659.25, 987.77, 1318.5];
  pair.forEach((freq, i) => {
    playTone({ freq, duration: 0.14, type: 'sine', gainPeak: 0.13, delay: i * 0.05 });
  });
}
