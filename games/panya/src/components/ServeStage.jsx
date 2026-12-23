import React, { useMemo } from 'react';
import {
  BAKE_RESULT,
  BREAD_SHAPE_MAP,
  MAX_BITES,
  evaluateMatch,
  getBakeInfo,
} from '../constants.js';
import { PROP_IMAGES } from '../panyaAssets.js';
import { BreadGraphic, CustomerGraphic } from './BakeryArt.jsx';

const CRUMB_VECTORS = [
  { dx: '-34px', dy: '-28px', size: 9 },
  { dx: '36px', dy: '-24px', size: 8 },
  { dx: '-38px', dy: '16px', size: 7 },
  { dx: '30px', dy: '26px', size: 9 },
  { dx: '6px', dy: '-40px', size: 7 },
  { dx: '-10px', dy: '34px', size: 8 },
];

const CONFETTI_PIECES = [
  { left: '10%', color: '#f472b6', delay: '0s', drift: '-18px' },
  { left: '21%', color: '#facc15', delay: '0.08s', drift: '14px' },
  { left: '33%', color: '#34d399', delay: '0.04s', drift: '-12px' },
  { left: '46%', color: '#fb923c', delay: '0.16s', drift: '20px' },
  { left: '58%', color: '#60a5fa', delay: '0.07s', drift: '-22px' },
  { left: '70%', color: '#a78bfa', delay: '0.13s', drift: '16px' },
  { left: '82%', color: '#f43f5e', delay: '0.02s', drift: '-10px' },
  { left: '91%', color: '#f59e0b', delay: '0.19s', drift: '12px' },
];

/**
 * おきゃくさんに渡して食べるステージ ＆ 完食後の「きょう つくった パン」バスケット披露画面
 */
