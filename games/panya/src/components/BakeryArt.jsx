import React from 'react';
import { BAKE_RESULT } from '../constants.js';
import {
  BREAD_IMAGES,
  CUSTOMER_IMAGES,
  PROP_IMAGES,
  TOPPING_IMAGES,
} from '../panyaAssets.js';

/**
 * 1枚の絵本ページのようなパン屋さん店内ステージ背景。
 * しっくい壁・青空の見える小窓・木製のパン棚・しましまのテントひさし・あたたかい木のカウンターを描く。
 */
export function BakeryBackdrop({ highlightGlow = false }) {
  return (
    <div className="absolute inset-0 pointer-events-none select-none overflow-hidden" aria-hidden="true">
      {/* あたたかいしっくいの壁グラデーション */}
      <div
        className={`absolute inset-0 transition-colors duration-500 ${
          highlightGlow
            ? 'bg-gradient-to-b from-[#fff3cc] via-[#fdf0d5] to-[#f2dec0]'
            : 'bg-gradient-to-b from-[#fdf6e7] via-[#faecd2] to-[#eed9b9]'
        }`}
      />

      {/* 店内の風景SVG（小窓・木棚・パンと小麦粉びんのシルエット・木のカウンター） */}
      <svg
        viewBox="0 0 800 500"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full"
      >
        {/* 左の陽だまり小窓 */}
        <g transform="translate(56, 62)" opacity="0.88">
          <rect x="0" y="0" width="128" height="142" rx="64" fill="#cfe9f7" stroke="#8c5e3c" strokeWidth="7" />
          {/* 空の雲とおひさま光 */}
          <circle cx="36" cy="44" r="16" fill="#fde68a" opacity="0.85" />
          <ellipse cx="82" cy="78" rx="28" ry="12" fill="#ffffff" opacity="0.9" />
          <ellipse cx="96" cy="73" rx="18" ry="11" fill="#ffffff" opacity="0.9" />
          {/* 窓格子 */}
          <line x1="64" y1="4" x2="64" y2="138" stroke="#8c5e3c" strokeWidth="5" />
          <line x1="4" y1="76" x2="124" y2="76" stroke="#8c5e3c" strokeWidth="5" />
          <rect x="-8" y="136" width="144" height="12" rx="5" fill="#a67249" stroke="#6e472f" strokeWidth="3" />
        </g>

        {/* 右奥の木製パン棚 */}
        <g transform="translate(555, 76)" opacity="0.72">
          {/* 上段の棚 */}
          <ellipse cx="44" cy="34" rx="24" ry="15" fill="#dead6a" stroke="#7d512d" strokeWidth="2.5" />
          <ellipse cx="96" cy="35" rx="26" ry="14" fill="#d49550" stroke="#7d512d" strokeWidth="2.5" />
          <rect x="142" y="10" width="28" height="38" rx="6" fill="#f7eedc" stroke="#7d512d" strokeWidth="2.5" />
          <rect x="146" y="4" width="20" height="7" rx="3" fill="#b87a4b" stroke="#7d512d" strokeWidth="2" />
          <rect x="8" y="46" width="184" height="10" rx="4" fill="#a87349" stroke="#6e472f" strokeWidth="2.5" />

          {/* 下段の棚 */}
          <path d="M26 106 C26 84, 72 84, 72 106 Z" fill="#cfa76e" stroke="#7d512d" strokeWidth="2.5" />
          <ellipse cx="112" cy="96" rx="22" ry="13" fill="#e2ae6c" stroke="#7d512d" strokeWidth="2.5" />
          <ellipse cx="154" cy="96" rx="20" ry="13" fill="#d69854" stroke="#7d512d" strokeWidth="2.5" />
          <rect x="8" y="106" width="184" height="10" rx="4" fill="#a87349" stroke="#6e472f" strokeWidth="2.5" />
        </g>

        {/* 手前のあたたかい木目カウンター台 */}
        <g transform="translate(0, 352)">
          <rect x="-20" y="0" width="840" height="180" fill="#d4a373" />
          <rect x="-20" y="0" width="840" height="16" fill="#e3b888" />
          <line x1="-20" y1="0" x2="820" y2="0" stroke="#6e472f" strokeWidth="4.5" />
          <line x1="-20" y1="16" x2="820" y2="16" stroke="#9c6a41" strokeWidth="2" opacity="0.55" />
          {/* やさしい木目ライン */}
          <path d="M40 58 Q180 50 340 60 T680 56" stroke="#b58050" strokeWidth="2.5" fill="none" opacity="0.45" />
          <path d="M90 106 Q280 96 470 108 T770 102" stroke="#b58050" strokeWidth="2.5" fill="none" opacity="0.4" />
        </g>
      </svg>

      {/* 上部のしましまテントひさし */}
      <div className="stage-awning absolute top-0 inset-x-0 h-4 sm:h-5 short:h-3.5 opacity-95" />
    </div>
  );
}

