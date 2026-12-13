import { HELPERS, PHASE } from './constants.js';
import { useKabuGame } from './hooks/useKabuGame.js';
import { HomeButton } from './components/HomeButton.jsx';
import { SoundButton } from './components/SoundButton.jsx';
import { FullscreenButton } from './components/FullscreenButton.jsx';
import { HelperProgress } from './components/HelperProgress.jsx';
import { StageScene } from './components/StageScene.jsx';
import { StartScreen } from './components/StartScreen.jsx';
import { FinishScreen } from './components/FinishScreen.jsx';

const IN_STAGE = [PHASE.PULLING, PHASE.CALLING, PHASE.JOINING, PHASE.POPPED];

function getHeaderPrompt(phase, helpersCount) {
  if (phase === PHASE.PULLING) {
    return helpersCount === HELPERS.length ? 'みんなで もうひとふんばり！' : 'みんなで ひっぱろう！';
  }
  if (phase === PHASE.CALLING) return 'つぎの なかまを よぼう！';
  if (phase === PHASE.JOINING) return 'なかまが ふえたよ！';
  if (phase === PHASE.POPPED) return 'わーい！ ぬけた！';
  return '';
}

export default function App() {
  const { state, muted, toggleMute, start, pull, callHelper, skipPop } = useKabuGame();
  const { phase, helpersCount, pullCount, crop, harvested } = state;
  const inStage = IN_STAGE.includes(phase);
  const prompt = getHeaderPrompt(phase, helpersCount);

  return (
    <div className="app-shell flex flex-col short:flex-row gap-2 sm:gap-3 short:gap-2.5">
      {/* ヘッダー（横向きスマホでは左の操作列） */}
      <header className="h-12 sm:h-14 short:h-auto short:w-16 shrink-0 flex short:flex-col items-center justify-between gap-2">
        <HomeButton />

        <p
          className={`flex-1 short:hidden text-center text-base sm:text-2xl font-black text-emerald-700 tracking-wide transition-opacity duration-200 whitespace-nowrap overflow-hidden text-ellipsis ${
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

      {/* 中央メインステージ（絵本のような枠） */}
      <main className="flex-1 min-h-0 min-w-0 flex flex-col items-center justify-center gap-2">
        <div className="relative w-full h-full max-w-5xl bg-white border-[6px] sm:border-[10px] border-frame rounded-[28px] sm:rounded-[48px] shadow-2xl overflow-hidden">
          {phase === PHASE.START && <StartScreen onStart={start} />}
          {inStage && (
            <StageScene
              state={state}
              onPull={pull}
              onCallHelper={callHelper}
              onSkipPop={skipPop}
            />
          )}
          {phase === PHASE.FINISHED && (
            <FinishScreen crop={crop} harvested={harvested} onRestart={start} />
          )}
        </div>
      </main>

      {/* 下部進捗バー（横向きスマホでは右に縦長配置しないようステージ下に置くか、コンパクトに収める） */}
      {phase !== PHASE.START && (
        <div className="short:hidden">
          <HelperProgress helpersCount={helpersCount} pullCount={pullCount} phase={phase} />
        </div>
      )}
    </div>
  );
}
