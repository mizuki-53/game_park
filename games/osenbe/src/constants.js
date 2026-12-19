// 「おせんべやけたかな」定数・データ・純粋関数

export const TOTAL_SENBEI = 8;
export const MAX_BITES = 2; // お皿の上で1枚につき2口（ぱりっ！→ぽりっ！）で完食

/** わらべうたの9音 */
export const LYRICS = ['お', 'せ', 'ん', 'べ', 'や', 'け', 'た', 'か', 'な？'];

/** ゲーム全体の進行フェーズ */
export const PHASE = Object.freeze({
  START: 'start', // タイトル画面
  CHANTING: 'chanting', // 「お・せ・ん・べ…」と順番にぽんぽん跳ねている最中
  READY: 'ready', // 「な？」で止まった1枚が湯気を出して裏返し待ち
  FLIPPING: 'flipping', // タップで「ぱたん！」とくるっと裏返り中
  EATING: 'eating', // 8枚焼けて和皿に並び、タップでぱりぽり食べるタイム
  FINISHED: 'finished', // 全部食べて「ごちそうさま！」画面
});

/** 焼き上がりのおせんべい種類（通常4種 ＋ レア3種） */
export const SENBEI_TYPES = [
  { id: 'nori', name: 'のり せんべい', rare: false, weight: 22, crumbColor: '#b86824' },
  { id: 'shoyu', name: 'しょうゆ せんべい', rare: false, weight: 20, crumbColor: '#c97228' },
  { id: 'goma', name: 'ごま せんべい', rare: false, weight: 18, crumbColor: '#a67442' },
  { id: 'shio', name: 'しお せんべい', rare: false, weight: 16, crumbColor: '#e8d3a8' },
  { id: 'heart', name: 'ハート せんべい', rare: true, weight: 9, crumbColor: '#f294a8' },
  { id: 'zarame', name: 'ざらめ せんべい', rare: true, weight: 8, crumbColor: '#d98932' },
  { id: 'ebisen', name: 'えび せんべい', rare: true, weight: 7, crumbColor: '#f4a2ad' },
];

/**
 * 焼き上がったおせんべいの種類を抽選する。
 * 最後の1枚までにレアが1枚も出ていない場合は、レア確率を少し優遇してワクワク感を高める。
 */
export function pickSenbeiType(existingCrackers = [], rng = Math.random) {
  const doneList = existingCrackers.filter((c) => c.status === 'done' && c.type);
  const hasRareAlready = doneList.some((c) => c.type.rare);
  const isLastOne = doneList.length >= TOTAL_SENBEI - 1;

  const pool = SENBEI_TYPES.map((t) => ({
    ...t,
    effectiveWeight: !hasRareAlready && isLastOne && t.rare ? t.weight * 2.5 : t.weight,
  }));

  const totalWeight = pool.reduce((sum, t) => sum + t.effectiveWeight, 0);
  let r = rng() * totalWeight;
  for (const item of pool) {
    r -= item.effectiveWeight;
    if (r < 0) {
      const { effectiveWeight, ...clean } = item;
      return clean;
    }
  }
  return SENBEI_TYPES[0];
}

/**
 * わらべうた9音（「お・せ・ん・べ・や・け・た・か・な？」）で
 * 順番にぽんぽん光って跳ねるおせんべい ID の配列（長さ9）を作る。
 * - 生のおせんべいが2枚以上あるとき：生のおせんべいだけを順番にたどり、9音目でターゲットに止まる。
 * - 最後の1枚のとき：網全体の8枚を順番にぐるっとたどり、9音目でその最後の1枚に止まる。
 */
export function buildChantSequence(crackers, rng = Math.random) {
  const rawIds = crackers.filter((c) => c.status === 'raw').map((c) => c.id);
  if (rawIds.length === 0) return [];

  const steps = LYRICS.length;

  if (rawIds.length === 1) {
    const targetId = rawIds[0];
    return Array.from({ length: steps }, (_, step) => {
      const offset = steps - 1 - step;
      return ((targetId - offset) % TOTAL_SENBEI + TOTAL_SENBEI * 10) % TOTAL_SENBEI;
    });
  }

  const targetIdx = Math.floor(rng() * rawIds.length);
  const len = rawIds.length;
  return Array.from({ length: steps }, (_, step) => {
    const offset = steps - 1 - step;
    const idx = ((targetIdx - offset) % len + len * 10) % len;
    return rawIds[idx];
  });
}

/** 初期の8枚の生おせんべい配列を作る */
export function createInitialCrackers() {
  return Array.from({ length: TOTAL_SENBEI }, (_, id) => ({
    id,
    status: 'raw', // 'raw' | 'ready' | 'done'
    type: null,
    bites: 0, // EATING フェーズでかじった回数 (0 -> 1 -> 2 で完食)
  }));
}

/** タイミング設定（ms） */
export const TIMING = Object.freeze({
  CHANT_INTERVAL_MS: 420, // わらべうた1音ごとの間隔（テンポよく心地よい速さ）
  CHANT_LAST_ONE_INTERVAL_MS: 360, // 最後の1枚のときは少し軽快に
  START_DELAY_MS: 550, // 開始から歌い始めるまでの間
  FLIP_TO_NEXT_MS: 1050, // 「ぱたん！」と裏返ってから次の歌が始まるまでの間
  ALL_BAKED_TO_PLATE_MS: 1400, // 8枚目が焼けてから和皿へ移るまでの間
  PUNI_DURATION_MS: 850, // 「まだ だよ〜」吹き出しの表示時間
  LAST_BITE_TO_FINISH_MS: 750, // 最後の1口を食べてから「ごちそうさま！」が出るまでの間
});

/** 振動パターン（対応端末のみ） */
export const VIBRATION = Object.freeze({
  PUNI: 18,
  READY: 25,
  FLIP: [35, 25, 55],
  BITE: 28,
  FINISH: [50, 35, 50, 35, 110],
});

/** ゲームパークのトップ（dist/index.html からの相対パス） */
export const PARK_URL = '../../../index.html';
