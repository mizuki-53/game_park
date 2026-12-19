import { MAX_BITES, PHASE } from '../constants.js';
import { useElementSize } from '../hooks/useElementSize.js';
import { PLATE_IMG, SENBEI_IMAGES, YUNOMI_IMG } from '../senbeiAssets.js';

/**
 * 丸い和皿の上におせんべい8枚をお花のように盛り付ける座標（お皿サイズに対する %）。
 * 中央に1枚＋周囲に7枚で重なりすぎず、3歳児の指で1枚ずつタップしやすい配置。
 */
const PLATE_SLOTS = [
  { x: 50, y: 50, rot: -4 },
  { x: 50, y: 21, rot: 6 },
  { x: 73, y: 31, rot: -10 },
  { x: 79, y: 55, rot: 8 },
  { x: 65, y: 76, rot: -6 },
  { x: 35, y: 76, rot: 9 },
  { x: 21, y: 55, rot: -8 },
  { x: 27, y: 31, rot: 5 },
];

const CRUMB_VECTORS = [
  { dx: '-28px', dy: '-26px', size: 8 },
  { dx: '30px', dy: '-22px', size: 7 },
  { dx: '-32px', dy: '14px', size: 6 },
  { dx: '26px', dy: '24px', size: 8 },
  { dx: '4px', dy: '-34px', size: 6 },
  { dx: '-8px', dy: '30px', size: 7 },
];

const CONFETTI = [
  { left: '10%', color: '#fb923c', delay: '0s', drift: '-16px' },
  { left: '22%', color: '#f472b6', delay: '0.08s', drift: '18px' },
  { left: '36%', color: '#facc15', delay: '0.03s', drift: '-12px' },
  { left: '50%', color: '#34d399', delay: '0.14s', drift: '16px' },
  { left: '64%', color: '#60a5fa', delay: '0.06s', drift: '-20px' },
  { left: '78%', color: '#a78bfa', delay: '0.12s', drift: '14px' },
  { left: '90%', color: '#f87171', delay: '0.04s', drift: '-10px' },
];

/**
 * お皿の上の1枚を描画する。
 * bites === 1 のときは SVG マスクで右上からガブッと丸い歯形で一口かじられた姿になる。
 */
function BittenSenbeiGraphic({ imgSrc, bites, maskId }) {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible drop-shadow-md" aria-hidden="true">
      {bites === 1 && (
        <defs>
          <mask id={maskId}>
            <rect x="0" y="0" width="100" height="100" fill="white" />
            {/* 右上からガブッとかじった3連の可愛い歯形 */}
            <circle cx="80" cy="22" r="26" fill="black" />
            <circle cx="64" cy="14" r="20" fill="black" />
            <circle cx="88" cy="40" r="20" fill="black" />
          </mask>
        </defs>
      )}
      <image
        href={imgSrc}
        x="2"
        y="2"
        width="96"
        height="96"
        preserveAspectRatio="xMidYMid meet"
        mask={bites === 1 ? `url(#${maskId})` : undefined}
      />
    </svg>
  );
}

/**
 * 8枚焼けたあとの「和皿でぱりぽり食べる」ステージ ＆ 完食後の「ごちそうさま！」画面。
 */
