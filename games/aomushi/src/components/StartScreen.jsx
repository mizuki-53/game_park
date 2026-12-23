import { CaterpillarArt } from './CollageCreatureArt.jsx';
import { CollageFoodArt } from './CollageFoodArt.jsx';

export function StartScreen({ onStart }) {
  return (
    <div className="relative w-full h-full overflow-clip rounded-[22px] sm:rounded-[32px] bg-gradient-to-b from-sky-100 via-amber-50 to-lime-100 flex flex-col short:flex-row items-center justify-center gap-3 sm:gap-6 short:gap-8 p-4">
      <div className="absolute -top-8 -right-8 w-32 h-32 sm:w-44 sm:h-44 rounded-full bg-amber-300/70 pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-[30%] bg-lime-300/55 rounded-t-[50%] pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center gap-1 w-full max-w-sm short:max-w-[46%]">
        <div className="flex items-end gap-1.5">
          {['apple', 'pear', 'plum', 'strawberry', 'orange'].map((id, i) => (
            <div key={id} className="animate-food-wiggle" style={{ animationDelay: `${i * 0.15}s` }}>
              <CollageFoodArt foodId={id} className="w-10 h-10 sm:w-14 sm:h-14 short:w-9 short:h-9" />
            </div>
          ))}
        </div>
        <div className="w-full h-28 sm:h-40 short:h-24 flex items-center justify-center">
          <CaterpillarArt segments={4} bodyScale={0.86} />
        </div>
      </div>

      <div className="relative z-10 flex flex-col items-center">
        <h1 className="text-3xl sm:text-5xl short:text-3xl font-black text-lime-800 leading-tight mb-4 sm:mb-6 short:mb-3 whitespace-nowrap">
          ぱくぱく あおむし
        </h1>
        <button
          type="button"
          onClick={onStart}
          className="bg-red-500 text-white text-2xl sm:text-3xl short:text-xl font-black px-12 py-3.5 sm:py-4 short:px-9 short:py-3 rounded-full shadow-xl border-b-4 border-red-700 active:scale-95 transition-transform whitespace-nowrap"
        >
          あそぶ
        </button>
      </div>
    </div>
  );
}
