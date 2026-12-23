import { forwardRef } from 'react';

/**
 * 色紙・貼り絵（コラージュ）風の「あおむし」「さなぎ」「ちょうちょ」「お花」。
 *
 * CaterpillarArt は mouthRef を受け取り、あおむしの「お口」の DOM 位置を直接計測できるようにしている。
 * これにより画面サイズや縦横が変わっても、食べ物を「口まで運んだか」の当たり判定が常に正確になる！
 */
export const CaterpillarArt = forwardRef(function CaterpillarArt(
  {
    segments = 4,
    bodyScale = 1,
    mouthOpen = false,
    isChewing = false,
    stomachache = false,
    mouthNear = false,
  },
  mouthRef,
) {
  // 食べるほど節が増え、むちむち太くなる（最大8節）
  const segCount = Math.max(3, Math.min(8, segments));
  const segColors = ['#65a30d', '#16a34a', '#84cc16', '#15803d', '#4d7c0f', '#22c55e', '#65a30d', '#16a34a'];

  // 後ろの節から順番に描き、一番手前（左側 x=82）に赤いお顔が来る構図
  const bodyNodes = Array.from({ length: segCount }, (_, idx) => {
    // idx=0 がしっぽ側、idx=segCount-1 が首元
    const rev = segCount - 1 - idx;
    const x = 114 + rev * 24;
    // 背中がふわっと弓なりに盛り上がるイモムシらしいカーブ
    const arch = Math.sin(((rev + 0.5) / segCount) * Math.PI) * 18;
    const y = 104 - arch;
    const rx = 18 * bodyScale;
    const ry = 24 * bodyScale;
    return { x, y, rx, ry, color: segColors[rev % segColors.length], rev };
  });

  const headX = 82;
  const headY = 98;
  const headR = 26 * Math.min(1.12, 0.88 + bodyScale * 0.14);

  return (
    <svg
      viewBox="15 24 310 132"
      className={`w-full h-full max-w-[440px] max-h-[210px] overflow-visible select-none ${
        stomachache ? 'animate-shiver' : isChewing ? 'animate-chew-bounce' : 'animate-caterpillar-breathe'
      }`}
      aria-hidden="true"
    >
      {/* 地面のやさしい影 */}
      <ellipse cx={105 + segCount * 11} cy="134" rx={48 + segCount * 11} ry="8" fill="#3f6212" opacity="0.16" />

      {/* 体の節（しっぽ側から首元へ重ね貼り） */}
      {bodyNodes.map((b, i) => (
        <g key={i}>
          {/* 小さな茶色の足 */}
          <ellipse cx={b.x - 4} cy={b.y + b.ry + 3} rx="4.5" ry="6.5" fill="#78350f" />
          <ellipse cx={b.x + 5} cy={b.y + b.ry + 2} rx="4" ry="6" fill="#92400e" />
          {/* 色紙の節 */}
          <ellipse
            cx={b.x}
            cy={b.y}
            rx={b.rx}
            ry={b.ry}
            fill={b.color}
            transform={`rotate(${(b.rev % 2 === 0 ? -6 : 6)} ${b.x} ${b.y})`}
          />
          {/* 貼り絵の色ムラハイライト */}
          <ellipse
            cx={b.x - b.rx * 0.22}
            cy={b.y - b.ry * 0.28}
            rx={b.rx * 0.48}
            ry={b.ry * 0.35}
            fill="#fde047"
            opacity="0.28"
          />
        </g>
      ))}

      {/* 触角（紫茶色の貼り絵） */}
      <path
        d={`M${headX - 10} ${headY - headR + 4} C${headX - 24} ${headY - headR - 24} ${headX - 14} ${headY - headR - 30} ${headX - 8} ${headY - headR - 22}`}
        fill="none"
        stroke="#6b21a8"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <path
        d={`M${headX + 8} ${headY - headR + 3} C${headX + 16} ${headY - headR - 24} ${headX + 26} ${headY - headR - 26} ${headX + 20} ${headY - headR - 17}`}
        fill="none"
        stroke="#6b21a8"
        strokeWidth="5.5"
        strokeLinecap="round"
      />

      {/* 食べ物を近づけたときに口の周りに光る「ここだよ！」ガイドリング */}
      {mouthOpen && (
        <circle
          cx={headX - 4}
          cy={headY + 10}
          r={mouthNear ? 38 : 32}
          fill={mouthNear ? '#bbf7d0' : '#fef08a'}
          fillOpacity={mouthNear ? 0.45 : 0.28}
          stroke={mouthNear ? '#16a34a' : '#f59e0b'}
          strokeWidth={mouthNear ? '3.5' : '2.5'}
          strokeDasharray="6 4"
        />
      )}

      {/* 赤い色紙のお顔 */}
      <ellipse cx={headX} cy={headY} rx={headR * 0.96} ry={headR * 1.06} fill="#dc2626" />
      <ellipse cx={headX - 6} cy={headY - 8} rx={headR * 0.5} ry={headR * 0.42} fill="#f97316" opacity="0.45" />

      {/* 大きな黄色と緑の目（おなかが痛いときは ＞ ＜ 目！） */}
      {stomachache ? (
        <g stroke="#fef08a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d={`M${headX - 18} ${headY - 9} L${headX - 8} ${headY - 4} L${headX - 18} ${headY + 1}`} />
          <path d={`M${headX + 12} ${headY - 9} L${headX + 2} ${headY - 4} L${headX + 12} ${headY + 1}`} />
          {/* 冷や汗 */}
          <path
            d={`M${headX + 26} ${headY - 18} C${headX + 26} ${headY - 18} ${headX + 33} ${headY - 8} ${headX + 33} ${headY - 4} A5.5 5.5 0 1 1 ${headX + 20} ${headY - 4} Z`}
            fill="#38bdf8"
            stroke="none"
          />
        </g>
      ) : (
        <g>
          <ellipse cx={headX - 11} cy={headY - 5} rx="7.5" ry="9" fill="#fde047" />
          <ellipse cx={headX - 11} cy={headY - 4} rx="4.5" ry="5.8" fill="#15803d" />
          <circle cx={headX - 12.5} cy={headY - 6.5} r="1.8" fill="#ffffff" />

          <ellipse cx={headX + 7} cy={headY - 5} rx="7.5" ry="9" fill="#fde047" />
          <ellipse cx={headX + 7} cy={headY - 4} rx="4.5" ry="5.8" fill="#15803d" />
          <circle cx={headX + 5.5} cy={headY - 6.5} r="1.8" fill="#ffffff" />
        </g>
      )}

      {/* お口（ドラッグ中は「あーん！」と大きく開く！）＋ 当たり判定計測用アンカー */}
      <circle ref={mouthRef} data-mouth="true" cx={headX - 3} cy={headY + 11} r="16" fill="transparent" />

      {mouthOpen ? (
        <g>
          {/* 「あーん！」と大きく開いた口 */}
          <ellipse
            cx={headX - 3}
            cy={headY + 12}
            rx={mouthNear ? 15 : 12.5}
            ry={mouthNear ? 14 : 11.5}
            fill="#450a0a"
            stroke="#fde047"
            strokeWidth="2"
          />
          <ellipse cx={headX - 3} cy={headY + 18} rx="7.5" ry="4.5" fill="#fb7185" />
        </g>
      ) : isChewing ? (
        <g>
          {/* もぐもぐ口＋ぷっくりほっぺ */}
          <circle cx={headX - 17} cy={headY + 8} r="5.5" fill="#fda4af" opacity="0.75" />
          <circle cx={headX + 12} cy={headY + 8} r="5.5" fill="#fda4af" opacity="0.75" />
          <ellipse cx={headX - 3} cy={headY + 12} rx="7" ry="4.5" fill="#7f1d1d" />
        </g>
      ) : stomachache ? (
        <path
          d={`M${headX - 11} ${headY + 14} Q${headX - 7} ${headY + 9} ${headX - 3} ${headY + 14} Q${headX + 1} ${headY + 19} ${headX + 5} ${headY + 14}`}
          fill="none"
          stroke="#fef08a"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ) : (
        <path
          d={`M${headX - 10} ${headY + 11} Q${headX - 3} ${headY + 18} ${headX + 5} ${headY + 11}`}
          fill="none"
          stroke="#fef08a"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
});

/** 茶色い貼り絵の「さなぎ（まゆ）」。トントン回数に応じてヒビと光が増える */
export function CocoonArt({ knocks = 0, hatching = false, className = 'w-44 h-52' }) {
  return (
    <svg viewBox="0 0 160 200" className={`overflow-visible select-none ${className}`} aria-hidden="true">
      {/* 枝 */}
      <path d="M10 24 Q80 34 150 18" stroke="#78350f" strokeWidth="10" strokeLinecap="round" fill="none" />
      <line x1="80" y1="28" x2="80" y2="46" stroke="#a16207" strokeWidth="5" />

      {/* 孵化時の後光 */}
      {hatching && <circle cx="80" cy="112" r="68" fill="#fef08a" opacity="0.7" className="animate-ping" />}

      {/* さなぎ本体（貼り絵の琥珀〜茶色の層） */}
      <path
        d="M80 42 C50 44 38 76 42 114 C46 150 64 178 80 184 C96 178 114 150 118 114 C122 76 110 44 80 42 Z"
        fill="#92400e"
      />
      <path d="M52 72 C64 62 96 62 108 72 C104 92 56 92 52 72 Z" fill="#b45309" opacity="0.7" />
      <path d="M48 104 C66 96 94 96 112 104 C108 124 52 124 48 104 Z" fill="#78350f" opacity="0.65" />
      <path d="M56 136 C70 130 90 130 104 136 C98 156 62 156 56 136 Z" fill="#d97706" opacity="0.45" />

      {/* トントンで入る光のヒビ */}
      {knocks >= 1 && (
        <path d="M80 74 L70 92 L84 106" fill="none" stroke="#fef08a" strokeWidth="3.5" strokeLinecap="round" />
      )}
      {knocks >= 2 && (
        <path d="M84 106 L72 126 L90 142 M70 92 L56 98" fill="none" stroke="#fde047" strokeWidth="4" strokeLinecap="round" />
      )}
    </svg>
  );
}

/** 色紙コラージュのカラフルな「ちょうちょ」 */
export function ButterflyArt({ palette, className = 'w-40 h-36' }) {
  const pal = palette ?? { primary: '#ef4444', secondary: '#f59e0b', accent: '#3b82f6', spot: '#10b981' };

  return (
    <svg viewBox="0 0 200 170" className={`overflow-visible select-none ${className}`} aria-hidden="true">
      {/* 左の羽（パタパタ羽ばたく） */}
      <g className="wing-left" style={{ transformOrigin: '100px 88px' }}>
        <path d="M98 82 C72 24 12 14 14 62 C16 96 56 102 98 90 Z" fill={pal.primary} />
        <path d="M98 92 C60 98 24 114 34 144 C44 164 82 148 98 104 Z" fill={pal.accent} />
        <ellipse cx="48" cy="58" rx="18" ry="14" fill={pal.secondary} opacity="0.88" />
        <circle cx="44" cy="56" r="7" fill={pal.spot} />
        <circle cx="56" cy="126" r="11" fill={pal.secondary} opacity="0.85" />
      </g>

      {/* 右の羽 */}
      <g className="wing-right" style={{ transformOrigin: '100px 88px' }}>
        <path d="M102 82 C128 24 188 14 186 62 C184 96 144 102 102 90 Z" fill={pal.primary} />
        <path d="M102 92 C140 98 176 114 166 144 C156 164 118 148 102 104 Z" fill={pal.accent} />
        <ellipse cx="152" cy="58" rx="18" ry="14" fill={pal.secondary} opacity="0.88" />
        <circle cx="156" cy="56" r="7" fill={pal.spot} />
        <circle cx="144" cy="126" r="11" fill={pal.secondary} opacity="0.85" />
      </g>

      {/* 胴体・赤いお顔・触角 */}
      <path d="M96 54 Q82 30 74 34 M104 54 Q118 30 126 34" fill="none" stroke="#581c87" strokeWidth="3.5" strokeLinecap="round" />
      <ellipse cx="100" cy="100" rx="8" ry="34" fill="#4d7c0f" />
      <circle cx="100" cy="60" r="11" fill="#dc2626" />
      <circle cx="96" cy="58" r="2.2" fill="#fde047" />
      <circle cx="104" cy="58" r="2.2" fill="#fde047" />
    </svg>
  );
}

const FLOWER_COLORS = ['#f472b6', '#fb923c', '#a78bfa', '#38bdf8', '#facc15'];

/** ちょうちょが飛んだ場所にポンッと咲く貼り絵のお花 */
export function CollageFlower({ colorIdx = 0, className = 'w-12 h-12' }) {
  const petal = FLOWER_COLORS[colorIdx % FLOWER_COLORS.length];
  return (
    <svg viewBox="0 0 64 64" className={`animate-pop-in select-none pointer-events-none ${className}`} aria-hidden="true">
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse
          key={deg}
          cx="32"
          cy="15"
          rx="9"
          ry="12"
          fill={petal}
          transform={`rotate(${deg} 32 32)`}
        />
      ))}
      <circle cx="32" cy="32" r="9" fill="#fde047" />
    </svg>
  );
}
