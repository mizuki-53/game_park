// Web Audio API を使ったやさしい効果音（外部音声ファイル不要）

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

/** ユーザー操作時に呼び出して AudioContext を有効化する（iOS Safari 対策） */
export function unlockAudio() {
  try {
    const ctx = getContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  } catch {
    // 音が鳴らなくてもゲームは続行
  }
}

function playTone({ freq, endFreq, duration = 0.1, type = 'triangle', gainPeak = 0.18, delay = 0 }) {
  try {
    const ctx = getContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.015, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // エラー時も静かに無視
  }
}

/** ひっぱるときの木琴風の短い音（進捗に応じて少しずつ高く） */
export function playPull(progressRatio = 0, muted = false) {
  if (muted) return;
  const clamped = Math.max(0, Math.min(1, progressRatio));
  const baseFreq = 280 + clamped * 160;
  playTone({ freq: baseFreq, endFreq: baseFreq * 1.12, duration: 0.09, type: 'triangle', gainPeak: 0.2 });
}

/** 抜けないときのコミカルな下降音（ぼよん） */
export function playSlip(muted = false) {
  if (muted) return;
  playTone({ freq: 340, endFreq: 160, duration: 0.24, type: 'sine', gainPeak: 0.22 });
}

/** 仲間が合流するときの明るい2音チャイム（小さい仲間ほど少し高め） */
export function playJoin(helperIndex = 1, muted = false) {
  if (muted) return;
  const base = 392 + helperIndex * 38;
  playTone({ freq: base, duration: 0.11, type: 'triangle', gainPeak: 0.18, delay: 0 });
  playTone({ freq: base * 1.25, duration: 0.16, type: 'triangle', gainPeak: 0.2, delay: 0.09 });
}

/** 「すぽーん！」の上昇スイープ音 */
export function playPop(muted = false) {
  if (muted) return;
  playTone({ freq: 240, endFreq: 880, duration: 0.26, type: 'sine', gainPeak: 0.25 });
}

/** クリア時の短いファンファーレ（ド・ミ・ソ・高いド） */
export function playFanfare(muted = false) {
  if (muted) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    playTone({
      freq,
      duration: idx === notes.length - 1 ? 0.35 : 0.13,
      type: 'triangle',
      gainPeak: 0.18,
      delay: 0.18 + idx * 0.1,
    });
  });
}