/**
 * 焼き加減やオーブン進捗（0〜100）に応じたパンのCSSフィルタを返す。
 * 生生地（白っぽくふんわり）→ もちもち → こんがり黄金色 → かりかり香ばしい色へ滑らかに変化！
 */
function getBreadFilter(bakeState, bakeProgress = null) {
  if (typeof bakeProgress === 'number') {
    const t = Math.max(0, Math.min(100, bakeProgress)) / 100;
    if (t < 0.65) {
      // 0.0 -> 0.65: 白っぽい生生地から、こんがり黄金色（本来の水彩イラスト色）へ
      const k = t / 0.65;
      const sat = (0.34 + k * 0.66).toFixed(2);
      const bri = (1.24 - k * 0.24).toFixed(2);
      const con = (0.84 + k * 0.16).toFixed(2);
      return `saturate(${sat}) brightness(${bri}) contrast(${con})`;
    }
    // 0.65 -> 1.0: こんがり黄金色から、さらに香ばしいかりかり色へ
    const k = (t - 0.65) / 0.35;
    const sat = (1.0 + k * 0.22).toFixed(2);
    const bri = (1.0 - k * 0.13).toFixed(2);
    const con = (1.0 + k * 0.08).toFixed(2);
    return `saturate(${sat}) brightness(${bri}) contrast(${con})`;
  }

  switch (bakeState) {
    case 'raw':
      return 'saturate(0.32) brightness(1.25) contrast(0.84)';
    case BAKE_RESULT.MOCHI:
      return 'saturate(0.76) brightness(1.09) contrast(0.95)';
    case BAKE_RESULT.CRISPY:
      return 'saturate(1.2) brightness(0.89) contrast(1.07)';
    case BAKE_RESULT.GOLDEN:
    default:
      return 'none';
  }
}

/**
 * かじり位置（右上から1口目、中央上から2口目）に入っているトッピングを判定して隠す
 */
function isToppingBitten(item, bites) {
  if (bites <= 0) return false;
  // 1口目: 右上 (x: 78%, y: 24%, 半径 ~33%)
  const d1 = Math.hypot(item.x - 78, item.y - 24);
  if (bites >= 1 && d1 < 31) return true;
  // 2口目: 左中央〜上 (x: 46%, y: 36%, 半径 ~37%)
  const d2 = Math.hypot(item.x - 46, item.y - 36);
  if (bites >= 2 && d2 < 35) return true;
  return false;
}

/**
 * 絵本風の水彩パンイラスト（トッピング重ね・リアルな歯型かじり跡SVGマスク対応）。
 * デコり画面・食べる画面・ショーケースのミニサムネイルすべてで共通利用できる。
 */
