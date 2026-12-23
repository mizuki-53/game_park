// 「ぱくぱく あおむし」定数・月曜〜日曜ステージ定義・純粋関数

export const COCOON_KNOCKS_NEEDED = 3;

export const PHASE = Object.freeze({
  START: 'start', // タイトル画面
  FEEDING: 'feeding', // 口まで食べ物をドラッグして食べさせる
  STAGE_CLEAR: 'stage_clear', // その曜日の完食メッセージ表示
  COCOON: 'cocoon', // さなぎタイム（3回トントンして起こす）
  HATCHING: 'hatching', // ぱかっ！と割れてちょうちょに変身中
  BUTTERFLY: 'butterfly', // ちょうちょを飛ばしてお花を咲かせるごほうび画面
});

/** 食べ物マスタ（全16種類） */
export const FOODS = Object.freeze({
  apple: { id: 'apple', name: 'りんご' },
  pear: { id: 'pear', name: 'なし' },
  plum: { id: 'plum', name: 'すもも' },
  strawberry: { id: 'strawberry', name: 'いちご' },
  orange: { id: 'orange', name: 'オレンジ' },
  cake: { id: 'cake', name: 'チョコレートケーキ' },
  icecream: { id: 'icecream', name: 'アイスクリーム' },
  pickle: { id: 'pickle', name: 'ピクルス' },
  cheese: { id: 'cheese', name: 'チーズ' },
  salami: { id: 'salami', name: 'サラミ' },
  lollipop: { id: 'lollipop', name: 'ペロペロキャンディ' },
  pie: { id: 'pie', name: 'さくらんぼパイ' },
  sausage: { id: 'sausage', name: 'ソーセージ' },
  cupcake: { id: 'cupcake', name: 'カップケーキ' },
  watermelon: { id: 'watermelon', name: 'すいか' },
  leaf: { id: 'leaf', name: 'みどりの はっぱ' },
});

/**
 * 絵本の流れをなぞる月曜日〜日曜日の7ステージ。
 * segments / bodyScale はそのステージ開始時点のあおむしの体の節数・太さ。
 */
export const STAGES = [
  {
    id: 'mon',
    day: 'げつようび',
    dayColor: 'bg-rose-500',
    prompt: 'りんごを 1こ たべさせよう！',
    clearMsg: 'りんごを 1こ たべたよ！',
    unit: 'こ',
    foods: ['apple'],
    baseSegments: 3,
    bodyScale: 0.78,
  },
  {
    id: 'tue',
    day: 'かようび',
    dayColor: 'bg-lime-600',
    prompt: 'なしを 2こ たべさせよう！',
    clearMsg: 'なしを 2こ たべたよ！',
    unit: 'こ',
    foods: ['pear', 'pear'],
    baseSegments: 4,
    bodyScale: 0.84,
  },
  {
    id: 'wed',
    day: 'すいようび',
    dayColor: 'bg-indigo-500',
    prompt: 'すももを 3こ たべさせよう！',
    clearMsg: 'すももを 3こ たべたよ！',
    unit: 'こ',
    foods: ['plum', 'plum', 'plum'],
    baseSegments: 5,
    bodyScale: 0.9,
  },
  {
    id: 'thu',
    day: 'もくようび',
    dayColor: 'bg-pink-500',
    prompt: 'いちごを 4こ たべさせよう！',
    clearMsg: 'いちごを 4こ たべたよ！',
    unit: 'こ',
    foods: ['strawberry', 'strawberry', 'strawberry', 'strawberry'],
    baseSegments: 5,
    bodyScale: 0.96,
  },
  {
    id: 'fri',
    day: 'きんようび',
    dayColor: 'bg-orange-500',
    prompt: 'オレンジを 5こ たべさせよう！',
    clearMsg: 'オレンジを 5こ たべたよ！',
    unit: 'こ',
    foods: ['orange', 'orange', 'orange', 'orange', 'orange'],
    baseSegments: 6,
    bodyScale: 1.02,
  },
  {
    id: 'sat',
    day: 'どようび',
    dayColor: 'bg-amber-600',
    prompt: 'ごちそう いっぱい！ かぞえてね！',
    clearMsg: '10こも たべて\nおなかが いたいよ〜💦',
    unit: 'こ',
    afterStomachache: true,
    foods: [
      'cake',
      'icecream',
      'pickle',
      'cheese',
      'salami',
      'lollipop',
      'pie',
      'sausage',
      'cupcake',
      'watermelon',
    ],
    baseSegments: 6,
    bodyScale: 1.08,
  },
  {
    id: 'sun',
    day: 'にちようび',
    dayColor: 'bg-emerald-600',
    prompt: 'みどりの はっぱで げんきに なろう！',
    clearMsg: 'おなか すっきり！ こんなに おおきく なったよ！',
    unit: 'まい',
    startsWithStomachache: true,
    foods: ['leaf'],
    baseSegments: 7,
    bodyScale: 1.18,
  },
];

/** ステージの食べ物アイテム配列を生成する */
export function createStageItems(stageIndex) {
  const stage = STAGES[stageIndex] ?? STAGES[0];
  return stage.foods.map((foodId, idx) => ({
    uid: `${stage.id}-${idx}`,
    index: idx,
    foodId,
    eaten: false,
  }));
}

/** ちょうちょの羽のカラーバリエーション（遊ぶたびに少しずつ違う彩りを楽しめる） */
export const BUTTERFLY_PALETTES = [
  { id: 'classic', primary: '#ef4444', secondary: '#f59e0b', accent: '#3b82f6', spot: '#10b981' },
  { id: 'sunset', primary: '#ec4899', secondary: '#f97316', accent: '#8b5cf6', spot: '#fde047' },
  { id: 'meadow', primary: '#06b6d4', secondary: '#10b981', accent: '#f43f5e', spot: '#facc15' },
];

export const TIMING = Object.freeze({
  CHEW_MS: 520, // 食べた直後の「もぐもぐ！」表情の時間
  STAGE_CLEAR_MS: 1500, // 曜日クリアメッセージの表示時間
  STAGE_CLEAR_STOMACHACHE_MS: 1950, // 土曜日の「おなかいたい〜」表示時間
  HATCHING_MS: 1150, // さなぎが割れてちょうちょが出る演出時間
});

export const VIBRATION = Object.freeze({
  PICKUP: 12,
  EAT: 25,
  CLEAR: [35, 25, 55],
  STOMACHACHE: [25, 40, 25, 40],
  KNOCK: 30,
  BUTTERFLY: [50, 35, 50, 35, 130],
  FLOWER: 16,
});

/** ゲームパークのトップ（dist/index.html からの相対パス） */
export const PARK_URL = '../../../index.html';
