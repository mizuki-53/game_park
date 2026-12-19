// 「おてんき じどうはんばいき」定数・お客さんデータ・純粋関数

export const CUSTOMERS_PER_ROUND = 4;

/** ゲームの進行フェーズ */
export const PHASE = Object.freeze({
  START: 'start', // タイトル画面
  INSERT_COIN: 'insert_coin', // お客さん登場 → コインを入れる待ち
  SELECT_WEATHER: 'select_weather', // ボタン点灯 → お天気ボタンを押す待ち
  CAN_DROPPED: 'can_dropped', // 取り出し口に缶が「ガコン！」と落ちてきてタップ待ち
  WRONG_REACTION: 'wrong_reaction', // ちがうお天気でコミカルなリアクション中
  CELEBRATING: 'celebrating', // 正解のお天気になって動物さんが大喜び中
  RAINBOW_READY: 'rainbow_ready', // 4人クリア後、スペシャル「にじ」ボタン点灯中
  RAINBOW_DROPPED: 'rainbow_dropped', // 「にじ缶」が取り出し口に落ちてきてタップ待ち
  FINISHED: 'finished', // 大きな虹がかかって全員でお祝いフィナーレ！
});

/** お天気の定義（4種類の基本お天気 ＋ スペシャルにじ） */
export const WEATHERS = Object.freeze({
  sunny: {
    id: 'sunny',
    label: 'はれ',
    emoji: '☀️',
    btnBg: 'from-amber-300 to-orange-400',
    btnBorder: 'border-orange-500',
    skyBg: 'from-sky-300 via-sky-100 to-amber-100',
    wrongType: 'hot',
    wrongMsg: 'あちち〜💦 まぶしいよ〜！',
  },
  cloudy: {
    id: 'cloudy',
    label: 'くもり',
    emoji: '☁️',
    btnBg: 'from-slate-300 to-indigo-300',
    btnBorder: 'border-slate-500',
    skyBg: 'from-slate-200 via-indigo-50 to-sky-100',
    wrongType: 'puzzled',
    wrongMsg: 'あれれ？ ちがう おてんきが いいな〜',
  },
  rainy: {
    id: 'rainy',
    label: 'あめ',
    emoji: '☔',
    btnBg: 'from-sky-400 to-blue-500',
    btnBorder: 'border-blue-600',
    skyBg: 'from-slate-400 via-sky-200 to-blue-200',
    wrongType: 'wet',
    wrongMsg: 'びしょぬれ〜💧 つめたいよ〜！',
  },
  snowy: {
    id: 'snowy',
    label: 'ゆき',
    emoji: '❄️',
    btnBg: 'from-cyan-300 to-teal-400',
    btnBorder: 'border-cyan-600',
    skyBg: 'from-indigo-200 via-cyan-50 to-white',
    wrongType: 'cold',
    wrongMsg: 'ぶるぶるっ❄️ さむいよ〜！',
  },
  rainbow: {
    id: 'rainbow',
    label: 'にじ',
    emoji: '🌈',
    btnBg: 'from-pink-400 via-amber-300 to-sky-400',
    btnBorder: 'border-pink-500',
    skyBg: 'from-sky-200 via-amber-50 to-emerald-100',
  },
});

export const WEATHER_BUTTON_IDS = ['sunny', 'cloudy', 'rainy', 'snowy'];

/** お客さんの動物データ（全8種類：各お天気に2種類ずつ） */
export const ANIMALS = [
  {
    id: 'camel',
    name: 'ラクダさん',
    answer: 'sunny',
    waitBg: 'from-amber-100 via-orange-50 to-yellow-100',
    request: 'ぽかぽか おひさまが ほしいな',
    successMsg: 'わ〜い！ ポカポカで うれしいな！',
  },
  {
    id: 'turtle',
    name: 'カメさん',
    answer: 'sunny',
    waitBg: 'from-amber-50 via-lime-50 to-yellow-100',
    request: 'こうらを ぽかぽか ほしたいな',
    successMsg: 'おひさま きもちいい〜！ ありがとう！',
  },
  {
    id: 'swan',
    name: 'はくちょうさん',
    answer: 'cloudy',
    waitBg: 'from-sky-100 via-slate-50 to-indigo-100',
    request: 'まぶしくない くもりが いいわ',
    successMsg: 'すずしくて あんしん！ ありがとう！',
  },
  {
    id: 'sheep',
    name: 'ひつじさん',
    answer: 'cloudy',
    waitBg: 'from-indigo-50 via-slate-50 to-emerald-50',
    request: 'ふわふわの くもが みたいなあ',
    successMsg: 'くもさんと おそろい！ うれしいメェ♪',
  },
  {
    id: 'frog',
    name: 'カエルさん',
    answer: 'rainy',
    waitBg: 'from-emerald-50 via-teal-50 to-sky-100',
    request: 'おみずが ほしいケロ〜',
    successMsg: 'あめだー！ おみずが おいしいケロ♪',
  },
  {
    id: 'snail',
    name: 'カタツムリさん',
    answer: 'rainy',
    waitBg: 'from-purple-50 via-sky-50 to-emerald-100',
    request: 'あめの なかを おさんぽしたいな',
    successMsg: 'わ〜い！ しとしと あめ だいすき！',
  },
  {
    id: 'penguin',
    name: 'ペンギンさん',
    answer: 'snowy',
    waitBg: 'from-slate-100 via-cyan-50 to-blue-100',
    request: 'つめたい ゆきで あそびたいよ',
    successMsg: 'ひんやり つめた〜い！ さいこうだね！',
  },
  {
    id: 'polar_bear',
    name: 'シロクマさん',
    answer: 'snowy',
    waitBg: 'from-cyan-50 via-slate-50 to-indigo-100',
    request: 'まっしろな ゆきが こいしいな',
    successMsg: 'わ〜い！ ふかふかの ゆきだー！',
  },
];

/**
 * 4つの基本お天気グループから1匹ずつランダムに選び（計4匹）、
 * さらに登場順をシャッフルして返す。
 */
export function buildCustomerQueue(rng = Math.random) {
  const picked = WEATHER_BUTTON_IDS.map((weatherId) => {
    const candidates = ANIMALS.filter((a) => a.answer === weatherId);
    return candidates[Math.floor(rng() * candidates.length)];
  });

  // Fisher-Yates シャッフル
  for (let i = picked.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }
  return picked;
}

/** 演出タイミング（ms） */
export const TIMING = Object.freeze({
  WRONG_REACTION_MS: 1550, // コミカルリアクションから再選択に戻る時間
  CELEBRATE_MS: 2200, // 正解お祝いから次のお客さん（または虹ボタン）へ進む時間
  CELEBRATE_SKIP_DELAY_MS: 750, // 正解お祝い中にタップで次へスキップ可能になる時間
});

/** 振動パターン（対応端末のみ） */
export const VIBRATION = Object.freeze({
  COIN: 20,
  DROP: [35, 30, 50],
  OPEN: 30,
  WRONG: [25, 40, 25],
  SUCCESS: [40, 30, 70],
  FINALE: [50, 35, 50, 35, 130],
});

/** ゲームパークのトップ（dist/index.html からの相対パス） */
export const PARK_URL = '../../../index.html';
