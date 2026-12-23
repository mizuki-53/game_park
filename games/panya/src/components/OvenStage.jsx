import React, { useEffect, useRef, useState } from 'react';
import {
  BAKE_RESULT,
  BAKE_SWEET_MAX,
  BAKE_SWEET_MIN,
  TIMING,
  getBakeInfo,
  judgeBakeProgress,
} from '../constants.js';
import { PROP_IMAGES } from '../panyaAssets.js';
import { playSweetSpotHint } from '../sound.js';
import { BreadGraphic } from './BakeryArt.jsx';

/**
 * レンガのオーブンで焼くフェーズ（タイミング遊び・失敗なし・自動遷移）。
 * - 0→100% まで白っぽい生生地がぷっくり膨らみながら黄金色のパンへリアルタイムに色づく
 * - 「こんがりゾーン」でタップするとキラキラ大成功演出！ 取り出し演出のあと自動でデコりへ進む
 */
export default function OvenStage({
  shapeId,
  bakeOpened,
  bakeResult,
  muted,
  showGuide,
  onFinishBake,
}) {
  const [progress, setProgress] = useState(0);
  const hintPlayedRef = useRef(false);
  const rafRef = useRef(null);
  const startTimeRef = useRef(null);
  const finishedRef = useRef(false);

  useEffect(() => {
    if (bakeOpened) return undefined;
    finishedRef.current = false;
    hintPlayedRef.current = false;
    startTimeRef.current = performance.now();

    const tick = (now) => {
      const elapsed = now - startTimeRef.current;
      const pct = Math.min(100, (elapsed / TIMING.OVEN_DURATION_MS) * 100);
      setProgress(pct);

      if (pct >= BAKE_SWEET_MIN && !hintPlayedRef.current) {
        hintPlayedRef.current = true;
        playSweetSpotHint(muted);
      }

      if (pct >= 100 && !finishedRef.current) {
        finishedRef.current = true;
        onFinishBake(judgeBakeProgress(100));
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [bakeOpened, muted, onFinishBake]);

  const handleStop = () => {
    if (bakeOpened || finishedRef.current) return;
    finishedRef.current = true;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    onFinishBake(judgeBakeProgress(progress));
  };

  const isInSweetZone = progress >= BAKE_SWEET_MIN && progress <= BAKE_SWEET_MAX;
  const info = bakeOpened ? getBakeInfo(bakeResult) : null;
  const isGolden = bakeOpened && bakeResult === BAKE_RESULT.GOLDEN;

  return (
    <div className="relative z-10 w-full h-full flex flex-col short:flex-row items-center justify-center gap-2.5 sm:gap-6 short:gap-6 px-3 py-1">
      {/* レンガの絵本オーブン */}
      <button
        type="button"
        onClick={handleStop}
        disabled={bakeOpened}
        aria-label="オーブンから パンを とりだす"
        className="relative w-60 h-52 sm:w-80 sm:h-68 short:w-60 short:h-48 shrink-0 flex items-center justify-center focus:outline-none group"
      >
        {/* 大成功時の後光エフェクト */}
        {isGolden && (
          <div
            className="absolute inset-2 rounded-full opacity-80 pointer-events-none animate-sunburst"
            style={{
              background:
                'repeating-conic-gradient(from 0deg, rgba(253, 224, 71, 0.55) 0deg 18deg, transparent 18deg 36deg)',
            }}
          />
        )}

        {/* オーブン本体イラスト */}
        <img
          src={PROP_IMAGES.oven}
          alt=""
          aria-hidden="true"
          draggable="false"
          className={`w-full h-full object-contain drop-shadow-xl transition-transform duration-150 ${
            !bakeOpened ? 'group-active:scale-95' : ''
          }`}
        />

        {/* オーブン窓の中のパン（焼けるにつれて膨らんで黄金色に変化、取り出し時は手前にぷっくり飛び出す！） */}
        <div
          className={`absolute flex items-center justify-center pointer-events-none transition-all duration-300 ${
            bakeOpened ? 'w-36 h-32 sm:w-48 sm:h-40 z-20' : 'w-24 h-20 sm:w-32 sm:h-26 z-10'
          }`}
          style={{
            top: bakeOpened ? '18%' : '37%',
            transform: bakeOpened
              ? 'scale(1.12)'
              : `scale(${0.76 + Math.min(1, progress / 100) * 0.28})`,
          }}
        >
          <BreadGraphic
            shape={shapeId}
            bakeState={bakeOpened ? bakeResult : undefined}
            bakeProgress={bakeOpened ? null : progress}
          />
        </div>

        {/* 黄金ゾーンの光るリング */}
        {isInSweetZone && !bakeOpened && (
          <div className="absolute inset-4 rounded-3xl ring-4 ring-[#fde047] bg-[#fde047]/15 animate-pulse pointer-events-none" />
        )}

        {/* 湯気＆キラキラ */}
        {(isInSweetZone || bakeOpened) && (
          <div className="absolute top-3 inset-x-0 flex justify-center gap-6 pointer-events-none z-30">
            <span className="text-xl sm:text-2xl text-white drop-shadow animate-steam-1">♨</span>
            <span className="text-xl sm:text-2xl text-amber-200 drop-shadow animate-steam-2">✦</span>
            <span className="text-xl sm:text-2xl text-white drop-shadow animate-steam-3">♨</span>
          </div>
        )}

        {isGolden && (
          <>
            <img
              src={PROP_IMAGES.sparkle}
              alt=""
              aria-hidden="true"
              className="absolute top-2 left-2 w-12 h-12 sm:w-14 sm:h-14 z-30 animate-pb-pop-in pointer-events-none"
            />
            <img
              src={PROP_IMAGES.sparkle}
              alt=""
              aria-hidden="true"
              className="absolute bottom-4 right-2 w-11 h-11 sm:w-13 sm:h-13 z-30 animate-pb-pop-in pointer-events-none"
            />
          </>
        )}

        {/* 初回・こんがりゾーン突入時の動く指ガイド */}
        {showGuide && isInSweetZone && !bakeOpened && (
          <div className="absolute right-4 bottom-4 pointer-events-none z-30">
            <div className="guide-hand-tap text-5xl sm:text-6xl short:text-4xl drop-shadow-md" aria-hidden="true">
              👆
            </div>
          </div>
        )}
      </button>

      {/* 右／下：焼き加減メーター＆とりだすミトンボタン */}
      <div className="flex flex-col items-center gap-2.5 sm:gap-3 w-full max-w-xs short:max-w-[250px]">
        <div className="pb-card w-full px-4 py-3 short:py-2.5 text-center">
          {!bakeOpened ? (
            <>
              <p className="text-base sm:text-lg short:text-sm font-black text-[#4a2d1b] mb-2">
                {isInSweetZone ? '✨ いまだ！ こんがり チャンス！' : 'ぷっくり やけてきたよ…'}
              </p>

              {/* アクセシブルな焼き加減ゲージ */}
              <div
                role="progressbar"
                aria-label="パンの やきかげん"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress)}
                className="relative h-6 w-full rounded-full bg-[#efe0c4] border-[3px] border-[#4a2d1b] overflow-hidden"
              >
                {/* こんがりスイートスポット帯 */}
                <div
                  className="absolute top-0 bottom-0 bg-[#fde047]/85 border-x-2 border-dashed border-[#c26a19]"
                  style={{
                    left: `${BAKE_SWEET_MIN}%`,
                    width: `${BAKE_SWEET_MAX - BAKE_SWEET_MIN}%`,
                  }}
                />
                {/* 現在値バー */}
                <div
                  className="h-full rounded-full transition-colors"
                  style={{
                    width: `${progress}%`,
                    backgroundColor: isInSweetZone
                      ? '#f59e0b'
                      : progress > BAKE_SWEET_MAX
                        ? '#b45309'
                        : '#eab676',
                  }}
                />
              </div>

              <div className="flex justify-between text-[11px] font-extrabold text-[#6e472f] mt-1 px-0.5">
                <span>もちもち</span>
                <span className="text-[#b45309] font-black">★こんがり★</span>
                <span>かりかり</span>
              </div>
            </>
          ) : (
            <div className="animate-pb-pop-in py-1">
              <span
                className="inline-block px-3 py-0.5 rounded-full text-xs sm:text-sm font-black border-2 border-[#4a2d1b] mb-1"
                style={{ backgroundColor: info.bg, color: info.color }}
              >
                {info.badge}
              </span>
              <p className="text-xl sm:text-2xl short:text-lg font-black text-[#4a2d1b]">
                {info.label} やけたよ！
              </p>
            </div>
          )}
        </div>

        {!bakeOpened && (
          <button
            type="button"
            onClick={handleStop}
            className={`pb-btn px-7 py-3 short:py-2.5 text-lg sm:text-xl short:text-base flex items-center gap-2 ${
              isInSweetZone ? 'pb-btn-gold animate-bounce' : 'pb-btn-primary'
            }`}
          >
            <img src={PROP_IMAGES.mitt} alt="" aria-hidden="true" className="w-7 h-7 object-contain" />
            <span>ちーん！ とりだす</span>
          </button>
        )}
      </div>
    </div>
  );
}
