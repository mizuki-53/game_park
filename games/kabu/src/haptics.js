/**
 * 振動フィードバック（Android Chrome など対応端末のみ）。
 * 非対応端末（iOS Safari 等）では何もしない。
 */
export function vibrate(pattern) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // 振動できなくてもゲームは続行
  }
}
