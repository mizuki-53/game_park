import { WEATHER_BUTTON_IDS } from '../constants.js';
import { AnimalArt } from './AnimalArt.jsx';
import { JuiceCanArt } from './JuiceCanArt.jsx';

export function StartScreen({ onStart }) {
  return (
    <div className="w-full h-full max-w-4xl bg-white/85 border-[6px] sm:border-[10px] border-[#e2b897] rounded-[28px] sm:rounded-[44px] shadow-xl overflow-hidden flex flex-col short:flex-row items-center justify-center p-4 sm:p-8 short:p-4 gap-4 sm:gap-7 short:gap-8 text-center">
      {/* 色鉛筆パステル風のお天気ジュース缶と動物たち */}
      <div className="flex flex-col items-center gap-2 shrink-0">
        <div className="flex items-end justify-center gap-1.5 sm:gap-3">
          {WEATHER_BUTTON_IDS.map((id, i) => (
            <div
              key={id}
              className="animate-gentle-bob"
              style={{ animationDelay: `${i * 0.15}s` }}
            >
              <JuiceCanArt weatherId={id} className="w-11 h-16 sm:w-14 sm:h-20 short:w-10 short:h-14 drop-shadow" />
            </div>
          ))}
          <div className="animate-gentle-bob" style={{ animationDelay: '0.6s' }}>
            <JuiceCanArt weatherId="rainbow" className="w-12 h-17 sm:w-16 sm:h-22 short:w-11 short:h-15 drop-shadow-md" />
          </div>
        </div>
        <div className="flex items-center justify-center gap-2">
          <AnimalArt animalId="frog" mood="happy" className="w-14 h-14 sm:w-20 sm:h-20 short:w-12 short:h-12" />
          <AnimalArt animalId="penguin" mood="normal" className="w-14 h-14 sm:w-20 sm:h-20 short:w-12 short:h-12" />
          <AnimalArt animalId="sheep" mood="happy" className="w-14 h-14 sm:w-20 sm:h-20 short:w-12 short:h-12" />
        </div>
      </div>

      <div className="flex flex-col items-center">
        <h1 className="text-2xl sm:text-5xl short:text-3xl font-black text-red-500 leading-tight mb-4 sm:mb-6 short:mb-3 whitespace-nowrap drop-shadow-xs">
          おてんき
          <br />
          じどうはんばいき
        </h1>
        <button
          type="button"
          onClick={onStart}
          className="bg-amber-400 text-red-700 text-2xl sm:text-3xl short:text-xl font-black px-12 py-3.5 sm:py-4 short:px-9 short:py-3 rounded-full shadow-[0_6px_0_0_#d97706] active:translate-y-1 active:shadow-none transition-all whitespace-nowrap"
        >
          あそぶ
        </button>
      </div>
    </div>
  );
}
