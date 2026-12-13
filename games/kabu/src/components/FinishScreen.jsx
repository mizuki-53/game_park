import { CropMini } from './Crop.jsx';

export function FinishScreen({ crop, harvested, onRestart }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-3 sm:p-6 bg-gradient-to-b from-sky-100/80 via-amber-50/70 to-emerald-50/80">
      <div className="bg-white/95 p-5 sm:p-8 short:p-4 rounded-[30px] shadow-xl border-4 border-amber-200 text-center flex flex-col short:flex-row items-center gap-4 sm:gap-6 max-w-full animate-pop-in">
        <div className="relative shrink-0 flex flex-col items-center">
          {crop.rare && (
            <span className="bg-amber-400 text-white text-xs sm:text-sm font-black px-3 py-0.5 rounded-full shadow mb-1">
              ★ レア！ ★
            </span>
          )}
          <CropMini cropId={crop.id} className="w-24 h-32 sm:w-32 sm:h-40 short:w-20 short:h-24" />
        </div>

        <div className="flex flex-col items-center short:items-start gap-2 sm:gap-3">
          <h2 className="text-2xl sm:text-4xl short:text-2xl font-black text-emerald-600 whitespace-nowrap">
            {crop.name}！
          </h2>
          <p className="text-base sm:text-xl short:text-sm font-bold text-slate-600 whitespace-nowrap">
            みんなで ぬけたね！
          </p>

          {harvested.length > 1 && (
            <div className="flex items-center gap-1 bg-amber-50 px-3 py-1.5 rounded-2xl border border-amber-200">
              <span className="text-xs font-bold text-amber-700 mr-1">ぬいたよ:</span>
              {harvested.slice(-6).map((item, idx) => (
                <CropMini key={`${item.id}-${idx}`} cropId={item.id} className="w-6 h-8" />
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={onRestart}
            className="mt-1 bg-emerald-500 text-white px-9 py-3.5 short:px-7 short:py-2.5 rounded-full text-xl sm:text-2xl short:text-lg font-black whitespace-nowrap shadow-lg active:scale-95 transition-transform"
          >
            もういっかい
          </button>
        </div>
      </div>
    </div>
  );
}
