import { useEffect, useMemo } from 'react';
import { HELPERS, PHASE, computeLineupLayout, getPullsNeeded } from '../constants.js';
import { useDragPull } from '../hooks/useDragPull.js';
import { CropArtwork } from './Crop.jsx';
import { StageCharacter } from './Character.jsx';
import { CallHelperCard } from './CallHelperCard.jsx';

const GROUND_Y = 315;
const CROP_X = 105;

const CONFETTI_PIECES = [
  { left: '12%', color: '#f472b6', delay: '0s', drift: '-18px' },
  { left: '22%', color: '#facc15', delay: '0.1s', drift: '14px' },
  { left: '34%', color: '#34d399', delay: '0.05s', drift: '-12px' },
  { left: '46%', color: '#60a5fa', delay: '0.18s', drift: '20px' },
  { left: '58%', color: '#a78bfa', delay: '0.08s', drift: '-22px' },
  { left: '70%', color: '#fb923c', delay: '0.15s', drift: '16px' },
  { left: '82%', color: '#f43f5e', delay: '0.03s', drift: '-10px' },
  { left: '90%', color: '#22d3ee', delay: '0.2s', drift: '12px' },
];

const CLIMAX_STARS = [
  { cx: 52, cy: 235, scale: 1.0, delay: '0s' },
  { cx: 162, cy: 215, scale: 0.9, delay: '0.25s' },
  { cx: 112, cy: 165, scale: 1.15, delay: '0.45s' },
  { cx: 295, cy: 175, scale: 0.85, delay: '0.15s' },
  { cx: 445, cy: 185, scale: 0.95, delay: '0.35s' },
];

/** 指を離したときはばねのように戻り、引っぱっている間は前の人ほど少し遅れてつられる */
function followTransition(active, index) {
  return active
    ? `transform ${70 + index * 40}ms ease-out`
    : `transform 560ms cubic-bezier(0.34, 1.8, 0.64, 1) ${index * 25}ms`;
}

/**
 * 仲間が増えるごとに少しずつ広がり、6人全員そろうと金色に光り出す地面のひび割れ。
 */
function GroundCracks({ helpersCount, isFinalStep, pullCount }) {
  if (helpersCount < 2) return null;
  const glow = isFinalStep;
  const strokeColor = glow ? '#fde047' : '#4a2c11';
  const subStroke = '#4a2c11';

  return (
    <g transform={`translate(${CROP_X}, ${GROUND_Y + 6})`} strokeLinecap="round" strokeLinejoin="round" fill="none">
      {/* 6人目クライマックス時はひび割れの奥から金色の光がふわっと漏れる */}
      {glow && (
        <ellipse
          cx="0"
          cy="4"
          rx={56 + pullCount * 12}
          ry={14 + pullCount * 4}
          fill="#fde047"
          opacity={0.38 + pullCount * 0.18}
          className="animate-pulse"
        />
      )}

      {/* 2人目〜：中央から左右への小さなひび */}
      <path d="M-8,2 L-22,12 L-16,22" stroke={subStroke} strokeWidth="3.5" />
      <path d="M10,2 L24,13 L20,24" stroke={subStroke} strokeWidth="3.5" />
      {glow && (
        <>
          <path d="M-8,2 L-22,12 L-16,22" stroke={strokeColor} strokeWidth="2" />
          <path d="M10,2 L24,13 L20,24" stroke={strokeColor} strokeWidth="2" />
        </>
      )}

      {/* 3人目〜：さらに外側へ枝分かれ */}
      {helpersCount >= 3 && (
        <>
          <path d="M-22,12 L-38,16 L-46,27" stroke={subStroke} strokeWidth="3.2" />
          <path d="M24,13 L40,18 L48,29" stroke={subStroke} strokeWidth="3.2" />
          {glow && (
            <>
              <path d="M-22,12 L-38,16 L-46,27" stroke={strokeColor} strokeWidth="1.8" />
              <path d="M24,13 L40,18 L48,29" stroke={strokeColor} strokeWidth="1.8" />
            </>
          )}
        </>
      )}

      {/* 4人目〜：中央深くへの縦ひび */}
      {helpersCount >= 4 && (
        <>
          <path d="M0,4 L-4,20 L6,36 L0,50" stroke={subStroke} strokeWidth="3.8" />
          {glow && <path d="M0,4 L-4,20 L6,36 L0,50" stroke={strokeColor} strokeWidth="2.2" />}
        </>
      )}

      {/* 5人目〜：大きく広がる地割れ */}
      {helpersCount >= 5 && (
        <>
          <path d="M-38,16 L-58,12 M6,36 L26,46 M-4,20 L-26,38" stroke={subStroke} strokeWidth="3.2" />
          {glow && (
            <path d="M-38,16 L-58,12 M6,36 L26,46 M-4,20 L-26,38" stroke={strokeColor} strokeWidth="1.8" />
          )}
        </>
      )}
    </g>
  );
}

