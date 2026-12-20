import { useCallback, useEffect, useRef, useState } from 'react';
import { DRAG } from '../constants.js';

const IDLE = { active: false, vx: 0, vy: 0, tension: 0, charged: false, from: null, to: null };

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/**
 * 「タッチしてぐーっと引っぱり → 指を離した瞬間に引っ張り完了判定を行う」ドラッグフック。
 *
 * - 引っ張っている最中（pointermove）：
 *   指の向き・大きさに合わせて vx, vy, tension をリアルタイム更新し、かぶと仲間たちをのけぞらせる。
 *   tension >= 1 に達すると charged = true になり（ゴムが緑色に変化）、力を溜めた状態になるが、
 *   指を離すまではターン完了判定を走らせず、好きなだけ大きく引っ張り続けられる。
 * - 指を離した瞬間（pointerup）：
 *   charged === true であれば、この離した瞬間に onCommitPull() を発火する。
 * - 補足：まだそのターンの最後の1回ではないとき（!isLastPullOfTurn）に限り、
 *   指を離さず元の位置近く（REARM_RATIO 未満）まで戻した場合も1回分完了として連続往復できる。
 *   ターンの最後の1回（isLastPullOfTurn）は必ず指を離した後に完了判定される。
 */
export function useDragPull({ enabled, isLastPullOfTurn = false, onChargeReady, onCommitPull }) {
  const stageRef = useRef(null);
  const [drag, setDrag] = useState(IDLE);
  const g = useRef({
    pointerId: null,
    ox: 0,
    oy: 0,
    threshold: 100,
    charged: false,
    raf: 0,
    next: null,
  });

  const flush = useCallback(() => {
    g.current.raf = 0;
    if (g.current.next) setDrag(g.current.next);
  }, []);

  const schedule = useCallback(
    (value) => {
      g.current.next = value;
      if (!g.current.raf) g.current.raf = requestAnimationFrame(flush);
    },
    [flush],
  );

  const reset = useCallback(() => {
    const s = g.current;
    if (s.raf) cancelAnimationFrame(s.raf);
    s.raf = 0;
    s.next = null;
    s.pointerId = null;
    s.charged = false;
    setDrag(IDLE);
  }, []);

  useEffect(() => {
    if (!enabled) reset();
  }, [enabled, reset]);

  useEffect(() => () => cancelAnimationFrame(g.current.raf), []);

  const onPointerDown = useCallback(
    (e) => {
      if (!enabled || g.current.pointerId !== null) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const s = g.current;
      s.pointerId = e.pointerId;
      s.ox = e.clientX;
      s.oy = e.clientY;
      s.charged = false;
      s.threshold = clamp(
        Math.min(rect.width, rect.height) * DRAG.THRESHOLD_RATIO,
        DRAG.THRESHOLD_MIN_PX,
        DRAG.THRESHOLD_MAX_PX,
      );
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // キャプチャできなくても続行
      }
      const p = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      schedule({ active: true, vx: 0, vy: 0, tension: 0, charged: false, from: p, to: p });
    },
    [enabled, schedule],
  );

  const onPointerMove = useCallback(
    (e) => {
      const s = g.current;
      if (!enabled || s.pointerId !== e.pointerId) return;
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const dx = e.clientX - s.ox;
      const dy = e.clientY - s.oy;
      const rawTension = (dx * DRAG.PULL_DIR.x + dy * DRAG.PULL_DIR.y) / s.threshold;

      if (!s.charged && rawTension >= 1) {
        s.charged = true;
        onChargeReady?.();
      } else if (s.charged && !isLastPullOfTurn && rawTension < DRAG.REARM_RATIO) {
        // 途中の回で指を離さずに元まで戻した場合は1回完了にして次の往復へ
        s.charged = false;
        onCommitPull();
      }

      schedule({
        active: true,
        vx: clamp(dx / s.threshold, -1.2, 1.6),
        vy: clamp(dy / s.threshold, -1.6, 1.0),
        tension: clamp(rawTension, 0, 1.5),
        charged: s.charged,
        from: { x: s.ox - rect.left, y: s.oy - rect.top },
        to: { x: e.clientX - rect.left, y: e.clientY - rect.top },
      });
    },
    [enabled, isLastPullOfTurn, onChargeReady, onCommitPull, schedule],
  );

  const onPointerUp = useCallback(
    (e) => {
      const s = g.current;
      if (s.pointerId !== e.pointerId) return;
      const wasCharged = s.charged;
      reset();
      if (enabled && wasCharged) {
        onCommitPull();
      }
    },
    [enabled, onCommitPull, reset],
  );

  const onPointerCancel = useCallback(
    (e) => {
      if (g.current.pointerId !== e.pointerId) return;
      reset();
    },
    [reset],
  );

  return {
    stageRef,
    drag,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onLostPointerCapture: onPointerCancel,
    },
  };
}
