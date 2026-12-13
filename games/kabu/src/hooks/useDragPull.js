import { useCallback, useEffect, useRef, useState } from 'react';
import { DRAG } from '../constants.js';

const IDLE = { active: false, vx: 0, vy: 0, tension: 0, from: null, to: null };

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/**
 * ドラッグ（タッチして引っぱる）操作だけで「ひっぱる」を判定するフック。
 *
 * - vx, vy: 指の移動量を「1回分の距離」で割った値（見た目の傾き・移動に使う）
 * - tension: ひっぱる向き（右やや上）への張り具合。1 以上で1回カウント
 * - from / to: ステージ内座標(px)。ゴムひもの描画に使う
 *
 * カウント後は指を少し戻す（REARM_RATIO 未満）と次の1回を受け付ける。
 * 「ぐーっ（うんとこしょ）→ ゆるめる → ぐーっ（どっこいしょ）」のリズムになる。
 */
export function useDragPull({ enabled, onPull }) {
  const stageRef = useRef(null);
  const [drag, setDrag] = useState(IDLE);
  const g = useRef({ pointerId: null, ox: 0, oy: 0, threshold: 100, armed: true, raf: 0, next: null });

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
    s.armed = true;
    setDrag(IDLE);
  }, []);

  // フェーズが変わってひっぱれなくなったら、ばねのように元に戻す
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
      s.armed = true;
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
      schedule({ active: true, vx: 0, vy: 0, tension: 0, from: p, to: p });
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
      const tension = (dx * DRAG.PULL_DIR.x + dy * DRAG.PULL_DIR.y) / s.threshold;

      if (s.armed && tension >= 1) {
        s.armed = false;
        onPull();
      } else if (!s.armed && tension < DRAG.REARM_RATIO) {
        s.armed = true;
      }

      schedule({
        active: true,
        vx: clamp(dx / s.threshold, -1.2, 1.5),
        vy: clamp(dy / s.threshold, -1.5, 1.0),
        tension: clamp(tension, 0, 1.4),
        from: { x: s.ox - rect.left, y: s.oy - rect.top },
        to: { x: e.clientX - rect.left, y: e.clientY - rect.top },
      });
    },
    [enabled, onPull, schedule],
  );

  const onPointerEnd = useCallback(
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
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      onLostPointerCapture: onPointerEnd,
    },
  };
}