export function BreadGraphic({
  shape = 'maru',
  bakeState = BAKE_RESULT.GOLDEN,
  bakeProgress = null,
  toppings = [],
  bites = 0,
  maskId = 'bread-bite-mask',
  className = 'w-full h-full',
  toppingSizeClass = 'w-[22%] h-[22%]',
}) {
  const src = BREAD_IMAGES[shape] ?? BREAD_IMAGES.maru;
  const filterStyle = getBreadFilter(bakeState, bakeProgress);

  return (
    <div className={`relative select-none ${className}`}>
      {bites > 0 ? (
        <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible drop-shadow-md" aria-hidden="true">
          <defs>
            <mask id={maskId}>
              <rect x="-10" y="-10" width="120" height="120" fill="white" />
              {/* 1口目：右上からガブッとかじった3連の丸い歯型 */}
              {bites >= 1 && (
                <g fill="black">
                  <circle cx="80" cy="22" r="24" />
                  <circle cx="63" cy="14" r="18" />
                  <circle cx="89" cy="39" r="18" />
                </g>
              )}
              {/* 2口目：さらに大きくガブッとかじった歯型 */}
              {bites >= 2 && (
                <g fill="black">
                  <circle cx="46" cy="34" r="27" />
                  <circle cx="29" cy="23" r="19" />
                  <circle cx="64" cy="49" r="21" />
                </g>
              )}
            </mask>
          </defs>
          <image
            href={src}
            x="3"
            y="3"
            width="94"
            height="94"
            preserveAspectRatio="xMidYMid meet"
            style={{ filter: filterStyle }}
            mask={`url(#${maskId})`}
          />
        </svg>
      ) : (
        <img
          src={src}
          alt=""
          aria-hidden="true"
          draggable="false"
          style={{ filter: filterStyle }}
          className="w-full h-full object-contain drop-shadow-md pointer-events-none"
        />
      )}

      {/* パンの上に乗ったトッピング（ミニ表示・食べる画面用） */}
      {toppings.map((item) => {
        if (isToppingBitten(item, bites)) return null;
        const tSrc = TOPPING_IMAGES[item.type] ?? TOPPING_IMAGES.strawberry;
        return (
          <img
            key={item.id}
            src={tSrc}
            alt=""
            aria-hidden="true"
            draggable="false"
            className={`absolute object-contain pointer-events-none drop-shadow-sm ${toppingSizeClass}`}
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
              transform: `translate(-50%, -50%) rotate(${item.rot || 0}deg)`,
            }}
          />
        );
      })}
    </div>
  );
}

/** 単体トッピングイラスト */
export function ToppingGraphic({ type = 'strawberry', className = 'w-10 h-10' }) {
  const src = TOPPING_IMAGES[type] ?? TOPPING_IMAGES.strawberry;
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      draggable="false"
      className={`object-contain select-none pointer-events-none ${className}`}
    />
  );
}

/** どうぶつのお客さんイラスト */
export function CustomerGraphic({ customerId = 'usagi', mood = 'idle', className = 'w-full h-full' }) {
  const src = CUSTOMER_IMAGES[customerId] ?? CUSTOMER_IMAGES.usagi;
  const animClass =
    mood === 'happy'
      ? 'animate-cheer-jump'
      : mood === 'eating'
        ? 'animate-munch'
        : '';

  return (
    <div className={`relative select-none ${animClass} ${className}`}>
      <img
        src={src}
        alt=""
        aria-hidden="true"
        draggable="false"
        className="w-full h-full object-contain drop-shadow-lg pointer-events-none"
      />
    </div>
  );
}

/**
 * ボウルとパン生地の2レイヤー合成コンポーネント。
 * こねる回数に応じて生地がぷっくり大きく膨らみ、指のドラッグに合わせてむにゅ〜っと変形する！
 */
export function InteractiveDoughBowl({ kneadCount = 0, target = 5, deform }) {
  const ratio = Math.min(1, kneadCount / target);
  const baseScale = 0.72 + ratio * 0.34;
  const sx = baseScale * (deform?.squashX ?? 1);
  const sy = baseScale * (deform?.squashY ?? 1);
  const ox = deform?.ox ?? 0;
  const oy = deform?.oy ?? 0;
  const tilt = deform?.tilt ?? 0;

  return (
    <div className="relative w-full h-full flex items-center justify-center select-none pointer-events-none">
      {/* セージグリーンの陶器ボウル */}
      <img
        src={PROP_IMAGES.bowl}
        alt=""
        aria-hidden="true"
        draggable="false"
        className="w-[88%] h-[88%] object-contain drop-shadow-xl translate-y-3"
      />

      {/* ボウルの中でぷっくり膨らみ・指について動くパン生地 */}
      <img
        src={PROP_IMAGES.dough}
        alt=""
        aria-hidden="true"
        draggable="false"
        className="absolute w-[62%] h-[62%] object-contain drop-shadow-md"
        style={{
          top: '8%',
          transition: deform?.active
            ? 'transform 55ms ease-out'
            : 'transform 380ms cubic-bezier(0.34, 1.65, 0.64, 1)',
          transform: `translate(${ox}px, ${oy}px) rotate(${tilt}deg) scale(${sx}, ${sy})`,
        }}
      />
    </div>
  );
}
