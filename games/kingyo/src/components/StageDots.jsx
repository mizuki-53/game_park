import { STAGES } from '../constants.js';

/** 進み具合を表す丸 */
export function StageDots({ currentIndex, active }) {
  return (
    <div
      className="h-8 sm:h-10 short:h-auto short:w-10 shrink-0 flex short:flex-col items-center justify-center gap-2 sm:gap-3"
      role="progressbar"
      aria-valuemin={1}
      aria-valuemax={STAGES.length}
      aria-valuenow={currentIndex + 1}
    >
      {STAGES.map((s, i) => (
        <div
          key={s.id}
          className={`w-3 h-3 sm:w-5 sm:h-5 rounded-full border-2 border-white shadow-sm transition-all duration-300 ${
            active && i <= currentIndex ? 'bg-pink-500 scale-125' : 'bg-slate-300'
          }`}
        />
      ))}
    </div>
  );
}
