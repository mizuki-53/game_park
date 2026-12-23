import React from 'react';
import {
  BAKE_RESULT,
  BREAD_SHAPES,
  MAX_BITES,
  PHASE,
  getHeaderPrompt,
} from './constants.js';
import { usePanyaGame } from './hooks/usePanyaGame.js';
import { PROP_IMAGES } from './panyaAssets.js';
import { HomeButton } from './components/HomeButton.jsx';
import { SoundButton } from './components/SoundButton.jsx';
import { FullscreenButton } from './components/FullscreenButton.jsx';
import {
  BakeryBackdrop,
  BreadGraphic,
  CustomerGraphic,
  ToppingGraphic,
} from './components/BakeryArt.jsx';
import KneadStage from './components/KneadStage.jsx';
import OvenStage from './components/OvenStage.jsx';
import DecorateStage from './components/DecorateStage.jsx';
import ServeStage from './components/ServeStage.jsx';
import { BakeryShowcaseBar } from './components/BakeryShowcaseBar.jsx';

export default function App() {
  const {
    state,
    muted,
    toggleMute,
    startRound,
    beginKnead,
    kneadStep,
    chooseShape,
    finishBake,
    addTopping,
    moveTopping,
    undoTopping,
    clearToppings,
    finishDecorate,
    biteBread,
  } = usePanyaGame();

  const {
    phase,
    round,
    order,
    kneadCount,
    kneadTick,
    kneadWord,
    selectedShape,
    shapeCommitted,
    bakeResult,
    bakeOpened,
    placedToppings,
    bites,
    biteTick,
    biteWord,
    bakedHistory,
  } = state;

  const prompt = getHeaderPrompt(phase, state);
  const showFirstRoundGuide = round <= 1;
  const highlightGlow =
    (phase === PHASE.BAKE && bakeOpened && bakeResult === BAKE_RESULT.GOLDEN) ||
    (phase === PHASE.SERVE && bites >= MAX_BITES);

  return (
    <div className="app-shell flex flex-col short:flex-row gap-2 sm:gap-3 short:gap-2.5">
      {/* ヘッダー（スマホ横持ちでは左端のスリムな縦操作カラムになり、縦幅を100%ステージに使う） */}
      <header className="h-12 sm:h-14 short:h-auto short:w-16 shrink-0 flex short:flex-col items-center justify-between gap-2 z-30">
        <HomeButton />

        <p
          className={`flex-1 short:hidden text-center text-base sm:text-2xl font-black tracking-wide text-[#5e3822] transition-opacity duration-200 whitespace-nowrap overflow-hidden text-ellipsis ${
            prompt ? 'opacity-100' : 'opacity-0'
          }`}
          aria-live="polite"
        >
          {prompt}
        </p>

        <div className="flex short:flex-col items-center gap-2">
          <SoundButton muted={muted} onToggle={toggleMute} />
          <FullscreenButton />
        </div>
      </header>

      {/* 中央メインステージ（1枚の絵本ページ枠＋パン屋さん店内風景） */}
      <main className="flex-1 min-h-0 min-w-0 flex flex-col items-center justify-center">
        <div className="relative w-full h-full max-w-5xl bg-[#fdf6e7] border-[6px] sm:border-[10px] border-frame rounded-[28px] sm:rounded-[44px] shadow-2xl overflow-hidden flex items-center justify-center">
          <BakeryBackdrop highlightGlow={highlightGlow} />

          {/* === 1. タイトル画面（みせさき） === */}
          {phase === PHASE.START && (
            <div className="relative z-10 w-full h-full flex flex-col short:flex-row items-center justify-center gap-3 sm:gap-6 short:gap-8 p-4 text-center">
              {/* 焼きたてパンの盛り合わせ */}
              <div className="flex items-end justify-center gap-1 sm:gap-2 shrink-0 animate-pb-bounce">
                <BreadGraphic shape="croissant" className="w-20 h-16 sm:w-28 sm:h-24 short:w-20 short:h-16 -rotate-6" />
                <BreadGraphic shape="kuma" className="w-28 h-24 sm:w-38 sm:h-32 short:w-26 short:h-22 -mt-3" />
                <BreadGraphic shape="melon" className="w-20 h-16 sm:w-28 sm:h-24 short:w-20 short:h-16 rotate-6" />
              </div>

              {/* 木製看板＆スタートボタン */}
              <div className="flex flex-col items-center gap-3 sm:gap-4">
                <div className="relative px-8 py-5 sm:px-12 sm:py-7 short:px-8 short:py-4 flex flex-col items-center justify-center">
                  <img
                    src={PROP_IMAGES.sign}
                    alt=""
                    aria-hidden="true"
                    draggable="false"
                    className="absolute inset-0 w-full h-full object-fill drop-shadow-lg pointer-events-none"
                  />
                  <p className="relative z-10 text-[11px] sm:text-sm font-black text-[#b85335] tracking-wider">
                    こねて・やいて・デコっちゃおう
                  </p>
                  <h1 className="relative z-10 text-2xl sm:text-4xl short:text-2xl font-black text-[#4a2d1b] whitespace-nowrap mt-0.5">
                    ぽんぽん パンやさん
                  </h1>
                </div>

                <button
                  type="button"
                  onClick={() => startRound(null)}
                  className="pb-btn pb-btn-primary px-11 py-3.5 sm:px-14 sm:py-4 short:px-9 short:py-2.5 text-xl sm:text-3xl short:text-xl whitespace-nowrap"
                >
                  あそぶ！
                </button>
              </div>
            </div>
          )}

          {/* === 2. おきゃくさん来店＆ゆるいリクエスト === */}
          {phase === PHASE.ORDER && (
            <div className="relative z-10 w-full h-full flex flex-col short:flex-row items-center justify-center gap-3 sm:gap-7 short:gap-6 px-3 py-2">
              <div className="w-36 h-36 sm:w-52 sm:h-52 short:w-40 short:h-40 shrink-0 animate-pb-pop-in">
                <CustomerGraphic customerId={order.customer.id} mood="idle" />
              </div>

              <div className="flex flex-col items-center gap-3 max-w-sm short:max-w-xs">
                <div className="pb-card p-4 sm:p-5 short:p-3.5 text-center animate-pb-pop-in w-full">
                  <p className="text-xs sm:text-sm font-black text-[#c95d3d] mb-0.5">
                    カランコロン♪ {order.customer.name}
                  </p>
                  <p className="text-base sm:text-xl short:text-base font-black text-[#4a2d1b] mb-2.5">
                    「こんな パンが いいな〜♪」
                  </p>

                  {/* 文字を読まなくても分かる大きなイラスト注文票 */}
                  <div className="flex items-center justify-center gap-3 bg-[#fdf3d8] rounded-2xl p-2.5 short:p-2 border-2 border-dashed border-[#b88a5d]">
                    <div className="flex flex-col items-center">
                      <BreadGraphic shape={order.shape.id} className="w-16 h-14 sm:w-20 sm:h-16 short:w-14 short:h-12" />
                      <span className="text-xs font-black text-[#4a2d1b] mt-0.5">{order.shape.name}</span>
                    </div>
                    <span className="text-2xl font-black text-[#c95d3d]">＋</span>
                    <div className="flex flex-col items-center">
                      <ToppingGraphic type={order.topping.id} className="w-12 h-12 sm:w-14 sm:h-14 short:w-11 short:h-11" />
                      <span className="text-xs font-black text-[#4a2d1b] mt-0.5">{order.topping.name}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={beginKnead}
                  className="pb-btn pb-btn-primary px-10 py-3 short:py-2.5 text-lg sm:text-2xl short:text-lg whitespace-nowrap"
                >
                  つくる！ →
                </button>
              </div>
            </div>
          )}

          {/* === 3. きじを こねる（なでる／タップ完了で自動遷移） === */}
          {phase === PHASE.KNEAD && (
            <KneadStage
              kneadCount={kneadCount}
              kneadTick={kneadTick}
              kneadWord={kneadWord}
              showGuide={showFirstRoundGuide}
              onKneadStep={kneadStep}
            />
          )}

          {/* === 4. かたちを えらぶ（カードタップで自動遷移） === */}
          {phase === PHASE.SHAPE && (
            <div className="relative z-10 w-full h-full flex flex-col items-center justify-center gap-3 sm:gap-5 short:gap-2.5 px-3 py-2">
              <div className="pb-card px-5 py-2 short:py-1.5 text-center">
                <p className="text-base sm:text-xl short:text-base font-black text-[#4a2d1b]">
                  すきな かたちを タップしてね！
                </p>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-5 short:grid-cols-5 gap-2 sm:gap-3 w-full max-w-3xl">
                {BREAD_SHAPES.map((s) => {
                  const isChosen = shapeCommitted && selectedShape === s.id;
                  const isRequested = order.shape.id === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      disabled={shapeCommitted}
                      onClick={() => chooseShape(s.id)}
                      className={`relative flex flex-col items-center justify-center rounded-3xl p-2 sm:p-3 short:p-2 border-[3.5px] transition-all ${
                        isChosen
                          ? 'bg-[#fde68a] border-[#4a2d1b] scale-108 shadow-[0_6px_0_#4a2d1b]'
                          : 'bg-[#fff9ec]/95 border-[#4a2d1b]/65 hover:bg-[#fef3c7] active:scale-95 shadow-[0_4px_0_rgba(74,45,27,0.2)]'
                      }`}
                    >
                      {isRequested && (
                        <span className="absolute -top-2.5 right-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-[#e65353] text-white border-2 border-[#4a2d1b]">
                          きぼう♥
                        </span>
                      )}
                      <BreadGraphic
                        shape={s.id}
                        bakeState={isChosen ? 'golden' : 'raw'}
                        className="w-18 h-14 sm:w-24 sm:h-20 short:w-18 short:h-14"
                      />
                      <span className="text-xs sm:text-sm short:text-xs font-black text-[#4a2d1b] mt-1 whitespace-nowrap">
                        {s.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* === 5. オーブンで やく（取り出し演出後に自動遷移） === */}
          {phase === PHASE.BAKE && (
            <OvenStage
              shapeId={selectedShape}
              bakeOpened={bakeOpened}
              bakeResult={bakeResult}
              muted={muted}
              showGuide={showFirstRoundGuide}
              onFinishBake={finishBake}
            />
          )}

          {/* === 6. デコる === */}
          {phase === PHASE.DECORATE && (
            <DecorateStage
              order={order}
              shapeId={selectedShape}
              bakeResult={bakeResult}
              placedToppings={placedToppings}
              muted={muted}
              showGuide={showFirstRoundGuide}
              onAddTopping={addTopping}
              onMoveTopping={moveTopping}
              onUndo={undoTopping}
              onClear={clearToppings}
              onComplete={finishDecorate}
            />
          )}

          {/* === 7. おきゃくさんに わたす＆ぱくぱく完食 === */}
          {phase === PHASE.SERVE && (
            <ServeStage
              order={order}
              shapeId={selectedShape}
              bakeResult={bakeResult}
              placedToppings={placedToppings}
              bites={bites}
              biteTick={biteTick}
              biteWord={biteWord}
              bakedHistory={bakedHistory}
              showGuide={showFirstRoundGuide}
              onBite={biteBread}
              onNextCustomer={() => startRound(order.customer.id)}
            />
          )}
        </div>
      </main>

      {/* 下部進捗＆作ったパンミニショーケース（横向きスマホ時は非表示にしてステージ最大化） */}
      {phase !== PHASE.START && (
        <BakeryShowcaseBar phase={phase} bakedHistory={bakedHistory} />
      )}
    </div>
  );
}
