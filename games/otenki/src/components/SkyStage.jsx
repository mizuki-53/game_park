import { PHASE, WEATHERS } from '../constants.js';
import { AnimalArt } from './AnimalArt.jsx';
import { WeatherEmblem } from './JuiceCanArt.jsx';
import { WeatherEffects } from './WeatherEffects.jsx';

/**
 * お空とお客さんのディスプレイステージ。
 * 縦向きでは上半分、横向きでは左半分に大きく表示される。
 */
export function SkyStage({ state, customer, onSkipCelebrate, onRestart }) {
  const { phase, customers, customerIndex, activeSkyWeather, wrongWeatherId } = state;

  const isCelebrating = phase === PHASE.CELEBRATING;
  const isWrong = phase === PHASE.WRONG_REACTION;
  const isRainbowWait = phase === PHASE.RAINBOW_READY || phase === PHASE.RAINBOW_DROPPED;
  const isFinished = phase === PHASE.FINISHED;

  // 背景グラデーションの決定
  const skyBg = activeSkyWeather
    ? WEATHERS[activeSkyWeather]?.skyBg
    : isRainbowWait || isFinished
      ? WEATHERS.rainbow.skyBg
      : customer?.waitBg ?? 'from-sky-100 to-amber-50';

  // 動物の表情とアニメーション
  const wrongType = wrongWeatherId ? WEATHERS[wrongWeatherId]?.wrongType : null;
  const animalMood = isCelebrating ? 'happy' : isWrong ? wrongType : 'normal';
  const animalAnim = isCelebrating
    ? 'animate-happy-jump'
    : isWrong
      ? wrongType === 'cold'
        ? 'animate-shiver'
        : 'animate-wobble'
      : 'animate-gentle-bob';

  return (
    <div
      onClick={isCelebrating ? onSkipCelebrate : undefined}
      className={`relative w-full h-full rounded-[26px] sm:rounded-[34px] border-[6px] sm:border-[8px] border-[#d6b899] shadow-xl overflow-hidden bg-gradient-to-b ${skyBg} transition-colors duration-500 flex flex-col justify-between p-2.5 sm:p-4`}
    >
      {/* お天気ライブエフェクト（太陽・雲・雨・雪・虹） */}
      <WeatherEffects weatherId={activeSkyWeather} />

      {/* 地面のパステル草原ヒル */}
      <div className="absolute inset-x-0 bottom-0 h-8 sm:h-11 bg-gradient-to-t from-emerald-300/75 to-lime-200/65 rounded-t-[45%] pointer-events-none" />

      {/* 上部：進捗ドット（4人のお客さん ＋ 最後の🌈） */}
      <div className="relative z-10 flex items-center justify-center gap-1.5 sm:gap-2 shrink-0">
        {customers.map((c, idx) => {
          const done = isRainbowWait || isFinished || idx < customerIndex || (idx === customerIndex && isCelebrating);
          const current = !isRainbowWait && !isFinished && idx === customerIndex;
          return (
            <span
              key={`${c.id}-${idx}`}
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full border-2 border-white shadow-sm transition-all ${
                done ? 'bg-emerald-500 scale-110' : current ? 'bg-amber-400 scale-125' : 'bg-white/70'
              }`}
            />
          );
        })}
        <span
          className={`text-xs sm:text-sm leading-none transition-transform ${
            isRainbowWait || isFinished ? 'scale-125 opacity-100' : 'opacity-40 grayscale'
          }`}
          aria-hidden="true"
        >
          🌈
        </span>
      </div>

      {/* 通常プレイ中（1〜4人目）：お願い吹き出し ＋ 動物イラスト */}
      {!isRainbowWait && !isFinished && customer && (
        <>
          {/* 吹き出し（文字が読めない3歳児向けに、ほしいお天気の絵ヒントバッジ付き！） */}
          <div className="relative z-10 flex justify-center px-1 shrink-0">
            <div
              key={`${customer.id}-${phase}-${wrongWeatherId ?? ''}`}
              className={`animate-pop-in bg-white/95 rounded-2xl px-3 py-1.5 sm:px-4 sm:py-2.5 shadow-md border-3 flex items-center gap-2 max-w-[96%] ${
                isCelebrating
                  ? 'border-emerald-400'
                  : isWrong
                    ? 'border-amber-400'
                    : 'border-amber-200'
              }`}
            >
              {!isCelebrating && !isWrong && (
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
                  <WeatherEmblem weatherId={customer.answer} className="w-7 h-7 sm:w-8 sm:h-8" />
                </div>
              )}
              <p className="text-xs sm:text-lg font-black text-stone-700 leading-snug text-center">
                {isCelebrating
                  ? customer.successMsg
                  : isWrong
                    ? WEATHERS[wrongWeatherId]?.wrongMsg
                    : customer.request}
              </p>
            </div>
          </div>

          {/* お客さん動物 */}
          <div className="relative z-10 flex-1 min-h-0 flex items-center justify-center pb-2">
            <div key={`${customer.id}-${animalMood}`} className={animalAnim}>
              <AnimalArt
                animalId={customer.id}
                mood={animalMood}
                className="w-28 h-28 sm:w-44 sm:h-44 short:w-32 short:h-32 drop-shadow-md"
              />
            </div>
          </div>
        </>
      )}

      {/* 4人クリア後：スペシャル「にじ」ボタン待ち画面 */}
      {isRainbowWait && (
        <div className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-around py-1">
          <div className="animate-pop-in bg-white/95 border-3 border-pink-400 rounded-2xl px-4 py-1.5 sm:px-5 sm:py-2 shadow-md text-center">
            <p className="text-xs sm:text-lg font-black text-pink-600">
              {phase === PHASE.RAINBOW_READY
                ? '✨ スペシャル にじボタンを おそう！ ✨'
                : '✨ でてきた にじかんを タップ！ ✨'}
            </p>
          </div>
          <div className="flex items-end justify-center gap-1 sm:gap-3">
            {customers.map((c) => (
              <AnimalArt
                key={c.id}
                animalId={c.id}
                mood="normal"
                className="w-16 h-16 sm:w-24 sm:h-24 short:w-16 short:h-16 animate-gentle-bob"
              />
            ))}
          </div>
        </div>
      )}

      {/* フィナーレ：大きな虹の下で4匹全員がニコニコ大喜び！ */}
      {isFinished && (
        <div className="relative z-20 flex-1 min-h-0 flex flex-col items-center justify-between py-1">
          <div className="animate-pop-in bg-white/95 border-4 border-pink-400 rounded-3xl px-5 py-2.5 sm:px-7 sm:py-3.5 shadow-xl text-center flex flex-col items-center gap-2">
            <h2 className="text-xl sm:text-3xl short:text-xl font-black text-pink-600 whitespace-nowrap">
              🌈 ぜんいん ニコニコ！
            </h2>
            <button
              type="button"
              onClick={onRestart}
              className="bg-orange-500 text-white text-base sm:text-xl font-black px-8 py-2 sm:py-3 rounded-full shadow-md border-b-4 border-orange-700 active:scale-95 transition-transform whitespace-nowrap"
            >
              もういっかい
            </button>
          </div>

          <div className="flex items-end justify-center gap-1 sm:gap-3 pb-1">
            {customers.map((c, idx) => (
              <div key={c.id} className="animate-happy-jump" style={{ animationDelay: `${idx * 0.12}s` }}>
                <AnimalArt
                  animalId={c.id}
                  mood="happy"
                  className="w-16 h-16 sm:w-24 sm:h-24 short:w-16 short:h-16 drop-shadow"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