export default function ServeStage({
  order,
  shapeId,
  bakeResult,
  placedToppings,
  bites,
  biteTick,
  biteWord,
  bakedHistory,
  showGuide,
  onBite,
  onNextCustomer,
  onReturnToTitle,
}) {
  const isFinished = bites >= MAX_BITES;
  const bakeInfo = getBakeInfo(bakeResult);
  const shapeInfo = BREAD_SHAPE_MAP[shapeId];
  const crumbColor = shapeInfo?.crumbColor ?? '#d98a3c';

  const matchLevel = useMemo(
    () => evaluateMatch(shapeId, placedToppings, order),
    [shapeId, placedToppings, order],
  );

  const customerSpeech = useMemo(() => {
    if (matchLevel === 'perfect') return order.customer.speechPerfect;
    if (matchLevel === 'partial') return order.customer.speechPartial;
    return order.customer.speechSurprise;
  }, [matchLevel, order]);

  const isGrandCelebration =
    isFinished && (matchLevel === 'perfect' || bakeResult === BAKE_RESULT.GOLDEN);

  return (
    <div className="relative z-10 w-full h-full flex flex-col short:flex-row items-center justify-center gap-3 sm:gap-6 short:gap-5 px-3 py-2">
      {/* 完食時の紙吹雪シャワー */}
      {isFinished && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-30" aria-hidden="true">
          {CONFETTI_PIECES.map((c, idx) => (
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
      )}

      {/* どうぶつのおきゃくさん */}
      <div className="relative w-36 h-36 sm:w-52 sm:h-52 short:w-40 short:h-40 shrink-0 flex items-center justify-center">
        {isGrandCelebration && (
          <div
            className="absolute inset-0 rounded-full opacity-70 pointer-events-none animate-sunburst"
            style={{
              background:
                'repeating-conic-gradient(from 0deg, rgba(253, 224, 71, 0.5) 0deg 20deg, transparent 20deg 40deg)',
            }}
          />
        )}

        <div key={`cust-${biteTick}`} className="w-full h-full">
          <CustomerGraphic
            customerId={order.customer.id}
            mood={isFinished ? 'happy' : bites > 0 ? 'eating' : 'idle'}
          />
        </div>

        {/* 完食時のハート＆キラキラ星 */}
        {isFinished && (
          <>
            <span className="heart-particle text-3xl text-[#e65353]" style={{ '--dx': '-36px', animationDelay: '0s' }}>
              ♥
            </span>
            <span className="heart-particle text-2xl text-[#f59e0b]" style={{ '--dx': '38px', animationDelay: '0.16s' }}>
              ♥
            </span>
            <img
              src={PROP_IMAGES.sparkle}
              alt=""
              aria-hidden="true"
              className="absolute -top-2 right-0 w-11 h-11 animate-pb-pop-in pointer-events-none"
            />
          </>
        )}
      </div>

      {/* 右／下：セリフ＆パンのお皿 or バスケット履歴 */}
      <div className="flex flex-col items-center gap-2.5 sm:gap-3 short:gap-2 w-full max-w-md short:max-w-sm z-20">
        {/* せりふカード */}
        <div className="pb-card px-4 py-2.5 sm:px-5 sm:py-3 text-center w-full animate-pb-pop-in">
          <div className="flex items-center justify-center gap-1.5 mb-1 flex-wrap">
            <span
              className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-black border-2 border-[#4a2d1b]"
              style={{ backgroundColor: bakeInfo.bg, color: bakeInfo.color }}
            >
              {bakeInfo.label}
            </span>
            {matchLevel === 'perfect' && (
              <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-black bg-[#fce7f3] text-[#be185d] border-2 border-[#4a2d1b]">
                ♥ リクエストぴったり！
              </span>
            )}
          </div>
          <p className="text-base sm:text-xl short:text-base font-black text-[#4a2d1b] leading-snug">
            {isFinished
              ? `「${customerSpeech}」`
              : bites === 0
                ? '「わぁ〜 おいしそう！ いただきます！」'
                : '「もぐもぐ… ほっぺが おちそう〜！」'}
          </p>
        </div>

        {/* 食べる前〜食べている途中：歯型がついてパンくずが飛び散るトレイ */}
        {!isFinished ? (
          <button
            type="button"
            onClick={onBite}
            aria-label="パンを たべさせて あげる"
            className="relative w-56 h-40 sm:w-68 sm:h-48 short:w-56 short:h-38 flex items-center justify-center focus:outline-none active:scale-95 transition-transform"
          >
            <img
              src={PROP_IMAGES.tray}
              alt=""
              aria-hidden="true"
              draggable="false"
              className="absolute inset-0 w-full h-full object-contain drop-shadow-xl pointer-events-none"
            />

            <div
              key={`bite-bread-${bites}`}
              className={`relative w-[64%] h-[74%] ${bites > 0 ? 'animate-bite-shake' : 'animate-pb-pop-in'}`}
            >
              <BreadGraphic
                shape={shapeId}
                bakeState={bakeResult}
                toppings={placedToppings}
                bites={bites}
                maskId="serve-bread-bite-mask"
              />
            </div>

            {/* かじった瞬間のサクサクパンくず＆「ぱくっ！」「もぐもぐ！」吹き出し */}
            {biteTick > 0 && (
              <div
                key={`crumb-burst-${biteTick}`}
                className="absolute inset-0 pointer-events-none flex items-center justify-center z-30"
              >
                {CRUMB_VECTORS.map((cv, idx) => (
                  <span
                    key={idx}
                    className="bread-crumb"
                    style={{
                      width: cv.size,
                      height: cv.size,
                      backgroundColor: crumbColor,
                      '--dx': cv.dx,
                      '--dy': cv.dy,
                    }}
                  />
                ))}
                {biteWord && (
                  <span className="absolute -top-3 bg-[#fffaf0] border-[3px] border-[#d96441] text-[#c95d3d] font-black text-base sm:text-xl px-3.5 py-0.5 rounded-full shadow-md animate-pb-pop-in whitespace-nowrap">
                    {biteWord}
                  </span>
                )}
              </div>
            )}

            {/* 初回・1口目の前の動く指ガイド */}
            {showGuide && bites === 0 && (
              <div className="absolute right-6 bottom-4 pointer-events-none z-30">
                <div className="guide-hand-tap text-5xl sm:text-6xl short:text-4xl drop-shadow-md" aria-hidden="true">
                  👆
                </div>
              </div>
            )}
          </button>
        ) : (
          <>
            {/* 完食後：「きょう つくった パン」バスケットコレクション表示 */}
            {bakedHistory.length > 0 && (
              <div className="flex items-center gap-2 bg-[#fff9ec]/95 border-[3px] border-[#4a2d1b] rounded-2xl px-3 py-1.5 shadow-md max-w-full animate-pb-pop-in">
                <img
                  src={PROP_IMAGES.basket}
                  alt=""
                  aria-hidden="true"
                  className="w-10 h-8 sm:w-12 sm:h-9 object-contain shrink-0"
                />
                <div className="flex flex-col items-start min-w-0">
                  <span className="text-[10px] sm:text-xs font-extrabold text-[#6e472f]">
                    つくった パン ({bakedHistory.length}こ)
                  </span>
                  <div className="flex items-center gap-1 overflow-hidden">
                    {bakedHistory.slice(-6).map((b) => (
                      <div key={b.id} className="w-8 h-7 sm:w-10 sm:h-8 shrink-0">
                        <BreadGraphic
                          shape={b.shapeId}
                          bakeState={b.bakeResult}
                          toppings={b.toppings}
                          toppingSizeClass="w-[26%] h-[26%]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row short:flex-row items-center justify-center gap-2 sm:gap-2.5 w-full animate-pb-pop-in">
              <button
                type="button"
                onClick={onNextCustomer}
                className="pb-btn pb-btn-primary px-7 py-2.5 sm:px-7 sm:py-3 short:px-4 short:py-2 text-base sm:text-xl short:text-sm whitespace-nowrap"
              >
                つぎの おきゃくさん →
              </button>
              <button
                type="button"
                onClick={onReturnToTitle}
                className="pb-btn pb-btn-cream px-6 py-2 sm:px-5 sm:py-3 short:px-3.5 short:py-2 text-sm sm:text-base short:text-xs whitespace-nowrap"
              >
                タイトルへもどる
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
