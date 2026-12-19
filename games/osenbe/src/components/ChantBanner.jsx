import { LYRICS, MAX_BITES, PHASE } from '../constants.js';

/**
 * わらべうた9音（「お・せ・ん・べ・や・け・た・か・な？」）のリズム表示と
 * フェーズごとの案内バナー。
 */
export function ChantBanner({ state }) {
  const { phase, chantStep, crackers, justFlippedId } = state;

  if (phase === PHASE.FLIPPING && justFlippedId !== null) {
    const flipped = crackers[justFlippedId];
    const isRare = flipped?.type?.rare;
    return (
      <div
        key={`flip-msg-${justFlippedId}`}
        className={`animate-pop-in max-w-full px-3 py-1.5 sm:px-6 sm:py-2 short:px-3 short:py-2 rounded-2xl sm:rounded-full border-3 sm:border-4 shadow-md text-center ${
          isRare
            ? 'bg-gradient-to-r from-amber-50 via-pink-50 to-amber-50 border-amber-400 text-pink-600'
            : 'bg-white/95 border-orange-400 text-orange-700'
        }`}
      >
        <p className="text-xs sm:text-xl short:text-sm font-black leading-tight">
          {isRare ? `★レア！ ${flipped.type.name}` : `やけた！ ${flipped?.type?.name ?? ''}`}
        </p>
      </div>
    );
  }

  if (phase === PHASE.EATING) {
    const remaining = crackers.filter((c) => c.bites < MAX_BITES).length;
    return (
      <div className="animate-pop-in max-w-full bg-white/95 border-3 sm:border-4 border-orange-400 px-3 py-1.5 sm:px-6 sm:py-2 short:px-3 short:py-2 rounded-2xl sm:rounded-full shadow-md text-center">
        <p className="text-xs sm:text-xl short:text-sm font-black text-orange-700 leading-tight">
          {remaining === crackers.length
            ? 'タップで たべよう！'
            : `ぱりぽり！ あと ${remaining}まい`}
        </p>
      </div>
    );
  }

  if (phase === PHASE.FINISHED) {
    return (
      <div className="animate-pop-in bg-white/95 border-4 border-emerald-400 px-6 py-2 rounded-full shadow-md text-center">
        <p className="text-lg sm:text-2xl short:text-base font-black text-emerald-700 whitespace-nowrap">
          ごちそうさま！
        </p>
      </div>
    );
  }

  // CHANTING または READY：9文字の丸バッジを1音ずつ光らせる
  return (
    <div className="bg-white/95 border-4 border-orange-300 rounded-3xl px-3 py-1.5 sm:px-5 sm:py-2.5 short:px-2.5 short:py-1.5 shadow-md flex flex-col items-center gap-1">
      <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5">
        {LYRICS.map((char, idx) => {
          const isReached = idx <= chantStep;
          const isCurrent = idx === chantStep;
          const isLastChar = idx === LYRICS.length - 1;
          return (
            <span
              key={char}
              className={`inline-flex items-center justify-center rounded-full font-black transition-all duration-150 ${
                isLastChar ? 'px-2 h-7 sm:h-9 short:h-6 text-sm sm:text-lg short:text-xs' : 'w-7 h-7 sm:w-9 sm:h-9 short:w-6 short:h-6 text-sm sm:text-lg short:text-xs'
              } ${
                isCurrent
                  ? 'bg-orange-500 text-white scale-125 shadow-md'
                  : isReached
                    ? 'bg-amber-100 text-orange-800 border border-orange-300'
                    : 'bg-stone-100 text-stone-400'
              }`}
            >
              {char}
            </span>
          );
        })}
      </div>
      {phase === PHASE.READY && (
        <p className="text-xs sm:text-base short:text-xs font-black text-orange-600 animate-pulse whitespace-nowrap">
          ゆげの おせんべいを タップ！
        </p>
      )}
    </div>
  );
}
