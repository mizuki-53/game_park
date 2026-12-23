import React, { useRef, useState } from 'react';
import { MAX_TOPPINGS, TOPPINGS } from '../constants.js';
import { PROP_IMAGES } from '../panyaAssets.js';
import { playPop, unlockAudio } from '../sound.js';
import { BreadGraphic, ToppingGraphic } from './BakeryArt.jsx';

/**
 * デコるフェーズ
 * - 木製トレイの上のパンをタップすると選んだトッピングが「ぴょんっ」と乗る
 * - 乗せたトッピングは指でドラッグして好きな位置へ動かせる
 * - 文字が読めない幼児向けに、初回は動く指ガイドとイラストのみの希望メモを表示
 */
export default function DecorateStage({
  order,
  shapeId,
  bakeResult,
  placedToppings,
  muted,
  showGuide,
  onAddTopping,
  onMoveTopping,
  onUndo,
  onClear,
  onComplete,
}) {
  const [selectedType, setSelectedType] = useState(order?.topping?.id || 'strawberry');
  const [draggingId, setDraggingId] = useState(null);
  const breadAreaRef = useRef(null);
  const nextIdRef = useRef(1);

  const getRelativePos = (clientX, clientY) => {
    const rect = breadAreaRef.current?.getBoundingClientRect();
    if (!rect) return { x: 50, y: 50 };
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    return {
      x: Math.max(16, Math.min(84, x)),
      y: Math.max(18, Math.min(82, y)),
    };
  };

  const handleBreadPointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (draggingId !== null) return;
    if (placedToppings.length >= MAX_TOPPINGS) return;
    if (e.target.closest('.topping-placed')) return;

    const { x, y } = getRelativePos(e.clientX, e.clientY);
    const id = `top-${Date.now()}-${nextIdRef.current++}`;
    const rot = Math.round((Math.random() - 0.5) * 26);
    onAddTopping({ id, type: selectedType, x, y, rot });
  };

  const handleToppingPointerDown = (e, id) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setDraggingId(id);
  };

  const handleToppingPointerMove = (e, id) => {
    if (draggingId !== id) return;
    const { x, y } = getRelativePos(e.clientX, e.clientY);
    onMoveTopping(id, x, y);
  };

  const handleToppingPointerUp = () => {
    setDraggingId(null);
  };

  return (
    <div className="relative z-10 w-full h-full flex flex-col short:flex-row items-center justify-center gap-2 sm:gap-5 short:gap-4 px-2 py-1">
      {/* 左／上：木製トレイ＆焼きたてパン */}
      <div className="flex flex-col items-center gap-1 shrink-0">
        <div className="relative w-64 h-48 sm:w-84 sm:h-62 short:w-68 short:h-48 flex items-center justify-center">
          {/* 木製ベーカリートレイ */}
          <img
            src={PROP_IMAGES.tray}
            alt=""
            aria-hidden="true"
            draggable="false"
            className="absolute inset-0 w-full h-full object-contain drop-shadow-xl pointer-events-none select-none"
          />

          {/* パンとトッピングの当たり判定領域 */}
          <div
            ref={breadAreaRef}
            onPointerDown={handleBreadPointerDown}
            className="relative w-[68%] h-[76%] flex items-center justify-center cursor-pointer"
          >
            <BreadGraphic shape={shapeId} bakeState={bakeResult} className="w-full h-full pointer-events-none" />

            {/* 置いたトッピング */}
            {placedToppings.map((item) => (
              <div
                key={item.id}
                className="topping-placed w-10 h-10 sm:w-12 sm:h-12 select-none"
                style={{
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  transform: `translate(-50%, -50%) rotate(${item.rot}deg)`,
                }}
                onPointerDown={(e) => handleToppingPointerDown(e, item.id)}
                onPointerMove={(e) => handleToppingPointerMove(e, item.id)}
                onPointerUp={handleToppingPointerUp}
                onPointerCancel={handleToppingPointerUp}
              >
                <div className="animate-pb-pop-in w-full h-full">
                  <ToppingGraphic type={item.type} className="w-full h-full drop-shadow" />
                </div>
              </div>
            ))}

            {/* 初回でまだトッピングを置いていないときの動く指ガイド */}
            {showGuide && placedToppings.length === 0 && (
              <div className="absolute left-1/2 top-1/2 -translate-x-1/4 -translate-y-1/4 pointer-events-none z-20">
                <div className="guide-hand-tap text-5xl sm:text-6xl short:text-4xl drop-shadow-md" aria-hidden="true">
                  👆
                </div>
              </div>
            )}
          </div>
        </div>

        {/* イラストでひと目でわかる「おきゃくさんの きぼう」バッジ */}
        <div className="flex items-center gap-1.5 bg-[#fff9ec]/95 px-3 py-1 rounded-full border-2 border-[#4a2d1b]/70 shadow-sm">
          <span className="text-[11px] font-extrabold text-[#6e472f]">きぼう:</span>
          <BreadGraphic shape={order.shape.id} bakeState="golden" className="w-6 h-5" />
          <span className="text-xs font-black text-[#c95d3d]">＋</span>
          <ToppingGraphic type={order.topping.id} className="w-5 h-5" />
          <span className="text-xs font-black text-[#4a2d1b]">{order.topping.name}</span>
        </div>
      </div>

      {/* 右／下：トッピングパレット＆完成ボタン */}
      <div className="flex flex-col items-center gap-2 w-full max-w-sm short:max-w-[265px]">
        <div className="pb-card w-full p-2 sm:p-2.5">
          <div className="grid grid-cols-4 short:grid-cols-4 gap-1.5">
            {TOPPINGS.map((t) => {
              const isSelected = selectedType === t.id;
              const isRequested = order.topping.id === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    unlockAudio();
                    setSelectedType(t.id);
                    playPop(muted);
                  }}
                  className={`relative flex flex-col items-center justify-center rounded-2xl py-1 px-1 border-[2.5px] transition-transform ${
                    isSelected
                      ? 'bg-[#fde68a] border-[#4a2d1b] scale-105 shadow-[0_3px_0_#4a2d1b]'
                      : 'bg-[#fffcf5] border-[#4a2d1b]/30 hover:border-[#4a2d1b]/70'
                  }`}
                >
                  {isRequested && (
                    <span
                      className="absolute -top-2 -right-1 text-[10px] bg-[#e65353] text-white font-black px-1.5 rounded-full border border-[#4a2d1b]"
                      aria-label="おきゃくさんのきぼう"
                    >
                      ♥
                    </span>
                  )}
                  <ToppingGraphic type={t.id} className="w-8 h-8 sm:w-10 sm:h-10 short:w-8 short:h-8" />
                  <span className="text-[10px] sm:text-[11px] short:text-[10px] font-black text-[#4a2d1b] leading-tight mt-0.5">
                    {t.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 w-full justify-center">
          <button
            type="button"
            onClick={onUndo}
            disabled={placedToppings.length === 0}
            className="pb-btn pb-btn-cream px-3 py-1.5 text-xs sm:text-sm disabled:opacity-40"
          >
            ひとつ けす
          </button>
          <button
            type="button"
            onClick={onClear}
            disabled={placedToppings.length === 0}
            className="pb-btn pb-btn-cream px-3 py-1.5 text-xs sm:text-sm disabled:opacity-40"
          >
            ぜんぶ とる
          </button>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="pb-btn pb-btn-primary w-full py-2.5 sm:py-3 text-lg sm:text-xl short:text-base"
        >
          できた！ わたす →
        </button>
      </div>
    </div>
  );
}
