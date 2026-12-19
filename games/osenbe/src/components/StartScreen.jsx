import { PLATE_IMG, SENBEI_IMAGES, YUNOMI_IMG } from '../senbeiAssets.js';

export function StartScreen({ onStart }) {
  return (
    <div className="relative w-full h-full max-w-4xl bg-white/80 border-[6px] sm:border-[10px] border-[#cbb698] rounded-[28px] sm:rounded-[44px] shadow-xl overflow-hidden flex flex-col short:flex-row items-center justify-center p-5 sm:p-8 short:p-4 gap-5 short:gap-8 text-center">
      {/* 水彩の和皿に盛られたおせんべいとお茶のイラスト */}
      <div className="relative w-44 h-44 sm:w-56 sm:h-56 short:w-36 short:h-36 shrink-0 flex items-center justify-center">
        <img
          src={PLATE_IMG}
          alt=""
          aria-hidden="true"
          draggable="false"
          className="w-full h-full object-contain drop-shadow-lg select-none pointer-events-none"
        />
        <img
          src={SENBEI_IMAGES.nori}
          alt=""
          aria-hidden="true"
          draggable="false"
          className="absolute w-[38%] h-[38%] left-[20%] top-[26%] -rotate-12 object-contain drop-shadow select-none pointer-events-none"
        />
        <img
          src={SENBEI_IMAGES.goma}
          alt=""
          aria-hidden="true"
          draggable="false"
          className="absolute w-[36%] h-[36%] right-[18%] top-[24%] rotate-12 object-contain drop-shadow select-none pointer-events-none"
        />
        <img
          src={SENBEI_IMAGES.heart}
          alt=""
          aria-hidden="true"
          draggable="false"
          className="absolute w-[38%] h-[38%] left-[32%] bottom-[18%] rotate-3 object-contain drop-shadow select-none pointer-events-none"
        />
        <img
          src={YUNOMI_IMG}
          alt=""
          aria-hidden="true"
          draggable="false"
          className="absolute -right-5 -bottom-2 w-16 h-16 sm:w-20 sm:h-20 short:w-14 short:h-14 object-contain drop-shadow-md select-none pointer-events-none"
        />
      </div>

      <div className="flex flex-col items-center">
        <h1 className="text-3xl sm:text-5xl short:text-3xl font-black text-orange-700 leading-tight mb-5 short:mb-3 whitespace-nowrap">
          おせんべ
          <br />
          やけたかな？
        </h1>
        <button
          type="button"
          onClick={onStart}
          className="bg-orange-500 text-white text-2xl sm:text-3xl short:text-xl font-black px-12 py-4 short:px-9 short:py-3 rounded-full shadow-xl border-b-4 border-orange-700 active:scale-95 transition-transform whitespace-nowrap"
        >
          あそぶ
        </button>
      </div>
    </div>
  );
}
