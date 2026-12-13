// 「おおきなかぶ」ゲーム全体で使う定数・データ・純粋関数

/** ゲームの進行状態 */
export const PHASE = Object.freeze({
  START: 'start', // タイトル画面
  PULLING: 'pulling', // ひっぱっている最中
  CALLING: 'calling', // ぬけない → 次の仲間を呼ぶ待ち
  JOINING: 'joining', // 新しい仲間が列に加わる演出
  POPPED: 'popped', // すぽーん！と抜けた演出
  FINISHED: 'finished', // おしまい画面
});

/** 仲間6人（順番固定・ステージ右方向へ一列につながる座標 x を持つ） */
export const HELPERS = [
  { id: 'grandpa', name: 'おじいさん', shout: 'うんとこしょ！', pullsNeeded: 4, x: 205 },
  { id: 'grandma', name: 'おばあさん', shout: 'はーい！', pullsNeeded: 4, x: 285 },
  { id: 'grandchild', name: 'まご', shout: 'いくよー！', pullsNeeded: 5, x: 358 },
  { id: 'dog', name: 'いぬ', shout: 'ワンワン！', pullsNeeded: 5, x: 425 },
  { id: 'cat', name: 'ねこ', shout: 'ニャー！', pullsNeeded: 5, x: 482 },
  { id: 'mouse', name: 'ねずみ', shout: 'チュー！', pullsNeeded: 6, x: 532 },
];

/** 抜ける野菜（初回は必ず turnip、2回目以降は重み付き抽選） */
export const CROPS = [
  { id: 'turnip', name: 'おおきな かぶ', badge: '白かぶ', weight: 35 },
  { id: 'carrot', name: 'おおきな にんじん', weight: 22 },
  { id: 'sweet_potato', name: 'おおきな さつまいも', weight: 20 },
  { id: 'daikon', name: 'おおきな だいこん', weight: 16 },
  { id: 'golden_turnip', name: 'きんの かぶ', rare: true, weight: 7 },
];

/**
 * ラウンド番号に応じて今回植わっている野菜を選ぶ。
 * 1回目は必ずおおきなかぶ、2回目以降は重み付きで抽選する。
 */
export function pickCrop(roundNumber, rng = Math.random) {
  if (roundNumber <= 1) return CROPS[0];
  const totalWeight = CROPS.reduce((sum, c) => sum + c.weight, 0);
  let r = rng() * totalWeight;
  for (const crop of CROPS) {
    r -= crop.weight;
    if (r < 0) return crop;
  }
  return CROPS[0];
}

/** 演出・操作のタイミング（ms / px） */
export const TIMING = Object.freeze({
  JOIN_MS: 700, // 仲間合流アニメの時間
  POP_TO_FINISH_MS: 2400, // 「すぽーん！」から「おしまい」までの自動遷移時間
  POP_SKIP_DELAY_MS: 900, // 抜けてからスキップタップを受け付けるまでの時間
  PULL_COOLDOWN_MS: 90, // 極端な二重反応防止
});

/**
 * ひっぱり（ドラッグ）操作の設定。
 * 指を「かぶから離れる向き（右・上）」に動かした量で張り具合を計算し、
 * 張り具合が 1 を超えたら「うんとこしょ！」1回。0.4 未満に戻すと次の1回が数えられる。
 */
export const DRAG = Object.freeze({
  THRESHOLD_RATIO: 0.2, // ステージの短辺に対する「1回分」の距離
  THRESHOLD_MIN_PX: 55,
  THRESHOLD_MAX_PX: 150,
  REARM_RATIO: 0.4, // ここまで戻すと次の1回を受け付ける
  PULL_DIR: { x: 0.86, y: -0.51 }, // ひっぱる向き（右やや上・正規化済み）
});

/** 振動パターン（対応端末のみ。iOS Safari は非対応） */
export const VIBRATION = Object.freeze({
  PULL: 20,
  SLIP: [25, 30, 25],
  JOIN: 35,
  POP: [60, 40, 60, 40, 140],
});

/** かけ声（交互に表示） */
export const CHANTS = ['うんとこしょ！', 'どっこいしょ！'];

/** ゲームパークのトップ（dist/index.html からの相対パス） */
export const PARK_URL = '../../../index.html';
