import { CropMini } from './Crop.jsx';
import { CharacterBadge } from './Character.jsx';

export function StartScreen({ onStart }) {
  return (
    <div className="absolute inset-0 flex flex-col short:flex-row items-center justify-center p-4 sm:p-6 text-center gap-4 short:gap-8 bg-gradient-to-b from-sky-100 via-sky-50 to-emerald-50">
      <div className="flex items-end justify-center shrink-0">
        <CropMini cropId="turnip" className="w-20 h-24 sm:w-28 sm:h-36 short:w-16 short:h-20" />
        <CharacterBadge id="grandpa" className="w-20 h-24 sm:w-28 sm:h-36 short:w-16 short:h-20 -ml-3" />
      </div>
      <div className="flex flex-col items-center">
        <h1 className="text-3xl sm:text-5xl font-black text-slate-700 mt-1 mb-5 short:mt-0 short:mb-3 whitespace-nowrap">
          おおきなかぶ
        </h1>
        <button
          type="button"
          onClick={onStart}
          className="bg-emerald-500 text-white text-2xl sm:text-3xl font-black px-14 py-4 short:px-10 short:py-3 rounded-full shadow-lg active:scale-95 transition-transform whitespace-nowrap"
        >
          あそぶ
        </button>
      </div>
    </div>
  );
}
