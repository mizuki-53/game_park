import { PHASE } from './constants.js';
import { useOtenkiGame } from './hooks/useOtenkiGame.js';
import { HomeButton } from './components/HomeButton.jsx';
import { SoundButton } from './components/SoundButton.jsx';
import { FullscreenButton } from './components/FullscreenButton.jsx';
import { SkyStage } from './components/SkyStage.jsx';
import { VendingMachinePanel } from './components/VendingMachinePanel.jsx';
import { StartScreen } from './components/StartScreen.jsx';

export default function App() {
  const {
    state,
    currentCustomer,
    muted,
    toggleMute,
    start,
    insertCoin,
    pressWeatherButton,
    openDroppedCan,
    skipCelebrate,
    pressRainbowButton,
  } = useOtenkiGame();

  const { phase } = state;

  return (
    <div className="app-shell flex flex-col gap-2 sm:gap-3 short:gap-1.5">
      {/* 上部ヘッダー */}
      <header className="h-11 sm:h-14 short:h-10 shrink-0 flex items-center justify-between gap-2">
        <HomeButton />
        <p className="text-sm sm:text-xl short:text-sm font-black text-red-500 tracking-wider truncate">
          おてんき じどうはんばいき
        </p>
        <div className="flex items-center gap-2">
          <SoundButton muted={muted} onToggle={toggleMute} />
          <FullscreenButton />
        </div>
      </header>

      {/* メインエリア：縦向きは「上＝お空・下＝自販機」、横向き（landscape）は「左＝お空・右＝自販機」 */}
      <main className="flex-1 min-h-0 min-w-0 flex items-center justify-center">
        {phase === PHASE.START ? (
          <StartScreen onStart={start} />
        ) : (
          <div className="w-full h-full max-w-5xl flex flex-col landscape:flex-row gap-2 sm:gap-3 min-h-0">
            <div className="flex-1 min-h-0 min-w-0">
              <SkyStage
                state={state}
                customer={currentCustomer}
                onSkipCelebrate={skipCelebrate}
                onRestart={start}
              />
            </div>
            <div className="h-[50%] landscape:h-full landscape:w-[46%] shrink-0 min-h-0">
              <VendingMachinePanel
                state={state}
                onInsertCoin={insertCoin}
                onPressWeather={pressWeatherButton}
                onPressRainbow={pressRainbowButton}
                onOpenCan={openDroppedCan}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
