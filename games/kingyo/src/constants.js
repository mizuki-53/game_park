// ゲーム全体で使う定数

export const STAGES = [
  { id: 1, rows: 2, cols: 3, title: '1もんめ' },
  { id: 2, rows: 3, cols: 3, title: '2もんめ' },
  { id: 3, rows: 4, cols: 5, title: '3もんめ' },
  { id: 4, rows: 5, cols: 5, title: '4もんめ' },
  { id: 5, rows: 5, cols: 6, title: '5もんめ' },
];

export const COLORS = ['#4A90E2', '#F5A623', '#7ED321', '#9013FE', '#444444'];
export const TARGET_COLOR = '#FF3399';

/** ゲームの進行状態 */
export const PHASE = Object.freeze({
  START: 'start', // タイトル画面
  PLAYING: 'playing', // さがしている
  FOUND: 'found', // きんぎょがジャンプ中
  CLEAR: 'clear', // 「いた いた！」表示中（タップで次へ）
  FINISHED: 'finished', // 全ステージクリア
});

/** 演出のタイミング（ms） */
export const TIMING = Object.freeze({
  WRONG_SHAKE: 600, // ハズレの揺れ表示時間
  FOUND_TO_CLEAR: 1000, // ジャンプ → メッセージ表示
  CLEAR_TO_NEXT: 1800, // メッセージ → 次のステージ（タップでスキップ可）
});

/** 魚グリッドのレイアウト設定 */
export const GRID_PADDING = 12; // 水槽内側の余白(px)
export const FISH_FILL = 0.88; // マスに対する魚の大きさの割合
export const FISH_ASPECT = 110 / 80; // 魚の絵の 幅 / 高さ（Fish の viewBox と合わせる）
export const FISH_MAX_WIDTH = 220; // 大画面で魚が大きくなりすぎないように

/** 振動パターン（対応端末のみ。iOS Safari は非対応） */
export const VIBRATION = Object.freeze({
  WRONG: 30,
  FOUND: [60, 40, 120],
});

/** ゲームパークのトップ（dist/index.html からの相対パス） */
export const PARK_URL = '../../../index.html';
