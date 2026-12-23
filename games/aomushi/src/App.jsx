import { PHASE } from './constants.js';
import { useAomushiGame } from './hooks/useAomushiGame.js';
import { HomeButton } from './components/HomeButton.jsx';
import { SoundButton } from './components/SoundButton.jsx';
import { FullscreenButton } from './components/FullscreenButton.jsx';
import { StartScreen } from './components/StartScreen.jsx';
import { FeedingStage } from './components/FeedingStage.jsx';
import { CocoonStage } from './components/CocoonStage.jsx';
import { ButterflyStage } from './components/ButterflyStage.jsx';

export default function App() {
  const {
    state,
    currentStage,
    butterflyPalette,
    muted,
    toggleMute,
    start,
    notifyPickup,
    eatItem,
    skipStageClear,
    knockCocoon,
    flyButterflyTo,
  } = useAomushiGame();
  const { phase } = state;

  return (
    <div className="app-shell flex flex-col gap-2 sm:gap-3 short:gap-1.5">
      <header className="h-11 sm:h-14 short:h-10 shrink-0 flex items-center justify-between gap-2">
        <HomeButton />
        <p className="text-sm sm:text-xl short:text-sm font-black text-lime-800 tracking-wider truncate">
          ぱくぱく あおむし
        </p>
        <div className="flex items-center gap-2">
          <SoundButton muted={muted} onToggle={toggleMute} />
          <FullscreenButton />
        </div>
      </header>

      <main className="flex-1 min-h-0 min-w-0 flex items-center justify-center">
        <div className="w-full h-full max-w-5xl border-[6px] sm:border-[10px] border-frame rounded-[28px] sm:rounded-[42px] shadow-2xl bg-white overflow-clip">
          {phase === PHASE.START && <StartScreen onStart={start} />}
          {(phase === PHASE.FEEDING || phase === PHASE.STAGE_CLEAR) && (
            <FeedingStage
              state={state}
              stage={currentStage}
              onPickup={notifyPickup}
              onEat={eatItem}
              onSkipClear={skipStageClear}
            />
          )}
          {(phase === PHASE.COCOON || phase === PHASE.HATCHING) && (
            <CocoonStage state={state} palette={butterflyPalette} onKnock={knockCocoon} />
          )}
          {phase === PHASE.BUTTERFLY && (
            <ButterflyStage state={state} palette={butterflyPalette} onFlyTo={flyButterflyTo} onRestart={start} />
          )}
        </div>
      </main>
    </div>
  );
}
