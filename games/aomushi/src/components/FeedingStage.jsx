import { useCallback, useRef, useState } from 'react';
import { FOODS, PHASE, STAGES } from '../constants.js';
import { CaterpillarArt } from './CollageCreatureArt.jsx';
import { CollageFoodArt } from './CollageFoodArt.jsx';

/** 口の中心からこの距離（px）以内で指を離すと「ぱくっ！」 */
const MOUTH_HIT_MIN_PX = 64;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * 月曜〜日曜の「ぱくぱくタイム」画面。
 * 食べ物を指でつまんで、あおむしのお口まで運んで（ドラッグ）離すと食べる。
 */
export function FeedingStage({ state, stage, onPickup, onEat, onSkipClear }) {
  const { phase, stageIndex, items, eatenInStage, isChewing, chewingTick } = state;
  const mouthRef = useRef(null);
  const [drag, setDrag] = useState(null); // { uid, foodId, x, y, near }
  const dragRef = useRef(null);

  const isClear = phase === PHASE.STAGE_CLEAR;
  const total = items.length;

  // 食べるほど体が伸びて太くなる（次の曜日の大きさへ向けて少しずつ成長）
  const nextStage = STAGES[stageIndex + 1];
  const nextSegments = nextStage ? nextStage.baseSegments : 8;
  const nextScale = nextStage ? nextStage.bodyScale : 1.26;
  const growth = total > 0 ? eatenInStage / total : 0;
  const segments = Math.round(lerp(stage.baseSegments, nextSegments, growth));
  const bodyScale = lerp(stage.bodyScale, nextScale, growth);

  const stomachache =
    (stage.startsWithStomachache && eatenInStage === 0) || (isClear && stage.afterStomachache);

  const isNearMouth = useCallback((clientX, clientY) => {
    const el = mouthRef.current;
    if (!el) return false;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const radius = Math.max(MOUTH_HIT_MIN_PX, r.width * 1.9);
    return Math.hypot(clientX - cx, clientY - cy) <= radius;
  }, []);

  const handlePointerDown = (e, item) => {
    if (phase !== PHASE.FEEDING || item.eaten || dragRef.current) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // 無視
    }
    const next = { uid: item.uid, foodId: item.foodId, pointerId: e.pointerId, x: e.clientX, y: e.clientY, near: false };
    dragRef.current = next;
    setDrag(next);
    onPickup();
  };

  const handlePointerMove = (e) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const next = { ...d, x: e.clientX, y: e.clientY, near: isNearMouth(e.clientX, e.clientY) };
    dragRef.current = next;
    setDrag(next);
  };

  const finishDrag = (e, cancelled = false) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setDrag(null);
    if (!cancelled && isNearMouth(e.clientX, e.clientY)) {
      onEat(d.uid);
    }
  };

  return (
    <div
      className="relative w-full h-full overflow-clip rounded-[22px] sm:rounded-[32px] bg-gradient-to-b from-sky-100 via-amber-50 to-lime-100"
      onClick={isClear ? onSkipClear : undefined}
    >
      {/* 貼り絵風の背景：おひさまと草はら */}
      <div className="absolute -top-8 -right-8 w-32 h-32 sm:w-44 sm:h-44 rounded-full bg-amber-300/70 pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-[38%] bg-lime-300/55 rounded-t-[50%] pointer-events-none" />

      <div className="relative z-10 w-full h-full flex flex-col short:flex-row items-stretch gap-1 sm:gap-2 p-2 sm:p-4 short:p-2">
        {/* 上段：曜日バッジ＋お題 / あおむし */}
        <div className="flex-1 min-h-0 min-w-0 flex flex-col items-center">
          <div className="flex items-center gap-2 shrink-0 max-w-full">
            <span className={`${stage.dayColor} text-white font-black text-sm sm:text-xl short:text-sm px-3 py-1 rounded-xl shadow-md whitespace-nowrap -rotate-2`}>
              {stage.day}
            </span>
            <p className="bg-white/90 border-2 border-lime-300 rounded-2xl px-3 py-1 text-xs sm:text-lg short:text-xs font-black text-lime-900 shadow-sm truncate">
              {stage.prompt}
            </p>
          </div>

          {/* かぞえた数のまるバッジ（1・2・3…） */}
          <div className="flex flex-wrap justify-center gap-1 sm:gap-1.5 mt-1.5 shrink-0" aria-label={`${eatenInStage} / ${total}`}>
            {items.map((it, idx) => (
              <span
                key={it.uid}
                className={`w-6 h-6 sm:w-8 sm:h-8 short:w-5 short:h-5 rounded-full text-[11px] sm:text-sm short:text-[10px] font-black flex items-center justify-center border-2 transition-all ${
                  idx < eatenInStage
                    ? 'bg-orange-400 border-white text-white scale-110 shadow'
                    : 'bg-white/80 border-dashed border-lime-400 text-lime-500'
                }`}
              >
                {idx + 1}
              </span>
            ))}
          </div>

          {/* あおむし */}
          <div className="relative flex-1 min-h-0 w-full flex items-center justify-center">
            <CaterpillarArt
              ref={mouthRef}
              segments={segments}
              bodyScale={bodyScale}
              mouthOpen={Boolean(drag)}
              mouthNear={Boolean(drag?.near)}
              isChewing={isChewing}
              stomachache={stomachache}
            />

            {/* 食べた瞬間の大きな数字 */}
            {eatenInStage > 0 && (isChewing || isClear) && (
              <div
                key={`count-${chewingTick}`}
                className="absolute left-1/2 top-[8%] -translate-x-1/2 pointer-events-none animate-count-pop"
              >
                <span className="block text-5xl sm:text-7xl short:text-4xl font-black text-orange-500 drop-shadow-[0_3px_0_#fff]">
                  {eatenInStage}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* 下段（横向きは右）：食べ物トレイ */}
        <div className="shrink-0 short:w-[46%] flex items-center justify-center">
          <div
            className={`${
              total <= 4 ? 'w-fit max-w-full px-5 sm:px-8 short:px-4' : 'w-full max-w-lg px-1.5 sm:px-3 short:px-2'
            } py-1.5 sm:py-3 short:py-2 bg-white/70 border-[3px] border-dashed border-lime-400 rounded-3xl grid gap-2 sm:gap-3 short:gap-1.5 place-items-center ${
              total === 1
                ? 'grid-cols-1'
                : total === 2
                  ? 'grid-cols-2'
                  : total === 3
                    ? 'grid-cols-3'
                    : total === 4
                      ? 'grid-cols-4'
                      : 'grid-cols-5'
            }`}
          >
            {items.map((it) => {
              const isDragging = drag?.uid === it.uid;
              const sizeClass =
                total <= 3
                  ? 'w-16 h-16 sm:w-20 sm:h-20 short:w-14 short:h-14'
                  : total === 4
                    ? 'w-14 h-14 sm:w-20 sm:h-20 short:w-12 short:h-12'
                    : 'w-12 h-12 sm:w-20 sm:h-20 short:w-12 short:h-12';
              return (
                <button
                  key={it.uid}
                  type="button"
                  data-food-item={it.uid}
                  data-eaten={it.eaten ? 'true' : 'false'}
                  disabled={it.eaten || phase !== PHASE.FEEDING}
                  aria-label={`${FOODS[it.foodId]?.name ?? ''}を はこぶ`}
                  onPointerDown={(e) => handlePointerDown(e, it)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={(e) => finishDrag(e)}
                  onPointerCancel={(e) => finishDrag(e, true)}
                  className={`${sizeClass} rounded-2xl flex items-center justify-center transition-all ${
                    it.eaten
                      ? 'opacity-0 scale-50 pointer-events-none'
                      : isDragging
                        ? 'opacity-25 scale-90'
                        : 'bg-amber-50/80 hover:bg-amber-100 cursor-grab'
                  }`}
                >
                  <span
                    className={`block w-full h-full ${!it.eaten && !isDragging ? 'animate-food-wiggle' : ''}`}
                    style={!it.eaten ? { animationDelay: `${(it.index % 5) * 0.12}s` } : undefined}
                  >
                    <CollageFoodArt foodId={it.foodId} className="w-full h-full" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 初回の操作ガイド */}
      {stageIndex === 0 && eatenInStage === 0 && !drag && phase === PHASE.FEEDING && (
        <div className="absolute inset-x-0 bottom-[30%] short:bottom-auto short:top-[55%] flex justify-center pointer-events-none z-20">
          <span className="bg-white/95 border-2 border-amber-300 text-amber-700 font-black text-xs sm:text-base px-3 py-1 rounded-full shadow animate-bounce whitespace-nowrap">
            👆 たべものを おくちまで はこんでね！
          </span>
        </div>
      )}

      {/* つまんでいる食べ物（指にくっついて動く） */}
      {drag && (
        <div
          className="fixed z-50 pointer-events-none"
          style={{ left: drag.x, top: drag.y, transform: 'translate(-50%, -60%)' }}
        >
          <CollageFoodArt
            foodId={drag.foodId}
            className={`w-20 h-20 sm:w-24 sm:h-24 transition-transform ${drag.near ? 'scale-110' : 'scale-100'}`}
          />
        </div>
      )}

      {/* 曜日クリアメッセージ */}
      {isClear && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-white/30">
          <div className="animate-pop-in bg-white/95 border-4 border-orange-300 rounded-[28px] shadow-2xl px-6 py-4 sm:px-9 sm:py-6 text-center max-w-full">
            <p className={`inline-block ${stage.dayColor} text-white text-sm sm:text-lg font-black px-3 py-0.5 rounded-lg mb-2`}>
              {stage.day}
            </p>
            <p className="text-lg sm:text-3xl short:text-lg font-black text-orange-600 leading-snug whitespace-pre-line">
              {stage.clearMsg}
            </p>
            <p className="mt-2 text-xs sm:text-sm font-bold text-stone-400">タップで つぎへ</p>
          </div>
        </div>
      )}
    </div>
  );
}