export function EatingPlateStage({ state, onBite, onRestart }) {
  const [wrapRef, wrapSize] = useElementSize();
  const { phase, crackers, biteEffect } = state;
  const isFinished = phase === PHASE.FINISHED;

  // 縦横どちらの画面でもお皿が正方形で綺麗に収まる直径を計算
  const minSide = wrapSize.width && wrapSize.height ? Math.min(wrapSize.width, wrapSize.height) : 320;
  const plateSize = Math.max(230, Math.min(minSide - 12, 520));
  const senbeiPx = Math.round(plateSize * 0.255);

  return (
    <div
      ref={wrapRef}
      className="relative w-full h-full max-w-4xl bg-white/75 border-[6px] sm:border-[10px] border-[#cbb698] rounded-[28px] sm:rounded-[44px] shadow-xl overflow-hidden flex items-center justify-center"
    >
      {/* 脇に添える緑茶の湯のみ（広い画面では右下、狭い画面でも邪魔にならない位置） */}
      <img
        src={YUNOMI_IMG}
        alt=""
        aria-hidden="true"
        draggable="false"
        className="absolute right-2 bottom-2 sm:right-6 sm:bottom-5 w-16 h-16 sm:w-24 sm:h-24 short:w-16 short:h-16 object-contain drop-shadow-md pointer-events-none select-none opacity-95"
      />

      {/* 中央の水彩和皿 */}
      <div className="relative shrink-0" style={{ width: plateSize, height: plateSize }}>
        <img
          src={PLATE_IMG}
          alt=""
          aria-hidden="true"
          draggable="false"
          className="w-full h-full object-contain drop-shadow-xl pointer-events-none select-none"
        />

        {/* 和皿に盛られた8枚のおせんべい */}
        {crackers.map((cracker, idx) => {
          const slot = PLATE_SLOTS[idx % PLATE_SLOTS.length];
          const isEaten = cracker.bites >= MAX_BITES;
          const isJustBitten = biteEffect && biteEffect.id === cracker.id;
          const imgSrc = SENBEI_IMAGES[cracker.type?.id] ?? SENBEI_IMAGES.nori;
          const crumbColor = cracker.type?.crumbColor ?? '#c97228';

          return (
            <div
              key={cracker.id}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${slot.x}%`,
                top: `${slot.y}%`,
                width: senbeiPx,
                height: senbeiPx,
              }}
            >
              {!isEaten && (
                <button
                  type="button"
                  data-plate-senbei={cracker.id}
                  data-bites={cracker.bites}
                  aria-label={`${cracker.type?.name ?? 'おせんべい'}を たべる`}
                  className="w-full h-full rounded-full active:scale-90 transition-transform focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-400"
                  style={{ transform: `rotate(${slot.rot}deg)` }}
                  onPointerDown={(e) => {
                    if (e.pointerType === 'mouse' && e.button !== 0) return;
                    onBite(cracker.id);
                  }}
                  onClick={(e) => {
                    if (e.detail === 0) onBite(cracker.id);
                  }}
                >
                  <div
                    key={`bite-anim-${cracker.bites}`}
                    className={`w-full h-full ${cracker.bites === 1 ? 'animate-bite-shake' : 'animate-pop-in'}`}
                  >
                    <BittenSenbeiGraphic
                      imgSrc={imgSrc}
                      bites={cracker.bites}
                      maskId={`bite-mask-${cracker.id}`}
                    />
                  </div>
                </button>
              )}

              {/* かじった瞬間のおせんべいのかけら＆「ぱりっ！」「ぽりっ！」吹き出し */}
              {isJustBitten && (
                <div
                  key={`crumb-fx-${biteEffect.tick}`}
                  className="absolute inset-0 pointer-events-none z-30 flex items-center justify-center"
                >
                  {CRUMB_VECTORS.map((cv, cIdx) => (
                    <span
                      key={cIdx}
                      className="senbei-crumb"
                      style={{
                        width: cv.size,
                        height: cv.size,
                        backgroundColor: crumbColor,
                        '--dx': cv.dx,
                        '--dy': cv.dy,
                      }}
                    />
                  ))}
                  <span className="absolute -top-5 bg-white/95 border-2 border-orange-400 text-orange-600 font-black text-sm sm:text-lg px-2.5 py-0.5 rounded-full shadow-md whitespace-nowrap animate-pop-in">
                    {biteEffect.word}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 8枚ぜんぶ食べ終わったときの「ごちそうさま！」オーバーレイ */}
      {isFinished && (
        <>
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-30">
            {CONFETTI.map((c, idx) => (
              <div
                key={idx}
                className="confetti-piece"
                style={{
                  left: c.left,
                  backgroundColor: c.color,
                  animationDelay: c.delay,
                  '--drift': c.drift,
                }}
              />
            ))}
          </div>

          <div className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-amber-50/45">
            <div className="animate-pop-in bg-white/95 border-4 border-orange-300 rounded-[32px] shadow-2xl px-7 py-6 sm:px-10 sm:py-8 short:px-6 short:py-4 text-center flex flex-col short:flex-row items-center gap-4 sm:gap-6">
              <div>
                <h2 className="text-3xl sm:text-5xl short:text-3xl font-black text-orange-600 mb-1.5 whitespace-nowrap">
                  ごちそうさま！
                </h2>
                <p className="text-base sm:text-2xl short:text-base font-bold text-stone-600 whitespace-nowrap">
                  ぱりぱり おいしかったね！
                </p>
              </div>
              <button
                type="button"
                onClick={onRestart}
                className="bg-orange-500 text-white text-xl sm:text-2xl short:text-lg font-black px-9 py-4 short:px-7 short:py-3 rounded-full shadow-lg border-b-4 border-orange-700 active:scale-95 transition-transform whitespace-nowrap"
              >
                もういっかい
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
