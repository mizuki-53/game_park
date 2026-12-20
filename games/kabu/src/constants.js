// 「おおきなかぶ」ゲーム全体で使う定数・データ・純粋関数

/** ゲームの進行状態 */
export const PHASE = Object.freeze({
  START: 'start', // タイトル画面
  PULLING: 'pulling', // ひっぱっている最中
  SLIPPING: 'slipping', // 最後のひっぱりを離した直後、「ぼよん…ぬけないなぁ」と戻る演出
  CALLING: 'calling', // ぬけない → 次の仲間を3択から選ぶ待ち
  JOINING: 'joining', // 選んだ仲間が列の後ろに加わる演出
  POPPED: 'popped', // すぽーん！と抜けた演出
  FINISHED: 'finished', // おしまい画面
});

/**
 * 仲間6人の定義。
 * handOffset / backAnchor は「選んだ順番そのままのオリジナル隊列」で並んだとき、
 * 前のキャラの腰やしっぽに次のキャラの手がピタッと届くように連結座標を計算するための値。
 */
export const HELPERS = [
  { id: 'grandpa', name: 'おじいさん', shout: 'うんとこしょ！', handOffset: -58, backAnchor: 22 },
  { id: 'grandma', name: 'おばあさん', shout: 'はーい！', handOffset: -58, backAnchor: 21 },
  { id: 'grandchild', name: 'まご', shout: 'いくよー！', handOffset: -52, backAnchor: 18 },
  { id: 'dog', name: 'いぬ', shout: 'ワンワン！', handOffset: -49, backAnchor: 16 },
  { id: 'cat', name: 'ねこ', shout: 'ニャー！', handOffset: -41, backAnchor: 14 },
  { id: 'mouse', name: 'ねずみ', shout: 'チュー！', handOffset: -36, backAnchor: 11 },
];

export const HELPER_MAP = Object.freeze(
  Object.fromEntries(HELPERS.map((h) => [h.id, h])),
);

export const FIRST_HELPER_ID = 'grandpa';
export const FIRST_HELPER_X = 205;
export const MAX_HELPER_CHOICES = 3;

/**
 * 現在の人数に応じた必要ひっぱり回数。
 * 前半（1〜3人目）は 3回、後半（4〜6人目・全員そろった最後の段階も）は 2回。
 */
export function getPullsNeeded(helpersCount) {
  return helpersCount <= 3 ? 3 : 2;
}

/**
 * まだ列に加わっていない残りメンバーの中から、ランダムに最大3人を選んで返す。
 * @param {string[]} lineupIds 現在列に並んでいるメンバー ID 配列
 * @param {() => number} rng 乱数関数
 */
export function pickHelperChoices(lineupIds, rng = Math.random) {
  const remaining = HELPERS.filter((h) => !lineupIds.includes(h.id));
  const shuffled = [...remaining];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, MAX_HELPER_CHOICES);
}

/**
 * 選んだ順番の lineupIds から、各メンバーが前の人の腰・しっぽを掴んで
 * きれいに一列につながるステージ X 座標を計算して返す。
 * @param {string[]} lineupIds
 * @returns {Array<{id: string, name: string, shout: string, x: number}>}
 */
export function computeLineupLayout(lineupIds) {
  const result = [];
  for (let i = 0; i < lineupIds.length; i++) {
    const helper = HELPER_MAP[lineupIds[i]];
    if (!helper) continue;
    if (result.length === 0) {
      result.push({ ...helper, x: FIRST_HELPER_X });
    } else {
      const prev = result[result.length - 1];
      const nextX = prev.x + prev.backAnchor - helper.handOffset;
      result.push({ ...helper, x: nextX });
    }
  }
  return result;
}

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

/** 演出・操作のタイミング（ms） */
export const TIMING = Object.freeze({
  SLIP_TO_CALL_MS: 550, // 最後のひっぱりを離して「ぼよん…」と戻ってから選択カードが出るまでの間
  JOIN_MS: 700, // 仲間合流アニメの時間
  POP_TO_FINISH_MS: 2400, // 「すぽーん！」から「おしまい」までの自動遷移時間
  POP_SKIP_DELAY_MS: 900, // 抜けてからスキップタップを受け付けるまでの時間
  PULL_COOLDOWN_MS: 90, // 極端な二重反応防止
});

/**
 * ひっぱり（ドラッグ）操作の設定。
 * 指でぐーっと引っ張って張り具合（tension）が 1 を超えるとチャージ完了（緑色）になり、
 * 指を離した瞬間に引っ張り完了の判定を行う。
 */
export const DRAG = Object.freeze({
  THRESHOLD_RATIO: 0.18, // ステージの短辺に対する「1回分」の距離
  THRESHOLD_MIN_PX: 50,
  THRESHOLD_MAX_PX: 135,
  REARM_RATIO: 0.35, // 途中ターンで指を離さずここまで戻した場合も1回完了として次を引ける
  PULL_DIR: { x: 0.86, y: -0.51 }, // ひっぱる向き（右やや上・正規化済み）
});

/** 振動パターン（対応端末のみ。iOS Safari は非対応） */
export const VIBRATION = Object.freeze({
  CHARGE: 12,
  PULL: 22,
  SLIP: [25, 30, 25],
  JOIN: 35,
  CLIMAX_READY: [35, 25, 50],
  POP: [60, 40, 60, 40, 140],
});

/** かけ声（交互に表示） */
export const CHANTS = ['うんとこしょ！', 'どっこいしょ！'];

/** ゲームパークのトップ（dist/index.html からの相対パス） */
export const PARK_URL = '../../../index.html';
