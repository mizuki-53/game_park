// 「ぽんぽん パンやさん」定数・データ・純粋関数（レア要素・周回解放なしのシンプル設計）

export const KNEAD_TARGET = 5;
export const MAX_TOPPINGS = 14;
export const MAX_BITES = 3;

/** ゲーム全体の進行フェーズ */
export const PHASE = Object.freeze({
  START: 'start',       // タイトル画面（パンやさんの みせさき）
  ORDER: 'order',       // どうぶつのおきゃくさんが 来店して ゆるくリクエスト
  KNEAD: 'knead',       // ボウルのきじを なでる／タップして こねる（完了で自動遷移）
  SHAPE: 'shape',       // パンのかたちを タップで えらぶ（選択で自動遷移）
  BAKE: 'bake',         // レンガのオーブンで やく（取り出し演出後に自動遷移）
  DECORATE: 'decorate', // トレイの上で トッピングを タップ＆ドラッグ配置
  SERVE: 'serve',       // おきゃくさんに わたして ぱくっ・もぐもぐ食べる
});

/** パンのかたち（5種） */
export const BREAD_SHAPES = [
  { id: 'maru', name: 'まるパン', shortName: 'まる', crumbColor: '#d98a3c' },
  { id: 'croissant', name: 'クロワッサン', shortName: 'クロワッサン', crumbColor: '#cf7d2e' },
  { id: 'melon', name: 'メロンパン', shortName: 'メロン', crumbColor: '#e6b45c' },
  { id: 'heart', name: 'ハートパン', shortName: 'ハート', crumbColor: '#db8c42' },
  { id: 'kuma', name: 'くまさんパン', shortName: 'くまさん', crumbColor: '#c97b36' },
];

export const BREAD_SHAPE_MAP = Object.freeze(
  Object.fromEntries(BREAD_SHAPES.map((s) => [s.id, s])),
);

/** デコ用トッピング（7種） */
export const TOPPINGS = [
  { id: 'strawberry', name: 'いちご' },
  { id: 'cream', name: 'ホイップ' },
  { id: 'choco', name: 'チョコ' },
  { id: 'banana', name: 'バナナ' },
  { id: 'berry', name: 'ベリー' },
  { id: 'star', name: 'おほし' },
  { id: 'sprinkle', name: 'スプレー' },
];

/** どうぶつのおきゃくさん（5種・オリジナル絵本風キャラクター） */
export const CUSTOMERS = [
  {
    id: 'usagi',
    name: 'うさぎさん',
    speechPerfect: 'わぁ〜っ！ おねがいどおり！ ぴょんぴょん うれしいな♪',
    speechPartial: 'すてきな アレンジ！ とっても おいしい〜！',
    speechSurprise: 'はじめての パンだ！ びっくり おいしいね！',
  },
  {
    id: 'kuma',
    name: 'くまさん',
    speechPerfect: 'これこれ〜！ ほっぺが おちそうに うまいぞ！',
    speechPartial: 'いい かおりだなぁ！ むしゃむしゃ おいしい！',
    speechSurprise: 'おおっ！ とくべつな パンだ！ だいまんぞく！',
  },
  {
    id: 'neko',
    name: 'ねこさん',
    speechPerfect: 'ごろごろ〜♪ だいすきな パンにゃ！ ありがとう！',
    speechPartial: 'おしゃれで おいしいにゃ〜！ しあわせ♪',
    speechSurprise: 'おどろきの おいしさにゃ！ また くるね！',
  },
  {
    id: 'risu',
    name: 'りすさん',
    speechPerfect: 'やったぁ！ ほっぺ いっぱいに たべちゃおう♪',
    speechPartial: 'ふわっふわで おいしい〜！ うれしいな！',
    speechSurprise: 'きらきら かわいい パン！ とっても おいしい！',
  },
  {
    id: 'buta',
    name: 'ぶたさん',
    speechPerfect: 'ぶひ〜っ♪ ぴったり だいすきな あじだよー！',
    speechPartial: 'たっぷり おいしそう！ ぺろりと たべちゃった！',
    speechSurprise: 'すっごーい！ パンやさん めいじんだね！',
  },
];

