import { useCallback, useEffect, useMemo, useRef } from 'react';

/**
 * キー付きの setTimeout 管理フック。
 * 同じキーで set すると前のタイマーを自動キャンセルし、アンマウント時に全て安全に破棄する。
 */
export function useTimers() {
  const timersRef = useRef(new Map());

  const clear = useCallback((key) => {
    const id = timersRef.current.get(key);
    if (id !== undefined) {
      clearTimeout(id);
      timersRef.current.delete(key);
    }
  }, []);

  const set = useCallback(
    (key, fn, ms) => {
      clear(key);
      const id = setTimeout(() => {
        timersRef.current.delete(key);
        fn();
      }, ms);
      timersRef.current.set(key, id);
    },
    [clear],
  );

  const clearAll = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current.clear();
  }, []);

  useEffect(() => clearAll, [clearAll]);

  return useMemo(() => ({ set, clear, clearAll }), [set, clear, clearAll]);
}
