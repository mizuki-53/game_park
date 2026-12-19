import { PHASE, TOTAL_SENBEI } from './constants.js';
import { useOsenbeGame } from './hooks/useOsenbeGame.js';
import { HomeButton } from './components/HomeButton.jsx';
import { SoundButton } from './components/SoundButton.jsx';
import { FullscreenButton } from './components/FullscreenButton.jsx';
import { ChantBanner } from './components/ChantBanner.jsx';
import { GrillStage } from './components/GrillStage.jsx';
import { EatingPlateStage } from './components/EatingPlateStage.jsx';
import { StartScreen } from './components/StartScreen.jsx';

const GRILL_PHASES = [PHASE.CHANTING, PHASE.READY, PHASE.FLIPPING];
const PLATE_PHASES = [PHASE.EATING, PHASE.FINISHED];

export default function App() {
  const { state, muted, toggleMute, start, tapGrillSenbei, bitePlateSenbei } = useOsenbeGame();
  const { phase, crackers } = state;

  const inGrill = GRILL_PHASES.includes(phase);
  const inPlate = PLATE_PHASES.includes(phase);
  const bakedCount = crackers.filter((c) => c.status === 'done').length;

  return (
    <div className="app-shell flex flex-col short:flex-row gap-2 sm:gap-3 short:gap-3">
      {/* ヘッダー（横向きスマホでは左カラム） */}
      <header className="min-h-12 sm:min-h-16 short:min-h-0 short:w-52 shrink-0 flex short:flex-col items-center justify-between gap-2">
        <div className="flex short:w-full items-center justify-between gap-2">
          <HomeButton />
          <div className="hidden short:flex items-center gap-1.5">
            <SoundButton muted={muted} onToggle={toggleMute} />
            <FullscreenButton />
          </div>
        </div>

        {/* わらべうた9音のリズムバッジ／案内メッセージ */}
        <div className="flex-1 flex items-center justify-center min-w-0 overflow-hidden">
          {phase !== PHASE.START && phase !== PHASE.FINISHED && <ChantBanner state={state} />}
        </div>

        <div className="flex short:hidden items-center gap-2">
          <SoundButton muted={muted} onToggle={toggleMute} />
          <FullscreenButton />
        </div>

        {/* 横向きスマホ時の焼き上がり進捗ドット（左下） */}
        {inGrill && (
          <div className="hidden short:flex items-center justify-center gap-1.5 pb-1">
            {Array.from({ length: TOTAL_SENBEI }, (_, i) => (
              <span
                key={i}
                className={`w-3 h-3 rounded-full border border-white shadow-sm transition-all ${
                  i < bakedCount ? 'bg-orange-500 scale-110' : 'bg-stone-300'
                }`}
              />
            ))}
          </div>
        )}
      </header>

      {/* メインエリア（スタート画面 ／ 焼き網 ／ 和皿で食べる画面） */}
      <main className="flex-1 min-h-0 min-w-0 flex items-center justify-center">
        {phase === PHASE.START && <StartScreen onStart={start} />}
        {inGrill && <GrillStage state={state} onTapSenbei={tapGrillSenbei} />}
        {inPlate && (
          <EatingPlateStage state={state} onBite={bitePlateSenbei} onRestart={start} />
        )}
      </main>

      {/* 縦向き・大画面時の焼き上がり進捗ドット */}
      {inGrill && (
        <footer
          className="short:hidden h-6 sm:h-8 shrink-0 flex items-center justify-center gap-2"
          aria-label={`やけた かず ${bakedCount} / ${TOTAL_SENBEI}`}
        >
          {Array.from({ length: TOTAL_SENBEI }, (_, i) => (
            <span
              key={i}
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full border-2 border-white shadow-sm transition-all duration-300 ${
                i < bakedCount ? 'bg-orange-500 scale-115' : 'bg-stone-300'
              }`}
            />
          ))}
        </footer>
      )}
    </div>
  );
}
