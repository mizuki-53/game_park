import { useRef } from 'react';
import { ButterflyArt, CollageFlower } from './CollageCreatureArt.jsx';

/**
 * ごほうびタイム：タップした場所へちょうちょがひらひら飛んでいき、お花がポンッと咲く。
 */
export function ButterflyStage({ state, palette, onFlyTo, onRestart }) {
  const { butterflyTarget, flowers, totalEaten } = state;
  const areaRef = useRef(null);

  const handlePointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const el = areaRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = Math.max(8, Math.min(92, ((e.clientX - r.left) / r.width) * 100));
    const y = Math.max(18, Math.min(88, ((e.clientY - r.top) / r.height) * 100));
    onFlyTo(x, y);
  };

  return (
    <div className="relative w-full h-full overflow-clip rounded-[22px] sm:rounded-[32px] bg-gradient-to-b from-sky-200 via-sky-50 to-lime-200">
      <div className="absolute -top-8 -left-8 w-32 h-32 sm:w-44 sm:h-44 rounded-full bg-amber-300/70 pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-[34%] bg-lime-400/50 rounded-t-[45%] pointer-events-none" />

      {/* タップエリア */}
      <div
        ref={areaRef}
        data-testid="butterfly-area"
        className="absolute inset-0 z-10 cursor-pointer"
        onPointerDown={handlePointerDown}
        aria-label="ちょうちょを とばす"
        role="button"
      >
        {flowers.map((f) => (
          <div
            key={f.id}
            className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            style={{ left: `${f.x}%`, top: `${f.y}%` }}
          >
            <CollageFlower colorIdx={f.colorIdx} className="w-10 h-10 sm:w-14 sm:h-14" />
          </div>
        ))}

        <div
          className="absolute -translate-x-1/2 -translate-y-[85%] pointer-events-none transition-all duration-[900ms] ease-in-out"
          style={{ left: `${butterflyTarget.x}%`, top: `${butterflyTarget.y}%` }}
        >
          <div className="animate-butterfly-float">
            <ButterflyArt palette={palette} className="w-28 h-24 sm:w-40 sm:h-36 short:w-24 short:h-20" />
          </div>
        </div>
      </div>

      {/* メッセージ ＋ もういっかい */}
      <div className="absolute top-2 sm:top-4 inset-x-0 z-20 flex justify-center px-3 pointer-events-none">
        <div className="animate-pop-in bg-white/95 border-3 border-pink-300 rounded-2xl px-4 py-1.5 sm:px-6 sm:py-2 shadow text-center">
          <p className="text-sm sm:text-2xl short:text-sm font-black text-pink-600">
            きれいな ちょうちょに なったね！
          </p>
          <p className="text-[11px] sm:text-sm font-bold text-stone-500">
            ぜんぶで {totalEaten}こ たべたよ・タップで とんでいくよ
          </p>
        </div>
      </div>

      <div className="absolute right-2 bottom-2 sm:right-4 sm:bottom-4 z-20">
        <button
          type="button"
          onClick={onRestart}
          className="bg-lime-600 text-white text-base sm:text-xl font-black px-6 py-2.5 sm:px-8 sm:py-3 rounded-full shadow-lg border-b-4 border-lime-800 active:scale-95 transition-transform whitespace-nowrap"
        >
          もういっかい
        </button>
      </div>
    </div>
  );
}
