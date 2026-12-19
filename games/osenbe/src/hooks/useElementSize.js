import { useLayoutEffect, useRef, useState } from 'react';

/**
 * 要素の表示サイズを ResizeObserver で監視するフック。
 * 縦長／横長に応じた焼き網グリッド（2×4 / 4×2）や和皿サイズの計算に使う。
 */
export function useElementSize() {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const update = () => {
      const width = el.clientWidth;
      const height = el.clientHeight;
      setSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return [ref, size];
}
