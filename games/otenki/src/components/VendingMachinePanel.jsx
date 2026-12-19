import { useRef } from 'react';
import { PHASE, WEATHERS, WEATHER_BUTTON_IDS } from '../constants.js';
import { CoinArt, JuiceCanArt } from './JuiceCanArt.jsx';

/**
 * 赤いポップな「おてんき自動販売機」操作パネル。
 * ① コインを入れる（タップ または スロットへスライド）
 * ② 光ったお天気ボタンを押す（または最後のスペシャルにじボタン！）
 * ③ 下の取り出し口に「ガコン！」と落ちてきたジュース缶をタップして開ける！
 */
export function VendingMachinePanel({
  state,
  onInsertCoin,
  onPressWeather,
  onPressRainbow,
  onOpenCan,
}) {
  const { phase, droppedWeatherId } = state;
  const dragStartRef = useRef(null);

  const needsCoin = phase === PHASE.INSERT_COIN;
  const canSelectWeather = phase === PHASE.SELECT_WEATHER;
  const hasCanInTray = phase === PHASE.CAN_DROPPED || phase === PHASE.RAINBOW_DROPPED;
  const showRainbowButton =
    phase === PHASE.RAINBOW_READY || phase === PHASE.RAINBOW_DROPPED || phase === PHASE.FINISHED;

  const statusText = needsCoin
    ? '① コインを いれてね！'
    : canSelectWeather
      ? '② ボタンを おしてね！'
      : phase === PHASE.RAINBOW_READY
        ? '🌈 にじボタンを おしてね！'
        : hasCanInTray
          ? '③ でてきた かんを タップ！'
          : phase === PHASE.FINISHED
            ? '🌈 きれいな にじだね！'
            : 'おてんき へんしんちゅう♪';

  return (
    <div className="vending-body w-full h-full rounded-[26px] sm:rounded-[34px] bg-gradient-to-b from-[#f87171] to-[#ef4444] border-[6px] sm:border-[8px] border-[#dc2626] shadow-xl p-2.5 sm:p-4 short:p-2.5 flex flex-col justify-between gap-2">
      {/* 上段：案内ディスプレイ ＋ コイン投入口 */}
      <div className="bg-[#fff8eb] rounded-2xl border-3 border-[#b45309]/35 px-3 py-1.5 sm:py-2 flex items-center justify-between gap-2 shrink-0 shadow-inner">
        {/* デジタル風案内表示 */}
        <div className="min-w-0 flex-1">
          <span className="block text-xs sm:text-base short:text-xs font-black text-orange-700 truncate">
            {statusText}
          </span>
        </div>

        {/* コイン投入口 ＆ きらきらコイン */}
        <div className="flex items-center gap-2 shrink-0">
          {needsCoin && (
            <button
              type="button"
              data-testid="coin-button"
              aria-label="コインを いれる"
              className="relative flex items-center gap-1 bg-amber-100 hover:bg-amber-200 border-2 border-amber-400 rounded-full pl-1 pr-2.5 py-0.5 shadow-md ring-2 ring-amber-300/70 active:scale-90 transition-transform"
              onPointerDown={(e) => {
                if (e.pointerType === 'mouse' && e.button !== 0) return;
                dragStartRef.current = { x: e.clientX, y: e.clientY };
              }}
              onPointerMove={(e) => {
                if (!dragStartRef.current) return;
                const dist = Math.hypot(e.clientX - dragStartRef.current.x, e.clientY - dragStartRef.current.y);
                if (dist > 18) {
                  dragStartRef.current = null;
                  onInsertCoin();
                }
              }}
              onPointerUp={() => {
                if (dragStartRef.current) {
                  dragStartRef.current = null;
                  onInsertCoin();
                }
              }}
              onClick={(e) => {
                if (e.detail === 0) onInsertCoin();
              }}
            >
              <CoinArt className="w-8 h-8 sm:w-10 sm:h-10 animate-gentle-bob" />
              <span className="text-xs sm:text-sm font-black text-amber-800 whitespace-nowrap">いれる</span>
            </button>
          )}

          {/* 硬貨スロットのスリット */}
          <div
            onClick={needsCoin ? onInsertCoin : undefined}
            className={`w-6 h-9 sm:w-7 sm:h-11 rounded-lg bg-stone-300 border-2 border-stone-500 flex items-center justify-center shadow-inner ${
              needsCoin ? 'cursor-pointer ring-2 ring-amber-400' : ''
            }`}
            aria-hidden="true"
          >
            <div className="w-1.5 h-5 sm:h-6 bg-stone-800 rounded-full" />
          </div>
        </div>
      </div>

      {/* 中段：お天気選択ボタン（2×2） または スペシャル「にじ」ボタン */}
      <div className="flex-1 min-h-0 bg-[#fef2f2]/95 rounded-2xl border-3 border-red-300 p-2 sm:p-3 short:p-2 flex items-center justify-center shadow-inner">
        {!showRainbowButton ? (
          <div className="w-full h-full grid grid-cols-2 grid-rows-2 gap-2 sm:gap-3">
            {WEATHER_BUTTON_IDS.map((id) => {
              const w = WEATHERS[id];
              return (
                <button
                  key={id}
                  type="button"
                  data-weather-btn={id}
                  disabled={!canSelectWeather}
                  onClick={() => onPressWeather(id)}
                  className={`relative rounded-2xl border-3 ${w.btnBorder} bg-gradient-to-b ${w.btnBg} shadow-[0_4px_0_0_rgba(0,0,0,0.2)] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-1.5 sm:gap-2.5 px-2 py-1 disabled:opacity-55 disabled:saturate-75`}
                >
                  {/* 自販機の丸い点灯ランプ */}
                  <span
                    className={`absolute top-1.5 right-2 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border border-white/80 transition-colors ${
                      canSelectWeather
                        ? 'bg-red-500 shadow-[0_0_8px_#ef4444] animate-pulse'
                        : 'bg-stone-400'
                    }`}
                  />

                  <JuiceCanArt weatherId={id} className="w-8 h-11 sm:w-11 sm:h-16 short:w-8 short:h-11 shrink-0 drop-shadow" />
                  <span className="text-white font-black text-base sm:text-2xl short:text-base drop-shadow-sm whitespace-nowrap">
                    {w.label}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <button
            type="button"
            data-testid="rainbow-button"
            disabled={phase !== PHASE.RAINBOW_READY}
            onClick={onPressRainbow}
            className="w-full h-full max-h-36 rounded-3xl border-4 border-pink-400 bg-gradient-to-r from-pink-400 via-amber-300 to-sky-400 shadow-[0_6px_0_0_rgba(219,39,119,0.35)] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-3 sm:gap-5 px-4 disabled:opacity-60"
          >
            <JuiceCanArt weatherId="rainbow" className="w-12 h-16 sm:w-16 sm:h-24 drop-shadow-md animate-gentle-bob" />
            <div className="text-left">
              <span className="block text-xs sm:text-sm font-black text-pink-900 bg-white/80 px-2.5 py-0.5 rounded-full w-fit mb-1">
                ★ スペシャル ★
              </span>
              <span className="block text-xl sm:text-3xl font-black text-white drop-shadow">
                にじ ジュース
              </span>
            </div>
          </button>
        )}
      </div>

      {/* 下段：取り出し口（缶が「ガコン！」と転がり落ちてくるポケット） */}
      <div className="relative h-16 sm:h-24 short:h-16 bg-stone-800 rounded-2xl border-4 border-stone-900 shadow-inner flex items-center justify-center overflow-visible shrink-0">
        {/* 取り出し口フラップの飾り線 */}
        <div className="absolute top-1.5 inset-x-4 h-1 bg-stone-600/50 rounded-full pointer-events-none" />

        {!hasCanInTray ? (
          <span className="text-xs sm:text-sm font-bold text-stone-500 tracking-widest select-none">
            とりだしぐち
          </span>
        ) : (
          <button
            type="button"
            data-testid="dropped-can"
            aria-label={`${WEATHERS[droppedWeatherId]?.label ?? ''}ジュースを あける`}
            onPointerDown={(e) => {
              if (e.pointerType === 'mouse' && e.button !== 0) return;
              onOpenCan();
            }}
            onClick={(e) => {
              if (e.detail === 0) onOpenCan();
            }}
            className="animate-can-drop relative z-20 flex items-center gap-2 bg-amber-50/95 border-3 border-amber-400 rounded-2xl px-3 py-1 sm:px-5 sm:py-1.5 shadow-xl active:scale-90 transition-transform"
          >
            <div className="-rotate-12">
              <JuiceCanArt weatherId={droppedWeatherId} className="w-9 h-12 sm:w-12 sm:h-16 short:w-9 short:h-12 drop-shadow-md" />
            </div>
            <span className="bg-orange-500 text-white font-black text-sm sm:text-lg px-3 py-1 rounded-full shadow animate-pulse whitespace-nowrap">
              あける！
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
