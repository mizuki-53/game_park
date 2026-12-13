import { HELPERS, PHASE } from '../constants.js';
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

/** 指を離したときはばねのように戻り、引っぱっている間は前の人ほど少し遅れてつられる */
function followTransition(active, index) {
  return active
    ? `transform ${70 + index * 40}ms ease-out`
    : `transform 560ms cubic-bezier(0.34, 1.8, 0.64, 1) ${index * 25}ms`;
}

/**
 * 絵本のようなメインステージ（空・土・かぶ・仲間一列・吹き出し・操作エリア）。
 * 操作は「タッチして引っぱる（ドラッグ）」のみ。指の向きと大きさに合わせて、
 * かぶと仲間たちがつられて傾き・動く。
 */
export function StageScene({ state, onPull, onCallHelper, onSkipPop }) {
  const { phase, helpersCount, pullCount, pullTick, crop, lastChant } = state;
  const isPullingPhase = phase === PHASE.PULLING;
  const isPopped = phase === PHASE.POPPED;
  const isJoining = phase === PHASE.JOINING;
  const isFinalStep = helpersCount === HELPERS.length;

  const { stageRef, drag, handlers } = useDragPull({ enabled: isPullingPhase, onPull });
  const { active, vx, vy, tension } = drag;

  const currentHelper = HELPERS[helpersCount - 1];
  const progressRatio = Math.min(1, pullCount / currentHelper.pullsNeeded);
  // 6人目では引っ張るほど大きくせり上がり、抜けたときは地面から完全に宙へ飛び出す
  const liftPx = isPopped
    ? 145
    : isFinalStep
      ? Math.round(progressRatio * 24)
      : Math.round(progressRatio * 8);

  const cropBaseY = GROUND_Y - 14 - liftPx;
  const activeHelpers = HELPERS.slice(0, helpersCount);
  const nextHelper = phase === PHASE.CALLING ? HELPERS[helpersCount] : null;

  // ── ドラッグにつられる動き（SVG 座標系の単位） ──
  const upward = Math.max(0, -vy);
  const cropStyle = {
    transformOrigin: '0 0',
    transition: followTransition(active, 0),
    transform: `translate(${vx * 6}px, ${-(tension * (isFinalStep ? 22 : 9) + upward * 4)}px) rotate(${vx * 9}deg)`,
  };
  const helperStyle = (i) => {
    const follow = 1 - i * 0.07; // 後ろの小さい仲間ほど動きは控えめ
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
  const bandColor = tension >= 1 ? '#10b981' : '#f59e0b';

  return (
    <div
      ref={stageRef}
      data-pull-count={pullCount}
      className={`relative w-full h-full overflow-hidden bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-50 select-none ${
        isPullingPhase ? (active ? 'cursor-grabbing' : 'cursor-grab') : ''
      }`}
      role={isPullingPhase ? 'button' : undefined}
      aria-label={isPullingPhase ? 'かぶを ひっぱる（ゆびで みぎへ ひっぱる）' : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlers.onPointerMove}
      onPointerUp={handlers.onPointerUp}
      onPointerCancel={handlers.onPointerCancel}
      onLostPointerCapture={handlers.onLostPointerCapture}
    >
      {/* メインイラスト（横長・縦長どちらでも下に接地して全体を収める） */}
      <svg
        viewBox="0 0 600 440"
        preserveAspectRatio="xMidYMax meet"
        className="w-full h-full overflow-visible pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          {/* 地面より上だけ表示するクリップ（埋まっている野菜の正体を隠す） */}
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

        {/* 地面（横長画面でも端までシームレスに伸びるよう幅を広くとる） */}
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

        {/* 地面の土の盛り上がり（抜けたときはかぶより後ろに描く） */}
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
                <CropArtwork cropId={crop.id} showSparkles={isPopped && crop.rare} />
              </g>
            </g>
          </g>
        </g>

        {/* タップごとの土しぶき */}
        {pullTick > 0 && !isPopped && (
          <g key={`dirt-${pullTick}`} transform={`translate(${CROP_X}, ${GROUND_Y})`}>
            <circle cx="-36" cy="-4" r="6" fill="#7c4a1d" className="animate-dirt-left" />
            <circle cx="36" cy="-4" r="6" fill="#7c4a1d" className="animate-dirt-right" />
            <circle cx="-16" cy="-8" r="4.5" fill="#9a5b25" className="animate-dirt-up" />
          </g>
        )}

        {/* 仲間一列（おじいさん〜ねずみ） */}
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

      {/* ひっぱっている間の「ゴムひも」（張るほど細く、一回分に達すると緑に） */}
      {band && (
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" aria-hidden="true">
          <line
            x1={band.from.x}
            y1={band.from.y}
            x2={band.to.x}
            y2={band.to.y}
            stroke={bandColor}
            strokeOpacity="0.75"
            strokeWidth={Math.max(4, 12 - tension * 6)}
            strokeLinecap="round"
          />
          <circle cx={band.from.x} cy={band.from.y} r="7" fill={bandColor} opacity="0.6" />
          <circle cx={band.to.x} cy={band.to.y} r={16 + tension * 6} fill="white" fillOpacity="0.55" stroke={bandColor} strokeWidth="5" />
        </svg>
      )}

      {/* かけ声吹き出し（「うんとこしょ！」「どっこいしょ！」） */}
      {isPullingPhase && pullTick > 0 && lastChant && (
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

      {/* 1〜5人目の「次の仲間を呼ぶ」カード */}
      {phase === PHASE.CALLING && <CallHelperCard nextHelper={nextHelper} onCall={onCallHelper} />}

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
