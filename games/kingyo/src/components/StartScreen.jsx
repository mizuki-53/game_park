import { FISH_ASPECT, TARGET_COLOR } from '../constants.js';
import { Fish } from './Fish.jsx';

export function StartScreen({ onStart }) {
  return (
    <div className="absolute inset-0 flex flex-col short:flex-row items-center justify-center p-4 sm:p-6 text-center gap-4 short:gap-8">
      <div className="shrink-0 w-[110px] sm:w-[150px] short:w-[100px]" style={{ aspectRatio: FISH_ASPECT }}>
        <Fish color={TARGET_COLOR} width="100%" />
      </div>
      <div className="flex flex-col items-center">
        <h1 className="text-3xl sm:text-5xl font-black text-slate-700 mt-2 mb-6 short:mt-0 short:mb-4 whitespace-nowrap">
          きんぎょが にげた
        </h1>
        <button
          type="button"
          onClick={onStart}
          className="bg-pink-500 text-white text-2xl sm:text-3xl font-black px-14 py-4 short:px-10 short:py-3 rounded-full shadow-lg active:scale-95 transition-transform whitespace-nowrap"
        >
          あそぶ
        </button>
      </div>
    </div>
  );
}