/** 焼き上がりランク（失敗・黒焦げはなし） */
export const BAKE_RESULT = Object.freeze({
  MOCHI: 'mochi',   // 早め：もちもち
  GOLDEN: 'golden', // ちょうどいい：こんがり！大せいこう
  CRISPY: 'crispy', // 長め：かりかり こうばしい
});

/** 焼きゲージ（0〜100）のスイートスポット範囲 */
export const BAKE_SWEET_MIN = 52;
export const BAKE_SWEET_MAX = 78;

export function judgeBakeProgress(progress) {
  if (progress < BAKE_SWEET_MIN) return BAKE_RESULT.MOCHI;
  if (progress <= BAKE_SWEET_MAX) return BAKE_RESULT.GOLDEN;
  return BAKE_RESULT.CRISPY;
}

export function getBakeInfo(result) {
  switch (result) {
    case BAKE_RESULT.GOLDEN:
      return { label: 'こんがり！', badge: '★ 大せいこう！ ★', color: '#b45309', bg: '#fef08a' };
    case BAKE_RESULT.CRISPY:
      return { label: 'かりかり！', badge: 'こうばしい〜♪', color: '#9a3412', bg: '#ffedd5' };
    default:
      return { label: 'もちもち！', badge: 'しろくて ふわふわ♪', color: '#854d0e', bg: '#fef9c3' };
  }
}

/** こねたときの擬音 */
export const KNEAD_WORDS = ['ぽんっ！', 'むにゅ〜！', 'こねこね！', 'ふっくら！', 'ふわっふわ！'];

/** 食べたときの擬音 */
export const BITE_WORDS = ['ぱくっ！', 'もぐもぐ！', 'ごちそうさま！'];

/** 演出・自動遷移のタイミング設定（ms） */
export const TIMING = Object.freeze({
  KNEAD_COOLDOWN_MS: 120,
  KNEAD_TO_SHAPE_MS: 950,    // 5回こねて「ふわっふわ！」を見せてから自動で形えらびへ
  SHAPE_TO_BAKE_MS: 520,     // 形をタップして「ぽこっ！」と弾んでから自動でオーブンへ
  OVEN_DURATION_MS: 12000,   // オーブンゲージ 0→100% の時間（4800ms × 2.5倍）
  BAKE_TO_DECORATE_MS: 1300, // 「ちーん！」で焼き上がりを見せてから自動でデコりへ
  BITE_COOLDOWN_MS: 180,
});

/** 次のランダムなお客さん＆ゆるいオーダーを作る */
export function createNextOrder(prevCustomerId = null, rng = Math.random) {
  const candidates = prevCustomerId
    ? CUSTOMERS.filter((c) => c.id !== prevCustomerId)
    : CUSTOMERS;
  const customer = candidates[Math.floor(rng() * candidates.length)];
  const shape = BREAD_SHAPES[Math.floor(rng() * BREAD_SHAPES.length)];
  const topping = TOPPINGS[Math.floor(rng() * TOPPINGS.length)];
  return { customer, shape, topping };
}

/** リクエストとの一致度（どれでもポジティブに喜ぶ） */
export function evaluateMatch(shapeId, placedToppings, order) {
  const shapeOk = shapeId === order.shape.id;
  const toppingOk = placedToppings.some((t) => t.type === order.topping.id);
  if (shapeOk && toppingOk) return 'perfect';
  if (shapeOk || toppingOk) return 'partial';
  return 'surprise';
}

/** ヘッダーに出す短い案内メッセージ */
export function getHeaderPrompt(phase, state) {
  switch (phase) {
    case PHASE.ORDER:
      return `${state.order.customer.name}が きたよ！`;
    case PHASE.KNEAD:
      return state.kneadCount >= KNEAD_TARGET ? 'ふわっふわに なったよ！' : 'きじを なでて こねよう！';
    case PHASE.SHAPE:
      return 'どの かたちに する？';
    case PHASE.BAKE:
      return state.bakeOpened ? 'おいしそうに やけたね！' : 'きつねいろで とりだそう！';
    case PHASE.DECORATE:
      return 'トッピングで かざろう！';
    case PHASE.SERVE:
      return state.bites >= MAX_BITES ? 'よろこんで くれたよ！' : 'パンを タップして あげよう！';
    default:
      return '';
  }
}

/** ゲームパークのトップ（dist/index.html からの相対パス） */
export const PARK_URL = '../../../index.html';
