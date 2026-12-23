// Web Audio API を使ったやさしい絵本風効果音（外部音声ファイル不要・ミュート引数対応）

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

function playTone({ freq, endFreq, duration = 0.14, type = 'triangle', gainPeak = 0.16, delay = 0 }) {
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
    gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.015, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  } catch {
    // 無視
  }
}

/** ドアベル「カランコロン♪」 */
export function playDoorBell(muted = false) {
  if (muted) return;
  playTone({ freq: 880, duration: 0.26, type: 'sine', gainPeak: 0.14, delay: 0 });
  playTone({ freq: 1174.66, duration: 0.32, type: 'sine', gainPeak: 0.13, delay: 0.12 });
  playTone({ freq: 1318.51, duration: 0.4, type: 'triangle', gainPeak: 0.1, delay: 0.24 });
}

/** 決定「ぽこっ！」 */
export function playPop(muted = false) {
  if (muted) return;
  playTone({ freq: 390, endFreq: 680, duration: 0.11, type: 'sine', gainPeak: 0.16 });
}

/** 生地をこねる「ぽんっ！むにゅ！」 */
export function playKnead(step = 1, muted = false) {
  if (muted) return;
  const base = 190 + Math.min(step, 5) * 32;
  playTone({ freq: base * 1.42, endFreq: base * 0.8, duration: 0.11, type: 'sine', gainPeak: 0.2 });
  playTone({ freq: base * 1.08, endFreq: base * 1.85, duration: 0.13, type: 'triangle', gainPeak: 0.13, delay: 0.05 });
}

/** 生地こね完了「ふわっふわ〜♪」 */
export function playKneadDone(muted = false) {
  if (muted) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    playTone({ freq: f, duration: 0.2, type: 'triangle', gainPeak: 0.14, delay: i * 0.07 });
  });
}

/** オーブンが黄金ゾーンに入ったときのキラキラ合図音 */
export function playSweetSpotHint(muted = false) {
  if (muted) return;
  playTone({ freq: 987.77, duration: 0.12, type: 'sine', gainPeak: 0.1 });
  playTone({ freq: 1318.51, duration: 0.2, type: 'sine', gainPeak: 0.12, delay: 0.07 });
}

/** オーブンの「ちーん！」（こんがり大成功時はきらめく倍音つき） */
export function playOvenDing(golden = true, muted = false) {
  if (muted) return;
  const f1 = golden ? 1567.98 : 1174.66;
  const f2 = golden ? 2093.0 : 1567.98;
  playTone({ freq: f1, duration: 0.62, type: 'sine', gainPeak: 0.18 });
  playTone({ freq: f2, duration: 0.7, type: 'sine', gainPeak: 0.12, delay: 0.05 });
  if (golden) {
    [1318.51, 1567.98, 2093.0, 2637.02].forEach((f, idx) => {
      playTone({ freq: f, duration: 0.22, type: 'triangle', gainPeak: 0.08, delay: 0.12 + idx * 0.06 });
    });
  }
}

/** トッピングを乗せる「ぴょんっ・きらっ」 */
export function playTopping(muted = false) {
  if (muted) return;
  playTone({ freq: 580, endFreq: 980, duration: 0.1, type: 'sine', gainPeak: 0.14 });
  playTone({ freq: 1520, duration: 0.12, type: 'triangle', gainPeak: 0.07, delay: 0.04 });
}

/** ひとつ消す音 */
export function playUndo(muted = false) {
  if (muted) return;
  playTone({ freq: 440, endFreq: 260, duration: 0.1, type: 'sine', gainPeak: 0.12 });
}

/** ぱくっ・もぐもぐ食べる音 */
export function playMunch(muted = false) {
  if (muted) return;
  playTone({ freq: 300, endFreq: 165, duration: 0.09, type: 'triangle', gainPeak: 0.19, delay: 0 });
  playTone({ freq: 370, endFreq: 200, duration: 0.09, type: 'triangle', gainPeak: 0.16, delay: 0.1 });
}

/** 完食＆大喜びファンファーレ */
export function playHappyFanfare(perfect = false, muted = false) {
  if (muted) return;
  const notes = perfect
    ? [523.25, 659.25, 783.99, 1046.5, 1318.51]
    : [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, i) => {
    playTone({
      freq: f,
      duration: i === notes.length - 1 ? 0.45 : 0.15,
      type: 'triangle',
      gainPeak: 0.16,
      delay: i * 0.085,
    });
  });
}
