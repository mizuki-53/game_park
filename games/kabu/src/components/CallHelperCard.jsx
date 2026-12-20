import { CharacterBadge } from './Character.jsx';

/**
 * 1〜5人目で抜けないときに表示する、次の仲間を選ぶカードパネル。
 * 未登場の残りメンバーからランダムに最大3人が並び、好きな1人をタップして呼べる。
 */
export function CallHelperCard({ choices = [], onCall }) {
  if (!choices.length) return null;

  const isLastOne = choices.length === 1;

  return (
    <div className="absolute inset-x-0 top-2 sm:top-4 short:top-1.5 z-30 flex justify-center px-2 sm:px-4 pointer-events-none">
      <div className="pointer-events-auto animate-pop-in bg-white/95 border-4 border-amber-400 rounded-[26px] sm:rounded-[32px] shadow-2xl px-3 py-2.5 sm:px-6 sm:py-4 short:px-3.5 short:py-2 flex flex-col items-center gap-2 sm:gap-3 short:gap-1.5 max-w-full">
        {/* 見出し */}
        <div className="text-center leading-tight">
          <p className="text-[11px] sm:text-sm short:text-[11px] font-bold text-slate-500">
            ぬけないなぁ…
          </p>
          <p className="text-base sm:text-2xl short:text-base font-black text-amber-600 whitespace-nowrap">
            {isLastOne ? `${choices[0].name}を よぼう！` : 'つぎは だれを よぶ？'}
          </p>
        </div>

        {/* 候補カード（最大3人） */}
        <div className="flex items-stretch justify-center gap-2 sm:gap-3.5 short:gap-2.5">
          {choices.map((helper) => (
            <button
              key={helper.id}
              type="button"
              data-helper-choice={helper.id}
              aria-label={`${helper.name}を よぶ`}
              onClick={() => onCall(helper.id)}
              className="group bg-gradient-to-b from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 border-3 border-amber-300 hover:border-amber-500 rounded-2xl px-2.5 py-2 sm:px-4 sm:py-3 short:px-3 short:py-1.5 shadow-[0_4px_0_0_#f59e0b] active:translate-y-1 active:shadow-none transition-all flex flex-col short:flex-row items-center justify-center gap-1 sm:gap-1.5 short:gap-2 min-w-[84px] sm:min-w-[116px] short:min-w-0"
            >
              <div className="w-12 h-12 sm:w-16 sm:h-16 short:w-10 short:h-10 rounded-full bg-white border-2 border-amber-200 flex items-center justify-center shrink-0 overflow-hidden p-0.5 shadow-inner">
                <CharacterBadge id={helper.id} className="w-full h-full" />
              </div>
              <span className="text-xs sm:text-base short:text-sm font-black text-amber-900 whitespace-nowrap">
                {helper.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
