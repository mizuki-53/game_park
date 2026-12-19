import { useElementSize } from '../hooks/useElementSize.js';
import { GrillSenbei } from './GrillSenbei.jsx';

/**
 * 炭火がほんのり赤くゆらめく七輪・焼き網ステージ。
 * 画面が縦長のときは 2列×4行、横長のときは 4列×2行 に自動で切り替えて
 * どの端末でもおせんべい1枚が大きく押しやすいようにする。
 */
export function GrillStage({ state, onTapSenbei }) {
  const [gridRef, size] = useElementSize();
  const { crackers, highlightedId, chantStep, justFlippedId, puniId, puniTick } = state;

  const isPortraitGrid = size.height > size.width * 1.05;
  const cols = isPortraitGrid ? 2 : 4;
  const rows = isPortraitGrid ? 4 : 2;

  const pad = 16;
  const gap = 10;
  const innerW = Math.max(0, size.width - pad * 2 - gap * (cols - 1));
  const innerH = Math.max(0, size.height - pad * 2 - gap * (rows - 1));
  const cellSize = size.width && size.height ? Math.min(innerW / cols, innerH / rows, 175) : 96;
  const senbeiSize = Math.max(54, Math.floor(cellSize * 0.92));

  return (
    <div className="grill-frame relative w-full h-full max-w-4xl rounded-[28px] sm:rounded-[40px] border-[8px] sm:border-[12px] border-[#6d4c3d] shadow-2xl overflow-hidden">
      {/* 炭火のあたたかい赤み（下でほんのりゆらめく） */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="charcoal-glow absolute left-[18%] top-[28%] w-44 h-44 rounded-full" />
        <div className="charcoal-glow absolute right-[16%] bottom-[22%] w-52 h-52 rounded-full" style={{ animationDelay: '0.9s' }} />
        <div className="charcoal-glow absolute left-[45%] top-[52%] -translate-x-1/2 -translate-y-1/2 w-60 h-44 rounded-full" style={{ animationDelay: '0.4s' }} />
      </div>

      {/* 金網の格子模様 */}
      <div className="grill-mesh absolute inset-0 pointer-events-none" />

      {/* 8枚のおせんべいグリッド */}
      <div
        ref={gridRef}
        className="relative z-10 w-full h-full grid place-items-center"
        style={{
          padding: pad,
          gap,
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
        }}
      >
        {crackers.map((cracker) => (
          <GrillSenbei
            key={cracker.id}
            cracker={cracker}
            size={senbeiSize}
            isHighlighted={highlightedId === cracker.id}
            chantStep={chantStep}
            isJustFlipped={justFlippedId === cracker.id}
            isPuni={puniId === cracker.id}
            puniTick={puniTick}
            onTap={onTapSenbei}
          />
        ))}
      </div>
    </div>
  );
}
