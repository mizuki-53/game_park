import { PHASE } from './constants.js';
import { useGame } from './hooks/useGame.js';
import { useElementSize } from './hooks/useElementSize.js';
import { Aquarium } from './components/Aquarium.jsx';
import { FishGrid } from './components/FishGrid.jsx';
import { StageDots } from './components/StageDots.jsx';
import { HomeButton } from './components/HomeButton.jsx';
import { FullscreenButton } from './components/FullscreenButton.jsx';
import { StartScreen } from './components/StartScreen.jsx';
import { FinishScreen } from './components/FinishScreen.jsx';
import { ClearMessage } from './components/ClearMessage.jsx';

const IN_GAME = [PHASE.PLAYING, PHASE.FOUND, PHASE.CLEAR];

export default function App() {
  const { state, stage, start, tapFish, skip } = useGame();
  const [aquariumRef, aquariumSize] = useElementSize();
  const { phase } = state;
  const inGame = IN_GAME.includes(phase);
  const showPrompt = phase === PHASE.PLAYING || phase === PHASE.FOUND;

  return (
    <div className="app-shell flex flex-col short:flex-row gap-2 sm:gap-4 short:gap-3">
      {/* ヘッダー（横向きスマホでは左の列） */}
      <header className="h-12 sm:h-16 short:h-auto short:w-24 shrink-0 flex short:flex-col items-center justify-between gap-2">
        <HomeButton />
        <p
          className={`flex-1 short:flex-none text-center text-xl sm:text-3xl short:text-lg font-bold text-pink-500 tracking-widest transition-opacity duration-300 ${
            showPrompt ? 'opacity-100 animate-pulse' : 'opacity-0'
          }`}
          aria-live="polite"
        >
          きんぎょは
          <br className="hidden short:block" />
          どこかな？
        </p>
        <FullscreenButton />
      </header>

      <main className="flex-1 min-h-0 min-w-0 flex items-center justify-center">
        <Aquarium
          ref={aquariumRef}
          onPointerDown={phase === PHASE.CLEAR ? skip : undefined}
          overlay={phase === PHASE.CLEAR && <ClearMessage />}
        >
          {phase === PHASE.START && <StartScreen onStart={start} />}
          {inGame && (
            <FishGrid
              stage={stage}
              fishList={state.fishList}
              size={aquariumSize}
              phase={phase}
              wrongId={state.wrongId}
              wrongTick={state.wrongTick}
              onTap={tapFish}
            />
          )}
          {phase === PHASE.FINISHED && <FinishScreen onRestart={start} />}
        </Aquarium>
      </main>

      <StageDots currentIndex={state.stageIndex} active={phase !== PHASE.START} />
    </div>
  );
}
