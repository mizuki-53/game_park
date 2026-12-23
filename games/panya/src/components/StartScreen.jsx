import { PROP_IMAGES } from '../panyaAssets.js';
import { BreadGraphic } from './BakeryArt.jsx';

export function StartScreen({ onStart }) {
  return (
    <div className="relative z-10 w-full h-full flex flex-col short:flex-row items-center justify-center gap-3 sm:gap-6 short:gap-8 p-4 text-center">
      {/* 焼きたてパンの盛り合わせ */}
      <div className="flex items-end justify-center gap-1 sm:gap-2 shrink-0 animate-pb-bounce">
        <BreadGraphic shape="croissant" className="w-20 h-16 sm:w-28 sm:h-24 short:w-20 short:h-16 -rotate-6" />
        <BreadGraphic shape="kuma" className="w-28 h-24 sm:w-38 sm:h-32 short:w-26 short:h-22 -mt-3" />
        <BreadGraphic shape="melon" className="w-20 h-16 sm:w-28 sm:h-24 short:w-20 short:h-16 rotate-6" />
      </div>

      {/* 木製看板＆スタートボタン */}
      <div className="flex flex-col items-center gap-3 sm:gap-4">
        <div className="relative px-8 py-5 sm:px-12 sm:py-7 short:px-8 short:py-4 flex flex-col items-center justify-center">
          <img
            src={PROP_IMAGES.sign}
            alt=""
            aria-hidden="true"
            draggable="false"
            className="absolute inset-0 w-full h-full object-fill drop-shadow-lg pointer-events-none"
          />
          <p className="relative z-10 text-[11px] sm:text-sm font-black text-[#b85335] tracking-wider">
            こねて・やいて・デコっちゃおう
          </p>
          <h1 className="relative z-10 text-2xl sm:text-4xl short:text-2xl font-black text-[#4a2d1b] whitespace-nowrap mt-0.5">
            ぽんぽん パンやさん
          </h1>
        </div>

        <button
          type="button"
          onClick={onStart}
          className="pb-btn pb-btn-primary px-11 py-3.5 sm:px-14 sm:py-4 short:px-9 short:py-2.5 text-xl sm:text-3xl short:text-xl whitespace-nowrap"
        >
          あそぶ！
        </button>
      </div>
    </div>
  );
}
