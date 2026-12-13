import { COLORS, TARGET_COLOR, GRID_PADDING, FISH_FILL, FISH_ASPECT, FISH_MAX_WIDTH } from './constants.js';

/**
 * ステージの魚リストを作る（1匹だけきんぎょ）
 * @param {{rows:number, cols:number}} stage
 * @param {() => number} rng 乱数関数（テスト用に差し替え可能）
 */
export function createFishList(stage, rng = Math.random) {
  const total = stage.rows * stage.cols;
  const target = Math.floor(rng() * total);
  return Array.from({ length: total }, (_, i) => ({
    id: i,
    isTarget: i === target,
    color: i === target ? TARGET_COLOR : COLORS[Math.floor(rng() * COLORS.length)],
    rotation: Math.floor(rng() * 20) - 10,
  }));
}

/**
 * 水槽のサイズから、魚が一番大きく表示できる並べ方を選ぶ。
 * 縦長の画面では行と列を入れ替える（例: 5行×6列 → 6行×5列）。
 * @returns {{rows:number, cols:number, fishWidth:number}}
 */
export function computeGridLayout(stage, width, height) {
  const innerW = Math.max(0, width - GRID_PADDING * 2);
  const innerH = Math.max(0, height - GRID_PADDING * 2);

  const candidates = [
    { rows: stage.rows, cols: stage.cols },
    { rows: stage.cols, cols: stage.rows },
  ];

  const isLandscape = innerW >= innerH;
  const scored = candidates.map((c) => {
    const cellW = innerW / c.cols;
    const cellH = innerH / c.rows;
    const fishWidth = Math.min(cellW * FISH_FILL, cellH * FISH_FILL * FISH_ASPECT, FISH_MAX_WIDTH);
    // 画面の向きと並びの向きがそろっているか（横長画面なら列が多い方）
    const matchesOrientation = c.cols === c.rows || (c.cols > c.rows) === isLandscape;
    return { ...c, fishWidth, matchesOrientation };
  });

  const [a, b] = scored;
  let best;
  if (Math.abs(a.fishWidth - b.fishWidth) <= Math.max(a.fishWidth, b.fishWidth) * 0.05) {
    // ほぼ同じ大きさ（上限に達した場合など）は画面の向きに合う方を選ぶ
    best = b.matchesOrientation && !a.matchesOrientation ? b : a;
  } else {
    best = a.fishWidth > b.fishWidth ? a : b;
  }
  return { rows: best.rows, cols: best.cols, fishWidth: best.fishWidth };
}
