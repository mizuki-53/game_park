import { useCallback, useEffect, useRef, useState } from 'react';

const IDLE = { active: false, ox: 0, oy: 0, squashX: 1, squashY: 1, tilt: 0 };

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/**
 * ボウルの中のパン生地を「指でぐるぐる・左右になでる」または「ぽんっとタップする」両対応ジェスチャーフック。
 * 触っている・なでている最中は指の動きに合わせて生地がむにゅ〜っと伸び縮み・傾き、
 * 指（タッチ／クリック）を離した時点で1カウント進む。
 */
export function useKneadGesture({ enabled, onKneadStep }) {
  const areaRef = useRef(null);
  const [deform, setDeform] = useState(IDLE);
  const g = useRef({
    pointerId: null,
    startX: 0,
    startY: 0,
    raf: 0,
    next: null,
  });

  const flush = useCallback(() => {
    g.current.raf = 0;
    if (g.current.next) setDeform(g.current.next);
  }, []);

  const schedule = useCallback(
    (val) => {
      g.current.next = val;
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
    setDeform(IDLE);
  }, []);

  useEffect(() => {
    if (!enabled) reset();
  }, [enabled, reset]);

  useEffect(() => () => cancelAnimationFrame(g.current.raf), []);

  const onPointerDown = useCallback(
    (e) => {
      if (!enabled || g.current.pointerId !== null) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const el = areaRef.current;
      if (!el) return;

      const s = g.current;
      s.pointerId = e.pointerId;
      s.startX = e.clientX;
      s.startY = e.clientY;

      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // 無視
      }

      schedule({
        active: true,
        ox: 0,
        oy: 4,
        squashX: 1.12,
        squashY: 0.88,
        tilt: 0,
      });
    },
    [enabled, schedule],
  );

  const onPointerMove = useCallback(
    (e) => {
      const s = g.current;
      if (!enabled || s.pointerId !== e.pointerId) return;

      const dx = clamp(e.clientX - s.startX, -55, 55);
      const dy = clamp(e.clientY - s.startY, -40, 40);
      const stretch = clamp(Math.abs(dx) / 140, 0, 0.22);

      schedule({
        active: true,
        ox: dx * 0.34,
        oy: dy * 0.28 + 3,
        squashX: 1.06 + stretch,
        squashY: 0.94 - stretch * 0.55,
        tilt: dx * 0.16,
      });
    },
    [enabled, schedule],
  );

  const onPointerUp = useCallback(
    (e) => {
      const s = g.current;
      if (s.pointerId !== e.pointerId) return;
      reset();
      if (enabled) {
        onKneadStep();
      }
    },
    [enabled, onKneadStep, reset],
  );

  const onPointerCancel = useCallback(
    (e) => {
      if (g.current.pointerId !== e.pointerId) return;
      reset();
    },
    [reset],
  );

  return {
    areaRef,
    deform,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onLostPointerCapture: onPointerCancel,
    },
  };
}