/**
 * 絵本のようなメインステージ（空・土・かぶ・選んだ順のオリジナル隊列・吹き出し・操作エリア）。
 */
export function StageScene({ state, onChargeReady, onPull, onCallHelper, onSkipPop, onLiveTension }) {
  const { phase, lineup, choices, pullCount, pullTick, crop, lastChant } = state;
  const helpersCount = lineup.length;
  const isPullingPhase = phase === PHASE.PULLING;
  const isSlipping = phase === PHASE.SLIPPING;
  const isPopped = phase === PHASE.POPPED;
  const isJoining = phase === PHASE.JOINING;
  const isFinalStep = helpersCount === HELPERS.length;

  const pullsNeeded = getPullsNeeded(helpersCount);
  const isLastPullOfTurn = pullCount + 1 >= pullsNeeded;

  const { stageRef, drag, handlers } = useDragPull({
    enabled: isPullingPhase,
    isLastPullOfTurn,
    onChargeReady,
    onCommitPull: onPull,
  });
  const { active, vx, vy, tension, charged } = drag;

  // ドラッグ中の張り具合を親の下部ゲージにもリアルタイム反映
  const liveProgress = active ? (charged ? 1 : Math.max(0, Math.min(1, tension))) : 0;
  useEffect(() => {
    onLiveTension?.(liveProgress);
  }, [liveProgress, onLiveTension]);

  const progressRatio = Math.min(1, (pullCount + liveProgress * 0.85) / pullsNeeded);
  const remainingPulls = Math.max(0, pullsNeeded - pullCount);

  // 仲間が増えるごとに少しずつ地面からせり上がり、最後の2回でさらにぐぐっと浮き上がる
  const teamBaseLift = Math.round((helpersCount - 1) * 3.5);
  const liftPx = isPopped
    ? 145
    : isFinalStep
      ? teamBaseLift + Math.round(progressRatio * 18)
      : teamBaseLift + Math.round(progressRatio * 7);

  const cropBaseY = GROUND_Y - 14 - liftPx;

  // 選んだ順番そのままに連結座標を計算したオリジナル隊列
  const activeHelpers = useMemo(() => computeLineupLayout(lineup), [lineup]);

  // ── ドラッグにつられる動き（SVG 座標系の単位） ──
  const upward = Math.max(0, -vy);
  const cropStyle = {
    transformOrigin: '0 0',
    transition: followTransition(active, 0),
    transform: `translate(${vx * 6}px, ${-(tension * (isFinalStep ? 24 : 10) + upward * 4)}px) rotate(${vx * 9}deg)`,
  };
  const helperStyle = (i) => {
    const follow = 1 - i * 0.07;
    return {
      transformOrigin: '0 0',
      transition: followTransition(active, i + 1),
      transform: `translate(${vx * 7 * follow}px, ${-upward * 8 * follow}px) rotate(${vx * 9 * follow}deg)`,
    };
  };

  const handlePointerDown = (e) => {
    if (isPopped) {
      onSkipPop();
      return;
    }
    handlers.onPointerDown(e);
  };

  const band = active && drag.from && drag.to ? drag : null;
  const bandColor = charged ? '#10b981' : isFinalStep ? '#ec4899' : '#f59e0b';

  return (
    <div
      ref={stageRef}
      data-pull-count={pullCount}
      data-helpers-count={helpersCount}
      className={`relative w-full h-full overflow-hidden select-none transition-colors duration-500 ${
        isFinalStep && !isPopped
          ? 'bg-gradient-to-b from-amber-100 via-sky-100 to-emerald-50'
          : 'bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-50'
      } ${isPullingPhase ? (active ? 'cursor-grabbing' : 'cursor-grab') : ''}`}
      role={isPullingPhase ? 'button' : undefined}
      aria-label={isPullingPhase ? 'かぶを ひっぱる（ゆびで みぎへ ひっぱる）' : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlers.onPointerMove}
      onPointerUp={handlers.onPointerUp}
      onPointerCancel={handlers.onPointerCancel}
      onLostPointerCapture={handlers.onLostPointerCapture}
    >
      {/* メインイラスト */}
      <svg
        viewBox="0 0 600 440"
        preserveAspectRatio="xMidYMax meet"
        className="w-full h-full overflow-visible pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <clipPath id="above-ground-clip">
            <rect x="-1000" y="-600" width="2600" height={GROUND_Y + 602} />
          </clipPath>
        </defs>

        {/* おひさま */}
        <circle cx="72" cy="64" r="32" fill="#fde047" opacity="0.9" />
        <circle cx="72" cy="64" r="42" fill="#fef08a" opacity="0.35" />

        {/* ふわふわ雲 */}
        <g fill="#ffffff" opacity="0.9">
          <ellipse cx="230" cy="70" rx="44" ry="20" />
          <ellipse cx="255" cy="62" rx="28" ry="18" />
          <ellipse cx="470" cy="84" rx="50" ry="21" />
          <ellipse cx="496" cy="75" rx="30" ry="17" />
        </g>

        {/* 地面 */}
        <rect x="-1000" y={GROUND_Y} width="2600" height="800" fill="#8b5a2b" />
        <rect x="-1000" y={GROUND_Y - 12} width="2600" height="24" fill="#4ade80" />
        <rect x="-1000" y={GROUND_Y + 8} width="2600" height="8" fill="#6d4320" opacity="0.35" />

        {/* 土の中の小さな石ころ */}
        <g fill="#6d4320" opacity="0.45">
          <ellipse cx="180" cy="365" rx="14" ry="8" />
          <ellipse cx="320" cy="390" rx="18" ry="9" />
          <ellipse cx="460" cy="355" rx="12" ry="7" />
          <ellipse cx="550" cy="400" rx="16" ry="8" />
        </g>

        {/* 仲間が増えるごとに広がる地面のひび割れ */}
        {!isPopped && (
          <GroundCracks
            helpersCount={helpersCount}
            isFinalStep={isFinalStep}
            pullCount={pullCount}
          />
        )}

        {/* 地面の土の盛り上がり */}
        <ellipse cx={CROP_X} cy={GROUND_Y + 4} rx="52" ry="10" fill="#5c3818" opacity="0.65" />

        {/* かぶ（＋レア野菜）：抜けるまでは地面ラインでクリップ */}
        <g clipPath={isPopped ? undefined : 'url(#above-ground-clip)'}>
          <g transform={`translate(${CROP_X}, ${cropBaseY})`}>
            <g style={cropStyle}>
              <g
                key={isPopped ? 'popped' : `shake-${pullTick}`}
                className={
                  isPopped ? 'animate-crop-pop' : pullTick > 0 && isPullingPhase ? 'animate-crop-shake' : ''
                }
              >
                <CropArtwork cropId={crop.id} showSparkles={(isPopped && crop.rare) || (isFinalStep && !isPopped)} />
              </g>
            </g>
          </g>
        </g>

        {/* ひっぱりごとの土しぶき */}
        {pullTick > 0 && !isPopped && (
          <g key={`dirt-${pullTick}`} transform={`translate(${CROP_X}, ${GROUND_Y})`}>
            <circle cx="-36" cy="-4" r="6" fill="#7c4a1d" className="animate-dirt-left" />
            <circle cx="36" cy="-4" r="6" fill="#7c4a1d" className="animate-dirt-right" />
            <circle cx="-16" cy="-8" r="4.5" fill="#9a5b25" className="animate-dirt-up" />
          </g>
        )}

        {/* 全員そろった「さいごの2かい」キラキラ星オーラ */}
        {isFinalStep && !isPopped && (
          <g>
            {CLIMAX_STARS.map((st, idx) => (
              <g
                key={idx}
                transform={`translate(${st.cx}, ${st.cy}) scale(${st.scale})`}
                className="animate-pulse"
                style={{ animationDelay: st.delay }}
              >
                <path
                  d="M0,-12 L3.5,-3.5 L12,0 L3.5,3.5 L0,12 L-3.5,3.5 L-12,0 L-3.5,-3.5 Z"
                  fill="#fde047"
                  stroke="#f59e0b"
                  strokeWidth="1.5"
                />
              </g>
            ))}
          </g>
        )}

        {/* 選んだ順番そのままに並ぶオリジナル隊列 */}
        {activeHelpers.map((h, idx) => {
          const isNew = isJoining && idx === activeHelpers.length - 1;
          return (
            <StageCharacter
              key={h.id}
              id={h.id}
              x={h.x}
              groundY={GROUND_Y}
              followStyle={helperStyle(idx)}
              isJoining={isNew}
              isCheering={isPopped}
            />
          );
        })}
      </svg>

      {/* ひっぱっている間の「ゴムひも」（1回分の強さまで引くと緑色の二重リングに変化） */}
      {band && (
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" aria-hidden="true">
          <line
            x1={band.from.x}
            y1={band.from.y}
            x2={band.to.x}
            y2={band.to.y}
            stroke={bandColor}
            strokeOpacity="0.8"
            strokeWidth={Math.max(4, 12 - tension * 5)}
            strokeLinecap="round"
          />
          <circle cx={band.from.x} cy={band.from.y} r="7" fill={bandColor} opacity="0.65" />
          {charged && (
            <circle
              cx={band.to.x}
              cy={band.to.y}
              r={27}
              fill="none"
              stroke="#34d399"
              strokeWidth="3"
              opacity="0.75"
            />
          )}
          <circle
            cx={band.to.x}
            cy={band.to.y}
            r={16 + Math.min(1, tension) * 6}
            fill={charged ? '#d1fae5' : 'white'}
            fillOpacity="0.65"
            stroke={bandColor}
            strokeWidth="5"
          />
        </svg>
      )}

      {/* 最後のひっぱりを離した直後の「ぬけないなぁ…」戻り演出 */}
      {isSlipping && (
        <div className="absolute top-3 sm:top-6 short:top-2 inset-x-0 flex justify-center z-20 pointer-events-none px-3">
          <div className="animate-pop-in bg-white/95 border-4 border-amber-400 text-amber-700 font-black text-xl sm:text-3xl short:text-lg px-6 py-2 rounded-full shadow-lg whitespace-nowrap">
            ぬけないなぁ…
          </div>
        </div>
      )}

      {/* 全員（6人）そろった「さいごの2かい！」クライマックス盛り上がりバナー */}
      {isPullingPhase && isFinalStep && (
        <div
          key={`climax-${remainingPulls}`}
          className="absolute top-2.5 sm:top-5 short:top-2 inset-x-0 flex flex-col items-center gap-1.5 z-20 pointer-events-none px-3"
        >
          <div
            className={`animate-pop-in px-5 py-1.5 sm:px-8 sm:py-2.5 short:px-5 short:py-1.5 rounded-full shadow-xl border-4 text-center ${
              remainingPulls === 1
                ? 'bg-gradient-to-r from-pink-500 to-amber-500 border-white text-white'
                : 'bg-white/95 border-pink-400 text-pink-600'
            }`}
          >
            <span className="text-lg sm:text-3xl short:text-lg font-black whitespace-nowrap">
              {remainingPulls === 1 ? '🔥 もうすこし！ あと 1かい！！' : '✨ ぜんいん そろった！ あと 2かい！'}
            </span>
          </div>
          {pullCount > 0 && lastChant && (
            <span className="bg-white/90 border-2 border-emerald-400 text-emerald-600 font-black text-sm sm:text-xl short:text-xs px-4 py-0.5 rounded-full shadow">
              {lastChant}
            </span>
          )}
        </div>
      )}

      {/* 通常（1〜5人目）のかけ声吹き出し（「うんとこしょ！」「どっこいしょ！」） */}
      {isPullingPhase && !isFinalStep && pullTick > 0 && lastChant && (
        <div
          key={`chant-${pullTick}`}
          className="absolute top-3 sm:top-6 short:top-2 left-1/2 -translate-x-1/2 z-20 pointer-events-none"
        >
          <div className="animate-pop-in bg-white/95 border-4 border-emerald-400 text-emerald-600 font-black text-xl sm:text-3xl short:text-lg px-5 py-1.5 sm:px-7 sm:py-2.5 rounded-full shadow-lg whitespace-nowrap">
            {lastChant}
          </div>
        </div>
      )}

      {/* 初回だけの操作ガイド（指が右へすべるお手本） */}
      {isPullingPhase && helpersCount === 1 && pullCount === 0 && !active && (
        <>
          <div className="absolute top-3 sm:top-6 short:top-2 inset-x-0 flex justify-center z-20 pointer-events-none px-3">
            <div className="bg-white/90 border-2 border-amber-300 text-amber-700 font-bold text-sm sm:text-lg short:text-sm px-4 py-1.5 rounded-full shadow whitespace-nowrap">
              ゆびで ぐーっと みぎへ ひっぱってね！
            </div>
          </div>
          <div className="absolute left-1/2 top-[42%] -translate-x-1/2 z-20 pointer-events-none">
            <div className="guide-hand text-5xl sm:text-6xl short:text-4xl drop-shadow" aria-hidden="true">
              👆
            </div>
          </div>
        </>
      )}

      {/* 仲間合流時の吹き出し */}
      {isJoining && lastChant && (
        <div className="absolute top-4 sm:top-8 short:top-2 inset-x-0 flex justify-center z-20 pointer-events-none">
          <div className="animate-pop-in bg-amber-400 text-white font-black text-2xl sm:text-4xl short:text-xl px-7 py-2.5 rounded-full shadow-xl border-4 border-white whitespace-nowrap">
            {lastChant}
          </div>
        </div>
      )}

      {/* 1〜5人目の「次の仲間を3択から選ぶ」カードパネル */}
      {phase === PHASE.CALLING && <CallHelperCard choices={choices} onCall={onCallHelper} />}

      {/* 6人目で「すぽーん！」と抜けた演出 ＋ 紙吹雪 */}
      {isPopped && (
        <>
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-30">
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
          <div className="absolute top-3 sm:top-7 short:top-2 inset-x-0 flex justify-center z-40 pointer-events-none px-3">
            <div className="animate-pop-in bg-white/95 border-4 sm:border-[6px] border-pink-400 px-7 sm:px-10 py-2.5 sm:py-4 rounded-full shadow-2xl text-center">
              <span className="text-2xl sm:text-4xl short:text-2xl font-black text-pink-500 whitespace-nowrap">
                すぽーん！ ぬけたー！
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
