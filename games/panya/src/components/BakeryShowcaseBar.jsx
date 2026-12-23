import React from 'react';
import { PHASE } from '../constants.js';
import { PROP_IMAGES } from '../panyaAssets.js';
import { BreadGraphic } from './BakeryArt.jsx';

const COOK_STEPS = [
  { id: PHASE.KNEAD, label: 'こねる' },
  { id: PHASE.SHAPE, label: 'かたち' },
  { id: PHASE.BAKE, label: 'やく' },
  { id: PHASE.DECORATE, label: 'デコる' },
];

/**
 * 下部バー（スマホ縦持ち・タブレット表示用）：
 * - 調理中は 4ステップ進捗バッジ
 * - それ以外＆調理中右側に「きょう つくった パン」ミニショーケースを並べる
 */
export function BakeryShowcaseBar({ phase, bakedHistory }) {
  const stepIdx = COOK_STEPS.findIndex((s) => s.id === phase);
  const inCooking = stepIdx >= 0;

  if (!inCooking && bakedHistory.length === 0) return null;

  return (
    <footer className="short:hidden shrink-0 flex items-center justify-center gap-3 pb-0.5 flex-wrap">
      {inCooking && (
        <div className="flex items-center gap-1 sm:gap-1.5 bg-[#fff9ec]/95 border-2 border-[#4a2d1b] rounded-full px-2.5 py-1 shadow-sm">
          {COOK_STEPS.map((step, idx) => {
            const isDone = idx < stepIdx;
            const isCurrent = idx === stepIdx;
            return (
              <React.Fragment key={step.id}>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] sm:text-xs font-black whitespace-nowrap transition-colors ${
                    isCurrent
                      ? 'bg-[#d96441] text-[#fffaf0]'
                      : isDone
                        ? 'bg-[#7fa36b]/30 text-[#3c5a2c]'
                        : 'text-[#8c6850]'
                  }`}
                >
                  {isDone ? '✓' : ''}
                  {step.label}
                </span>
                {idx < COOK_STEPS.length - 1 && (
                  <span className="text-[#b89578] text-xs font-bold" aria-hidden="true">
                    ›
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}

      {bakedHistory.length > 0 && phase !== PHASE.SERVE && (
        <div
          className="flex items-center gap-1 bg-[#fff9ec]/90 border-2 border-[#b89872] rounded-full px-2.5 py-0.5 shadow-sm"
          aria-label={`きょう つくった パン ${bakedHistory.length}こ`}
        >
          <img src={PROP_IMAGES.basket} alt="" aria-hidden="true" className="w-6 h-5 object-contain" />
          {bakedHistory.slice(-5).map((b) => (
            <div key={b.id} className="w-6 h-5">
              <BreadGraphic
                shape={b.shapeId}
                bakeState={b.bakeResult}
                toppings={b.toppings}
                toppingSizeClass="w-[28%] h-[28%]"
              />
            </div>
          ))}
          <span className="text-[11px] font-black text-[#6e472f] ml-0.5">
            {bakedHistory.length}
          </span>
        </div>
      )}
    </footer>
  );
}
