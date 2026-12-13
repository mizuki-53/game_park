import { useMemo } from 'react';
import { GRID_PADDING, PHASE } from '../constants.js';
import { computeGridLayout } from '../game.js';
import { Fish } from './Fish.jsx';

/**
 * 魚を並べるグリッド。
 * - 各マス全体がタップ範囲（魚の絵より広い）
 * - 指が触れた瞬間（pointerdown）に反応
 * - 縦長／横長に合わせて行・列を自動で入れ替え
 */
export function FishGrid({ stage, fishList, size, phase, wrongId, wrongTick, onTap }) {
  const layout = useMemo(() => computeGridLayout(stage, size.width, size.height), [stage, size.width, size.height]);

  if (!size.width || !size.height) return null;

  const jumping = phase === PHASE.FOUND || phase === PHASE.CLEAR;

  return (
    <div
      className="absolute inset-0 grid"
      style={{
        padding: GRID_PADDING,
        gridTemplateColumns: `repeat(${layout.cols}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${layout.rows}, minmax(0, 1fr))`,
      }}
    >
      {fishList.map((f) => {
        const isWrong = wrongId === f.id;
        return (
          <button
            key={f.id}
            type="button"
            aria-label="さかな"
            className="fish-cell flex items-center justify-center min-w-0 min-h-0 rounded-2xl focus:outline-none focus-visible:ring-4 focus-visible:ring-pink-300"
            onPointerDown={(e) => {
              if (e.pointerType === 'mouse' && e.button !== 0) return;
              onTap(f);
            }}
            // キーボード操作（Enter / Space）のときだけ click で判定
            onClick={(e) => {
              if (e.detail === 0) onTap(f);
            }}
          >
            <div className="fish-press">
              <div style={{ transform: `rotate(${f.rotation}deg)` }}>
                <Fish
                  color={f.color}
                  width={layout.fishWidth}
                  shaking={isWrong}
                  shakeKey={isWrong ? wrongTick : 0}
                  jumping={f.isTarget && jumping}
                />
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
