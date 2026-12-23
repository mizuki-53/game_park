import React from 'react';
import { KNEAD_TARGET } from '../constants.js';
import { useKneadGesture } from '../hooks/useKneadGesture.js';
import { PROP_IMAGES } from '../panyaAssets.js';
import { InteractiveDoughBowl } from './BakeryArt.jsx';

const FLOUR_VECTORS = [
  { tx: '-64px', ty: '-44px' },
  { tx: '66px', ty: '-40px' },
  { tx: '-36px', ty: '-72px' },
  { tx: '42px', ty: '-68px' },
];

/**
 * きじをこねるステージ。
 * - ボウルの上を指でぐるぐる・左右になでる、またはタップすると生地がむにゅ〜っと伸びて膨らむ
 * - 5回分に達すると「ふわっふわ！」のキラキラ演出を見せて、自動で形えらびへ遷移する
 */
export default function KneadStage({
  kneadCount,
  kneadTick,
  kneadWord,
  showGuide,
  onKneadStep,
}) {
  const isDone = kneadCount >= KNEAD_TARGET;
  const { areaRef, deform, handlers } = useKneadGesture({
    enabled: !isDone,
    onKneadStep,
  });

  const progressPct = Math.min(100, Math.round((kneadCount / KNEAD_TARGET) * 100));

  return (
    <div className="relative z-10 w-full h-full flex flex-col short:flex-row items-center justify-center gap-3 sm:gap-6 short:gap-6 px-3 py-2">
      {/* ボウル＆なでられるパン生地 */}
      <div
        ref={areaRef}
        role="button"
        tabIndex={0}
        aria-label="パンの きじを なでる・こねる"
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onKneadStep();
          }
        }}
        onPointerDown={handlers.onPointerDown}
        onPointerMove={handlers.onPointerMove}
        onPointerUp={handlers.onPointerUp}
        onPointerCancel={handlers.onPointerCancel}
        onLostPointerCapture={handlers.onLostPointerCapture}
        className={`relative w-60 h-48 sm:w-80 sm:h-64 short:w-64 short:h-48 shrink-0 flex items-center justify-center focus:outline-none ${
          isDone ? '' : deform.active ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <div
          key={isDone ? 'done-bounce' : 'knead-bowl'}
          className={`w-full h-full ${isDone ? 'animate-pb-squish' : ''}`}
        >
          <InteractiveDoughBowl
            kneadCount={kneadCount}
            target={KNEAD_TARGET}
            deform={deform}
          />
        </div>

        {/* 粉ぱふぱふ＆擬音吹き出し（「ぽんっ！」「むにゅ〜！」） */}
        {kneadTick > 0 && (
          <div
            key={`puff-${kneadTick}`}
            className="absolute inset-0 pointer-events-none flex items-center justify-center"
          >
            {FLOUR_VECTORS.map((v, idx) => (
              <span
                key={idx}
                className="flour-puff"
                style={{ '--tx': v.tx, '--ty': v.ty }}
              />
            ))}
            {kneadWord && (
              <span className="absolute -top-2 sm:top-0 bg-[#fffaf0] border-[3px] border-[#c95d3d] text-[#c95d3d] font-black text-lg sm:text-2xl short:text-base px-4 py-1 rounded-full shadow-lg animate-pb-pop-in whitespace-nowrap">
                {kneadWord}
              </span>
            )}
          </div>
        )}

        {/* こね完了時のキラキラ星 */}
        {isDone && (
          <>
            <img
              src={PROP_IMAGES.sparkle}
              alt=""
              aria-hidden="true"
              className="absolute -top-2 left-4 w-12 h-12 sm:w-14 sm:h-14 animate-pb-pop-in pointer-events-none"
            />
            <img
              src={PROP_IMAGES.sparkle}
              alt=""
              aria-hidden="true"
              className="absolute top-2 right-3 w-10 h-10 sm:w-12 sm:h-12 animate-pb-pop-in pointer-events-none"
            />
          </>
        )}

        {/* 初回でまだ触っていないときの動くお手本指ガイド */}
        {showGuide && kneadCount === 0 && !deform.active && (
          <div className="absolute left-1/2 top-[38%] -translate-x-1/2 pointer-events-none z-20">
            <div className="guide-hand-rub text-5xl sm:text-6xl short:text-4xl drop-shadow-md" aria-hidden="true">
              👆
            </div>
          </div>
        )}
      </div>

      {/* 案内カード＆ふわふわ進捗ゲージ */}
      <div className="flex flex-col items-center gap-3 w-full max-w-xs short:max-w-[240px]">
        <div className="pb-card w-full px-5 py-3.5 short:py-2.5 text-center">
          <p className="text-base sm:text-xl short:text-base font-black text-[#4a2d1b] mb-2">
            {isDone ? '✨ ふわっふわに なったよ！ ✨' : 'ゆびで なでて こねよう！'}
          </p>

          {/* アクセシブルな進捗バー */}
          <div
            role="progressbar"
            aria-label="きじの ふわふわ ぐあい"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPct}
            className="h-5 w-full rounded-full bg-[#efe0c4] border-[3px] border-[#4a2d1b] overflow-hidden p-0.5"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#f5c453] to-[#e07a3c] transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex items-center justify-center gap-2 mt-2.5 short:mt-2">
            {Array.from({ length: KNEAD_TARGET }, (_, i) => (
              <span
                key={i}
                className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 border-[#4a2d1b] transition-all duration-200 ${
                  i < kneadCount ? 'bg-[#e69d35] scale-115' : 'bg-[#fff8ea]'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
