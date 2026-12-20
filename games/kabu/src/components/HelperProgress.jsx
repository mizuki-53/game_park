import { HELPERS, HELPER_MAP, PHASE, getPullsNeeded } from '../constants.js';
import { CharacterBadge } from './Character.jsx';

/**
 * 下部バー：選んだ順番そのままに並ぶ6枠の仲間バッジ ＋ 今の段階のひっぱり進捗ゲージ
 */
export function HelperProgress({ lineup, pullCount, livePullRatio = 0, phase }) {
  const helpersCount = lineup.length;
  const isFinalStep = helpersCount === HELPERS.length;
  const pullsNeeded = getPullsNeeded(helpersCount);

  const progressPct =
    phase === PHASE.POPPED || phase === PHASE.FINISHED
      ? 100
      : Math.min(100, Math.round(((pullCount + livePullRatio) / pullsNeeded) * 100));

  return (
    <footer className="shrink-0 flex flex-col items-center gap-1.5 short:gap-1 pb-0.5">
      {/* ひっぱりゲージ（6人全員そろったときはキラキラ虹色〜金色に変化） */}
      <div
        className={`w-48 sm:w-72 h-3 sm:h-4 bg-white/85 rounded-full border-2 overflow-hidden shadow-inner ${
          isFinalStep ? 'border-pink-400 ring-2 ring-amber-300/60' : 'border-frame/50'
        }`}
        role="progressbar"
        aria-label="ひっぱった ぐあい"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progressPct}
      >
        <div
          className={`h-full rounded-full transition-all duration-150 ${
            isFinalStep
              ? 'bg-gradient-to-r from-pink-400 via-amber-400 to-emerald-400'
              : 'bg-gradient-to-r from-emerald-400 to-amber-400'
          }`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* 選んだ順番そのままに埋まっていく6枠のチーム進捗 */}
      <div className="flex items-center justify-center gap-1.5 sm:gap-2.5">
        {Array.from({ length: HELPERS.length }, (_, slotIdx) => {
          const helperId = phase !== PHASE.START ? lineup[slotIdx] : null;
          const helper = helperId ? HELPER_MAP[helperId] : null;
          const isNewest = Boolean(helper) && slotIdx === helpersCount - 1;

          return (
            <div
              key={slotIdx}
              title={helper ? helper.name : 'つぎの なかま'}
              className={`w-9 h-9 sm:w-12 sm:h-12 short:w-8 short:h-8 rounded-full border-2 flex items-center justify-center p-1 transition-all duration-300 ${
                helper
                  ? isFinalStep
                    ? 'bg-pink-50 border-pink-400 shadow-md'
                    : isNewest
                      ? 'bg-amber-100 border-amber-400 scale-110 shadow-md'
                      : 'bg-emerald-100 border-emerald-400'
                  : 'bg-white/65 border-dashed border-slate-300 text-slate-400'
              }`}
            >
              {helper ? (
                <CharacterBadge id={helper.id} className="w-full h-full" />
              ) : (
                <span className="text-sm sm:text-base font-black select-none" aria-hidden="true">
                  ？
                </span>
              )}
            </div>
          );
        })}
      </div>
    </footer>
  );
}
