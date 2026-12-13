import { HELPERS, PHASE } from '../constants.js';
import { CharacterBadge } from './Character.jsx';

/**
 * 下部バー：集まった仲間6人のバッジ ＋ 今の段階のひっぱり進捗ゲージ
 */
export function HelperProgress({ helpersCount, pullCount, phase }) {
  const currentHelper = HELPERS[helpersCount - 1];
  const progressPct =
    phase === PHASE.POPPED || phase === PHASE.FINISHED
      ? 100
      : Math.min(100, Math.round((pullCount / currentHelper.pullsNeeded) * 100));

  return (
    <footer className="shrink-0 flex flex-col items-center gap-1.5 short:gap-1 pb-0.5">
      {/* ひっぱりゲージ */}
      <div
        className="w-48 sm:w-72 h-3 sm:h-4 bg-white/80 rounded-full border-2 border-frame/50 overflow-hidden shadow-inner"
        role="progressbar"
        aria-label="ひっぱった ぐあい"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progressPct}
      >
        <div
          className="h-full bg-gradient-to-r from-emerald-400 to-amber-400 rounded-full transition-all duration-150"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* 仲間6人のシルエット進捗 */}
      <div className="flex items-center justify-center gap-1.5 sm:gap-2.5">
        {HELPERS.map((h, i) => {
          const joined = phase !== PHASE.START && i < helpersCount;
          const isCurrent = joined && i === helpersCount - 1;
          return (
            <div
              key={h.id}
              title={h.name}
              className={`w-9 h-9 sm:w-12 sm:h-12 short:w-8 short:h-8 rounded-full border-2 flex items-center justify-center p-1 transition-all duration-300 ${
                joined
                  ? isCurrent
                    ? 'bg-amber-100 border-amber-400 scale-110 shadow-md'
                    : 'bg-emerald-100 border-emerald-400'
                  : 'bg-white/60 border-slate-300 opacity-40 grayscale'
              }`}
            >
              <CharacterBadge id={h.id} className="w-full h-full" />
            </div>
          );
        })}
      </div>
    </footer>
  );
}
