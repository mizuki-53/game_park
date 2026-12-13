import { CharacterBadge } from './Character.jsx';

/**
 * 1〜5人目で抜けないときに表示する、次の仲間を呼ぶ大きなボタンカード。
 * 横向きスマホ（short:）では横並びに切り替えて高さを抑える。
 */
export function CallHelperCard({ nextHelper, onCall }) {
  if (!nextHelper) return null;

  return (
    <div className="absolute inset-x-0 top-2 sm:top-5 short:top-2 z-30 flex justify-center px-3 pointer-events-none">
      <button
        type="button"
        onClick={onCall}
        className="pointer-events-auto animate-pop-in bg-white/95 border-4 border-amber-400 rounded-[28px] shadow-2xl px-5 py-3 sm:px-8 sm:py-5 short:px-4 short:py-2 flex flex-col short:flex-row items-center gap-2 sm:gap-3 short:gap-4 active:scale-95 transition-transform max-w-full"
      >
        <div className="w-16 h-16 sm:w-20 sm:h-20 short:w-12 short:h-12 rounded-full bg-amber-50 border-2 border-amber-200 flex items-center justify-center shrink-0 overflow-hidden p-1">
          <CharacterBadge id={nextHelper.id} className="w-full h-full" />
        </div>
        <div className="text-center short:text-left">
          <p className="text-xs sm:text-sm font-bold text-slate-500">ぬけないなぁ…</p>
          <p className="text-xl sm:text-3xl short:text-lg font-black text-amber-600 whitespace-nowrap">
            {nextHelper.name}を よぼう！
          </p>
        </div>
        <span className="bg-amber-400 text-white font-black text-base sm:text-xl short:text-sm px-5 py-2 short:px-4 short:py-1.5 rounded-full shadow-md whitespace-nowrap shrink-0">
          てつだってー！
        </span>
      </button>
    </div>
  );
}
