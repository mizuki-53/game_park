import { COCOON_KNOCKS_NEEDED, PHASE } from '../constants.js';
import { ButterflyArt, CocoonArt } from './CollageCreatureArt.jsx';

/** さなぎタイム：3回トントンして起こすと「ぱかっ！」とちょうちょに変身 */
export function CocoonStage({ state, palette, onKnock }) {
  const { phase, cocoonKnocks } = state;
  const isHatching = phase === PHASE.HATCHING;
  const remaining = Math.max(0, COCOON_KNOCKS_NEEDED - cocoonKnocks);

  return (
    <div className="relative w-full h-full overflow-clip rounded-[22px] sm:rounded-[32px] bg-gradient-to-b from-indigo-100 via-sky-50 to-lime-100 flex flex-col items-center justify-center gap-2 sm:gap-4 p-3">
      <div className="animate-pop-in bg-white/95 border-3 border-amber-300 rounded-2xl px-4 py-1.5 sm:px-6 sm:py-2 shadow text-center">
        <p className="text-sm sm:text-2xl short:text-sm font-black text-amber-700 leading-snug">
          {isHatching ? (
            'ぱかっ！ ちょうちょに なったよ！'
          ) : cocoonKnocks === 0 ? (
            <>
              <span className="inline-block">さなぎに なったよ。</span>
              <span className="inline-block">トントンして おこそう！</span>
            </>
          ) : (
            `あと ${remaining}かい トントン！`
          )}
        </p>
      </div>

      <div className="relative flex-1 min-h-0 w-full flex items-center justify-center">
        {!isHatching ? (
          <button
            type="button"
            data-testid="cocoon"
            aria-label="さなぎを トントン"
            onPointerDown={(e) => {
              if (e.pointerType === 'mouse' && e.button !== 0) return;
              onKnock();
            }}
            onClick={(e) => {
              if (e.detail === 0) onKnock();
            }}
            className="active:scale-95 transition-transform"
          >
            <div key={`knock-${cocoonKnocks}`} className={cocoonKnocks > 0 ? 'animate-cocoon-shake' : 'animate-caterpillar-breathe'}>
              <CocoonArt knocks={cocoonKnocks} className="w-36 h-44 sm:w-52 sm:h-64 short:w-28 short:h-36" />
            </div>
          </button>
        ) : (
          <div className="animate-butterfly-emerge">
            <ButterflyArt palette={palette} className="w-44 h-40 sm:w-64 sm:h-56 short:w-36 short:h-32" />
          </div>
        )}
      </div>

      {/* トントン回数のどんぐりメーター */}
      {!isHatching && (
        <div className="flex gap-2 shrink-0">
          {Array.from({ length: COCOON_KNOCKS_NEEDED }, (_, i) => (
            <span
              key={i}
              className={`w-5 h-5 sm:w-7 sm:h-7 rounded-full border-2 transition-all ${
                i < cocoonKnocks ? 'bg-amber-500 border-white scale-110 shadow' : 'bg-white/70 border-amber-300'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
