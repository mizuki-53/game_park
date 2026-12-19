/**
 * 色鉛筆・パステル絵本風のお天気マーク、お天気ジュース缶（5種類）、ピカピカコイン。
 * あたたかいココアブラウン（#6e503c）の輪郭線とパステルグラデーションで統一。
 */

const LINE = '#6e503c';

export function WeatherEmblem({ weatherId, className = 'w-8 h-8', svgProps = {} }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" {...svgProps}>
      {weatherId === 'sunny' && (
        <g>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="32"
              y1="6"
              x2="32"
              y2="13"
              stroke="#fb923c"
              strokeWidth="4.5"
              strokeLinecap="round"
              transform={`rotate(${deg} 32 32)`}
            />
          ))}
          <circle cx="32" cy="32" r="15" fill="#fde047" stroke={LINE} strokeWidth="3" />
          <circle cx="27" cy="30" r="1.8" fill={LINE} />
          <circle cx="37" cy="30" r="1.8" fill={LINE} />
          <path d="M28.5 35 Q32 38.5 35.5 35" fill="none" stroke={LINE} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="23.5" cy="34" r="2.8" fill="#fda4af" opacity="0.7" />
          <circle cx="40.5" cy="34" r="2.8" fill="#fda4af" opacity="0.7" />
        </g>
      )}

      {weatherId === 'cloudy' && (
        <g>
          <path
            d="M18 46 H47 C53 46 57 42 57 36.5 C57 31.5 53.5 27.5 48.5 27 C47.5 18.5 40 13 31.5 13 C23.5 13 17 18.5 15.5 26 C10.5 26.8 7 31 7 36.2 C7 41.8 11.8 46 18 46 Z"
            fill="#f1f5f9"
            stroke={LINE}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M18 42 H46" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" opacity="0.6" />
          <circle cx="27" cy="31" r="1.8" fill={LINE} />
          <circle cx="37" cy="31" r="1.8" fill={LINE} />
          <path d="M29 35.5 Q32 38 35 35.5" fill="none" stroke={LINE} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="23" cy="34.5" r="2.6" fill="#fda4af" opacity="0.6" />
          <circle cx="41" cy="34.5" r="2.6" fill="#fda4af" opacity="0.6" />
        </g>
      )}

      {weatherId === 'rainy' && (
        <g>
          {/* パステル傘と雨粒 */}
          <path
            d="M10 32 C10 18 20 11 32 11 C44 11 54 18 54 32 Z"
            fill="#60a5fa"
            stroke={LINE}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M24 32 C24 20 28 13 32 11 C36 13 40 20 40 32" fill="#93c5fd" stroke={LINE} strokeWidth="2.4" />
          <path d="M32 32 V47 C32 51 27 51 26 47" fill="none" stroke={LINE} strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="16" cy="45" r="2.6" fill="#38bdf8" />
          <circle cx="46" cy="43" r="2.6" fill="#38bdf8" />
          <circle cx="40" cy="52" r="2.4" fill="#38bdf8" />
        </g>
      )}

      {weatherId === 'snowy' && (
        <g>
          {/* パステル雪だるまと結晶 */}
          <circle cx="32" cy="43" r="13" fill="#ffffff" stroke={LINE} strokeWidth="3" />
          <circle cx="32" cy="24" r="9.5" fill="#ffffff" stroke={LINE} strokeWidth="3" />
          <path d="M23 32 Q32 36 41 32" fill="none" stroke="#f472b6" strokeWidth="5" strokeLinecap="round" />
          <circle cx="29" cy="22.5" r="1.6" fill={LINE} />
          <circle cx="35" cy="22.5" r="1.6" fill={LINE} />
          <circle cx="32" cy="25.5" r="1.8" fill="#fb923c" />
          <circle cx="13" cy="18" r="2.5" fill="#bae6fd" />
          <circle cx="51" cy="20" r="2.5" fill="#bae6fd" />
        </g>
      )}

      {weatherId === 'rainbow' && (
        <g>
          <path d="M10 46 A22 22 0 0 1 54 46" fill="none" stroke="#f472b6" strokeWidth="5" strokeLinecap="round" />
          <path d="M14.5 46 A17.5 17.5 0 0 1 49.5 46" fill="none" stroke="#facc15" strokeWidth="5" strokeLinecap="round" />
          <path d="M19 46 A13 13 0 0 1 45 46" fill="none" stroke="#4ade80" strokeWidth="5" strokeLinecap="round" />
          <path d="M23.5 46 A8.5 8.5 0 0 1 40.5 46" fill="none" stroke="#60a5fa" strokeWidth="5" strokeLinecap="round" />
          <circle cx="13" cy="47" r="6.5" fill="#ffffff" stroke={LINE} strokeWidth="2.4" />
          <circle cx="51" cy="47" r="6.5" fill="#ffffff" stroke={LINE} strokeWidth="2.4" />
        </g>
      )}
    </svg>
  );
}

const CAN_PALETTE = {
  sunny: { top: '#fed7aa', body: '#fb923c', stripe: '#fde047' },
  cloudy: { top: '#e2e8f0', body: '#94a3b8', stripe: '#cbd5e1' },
  rainy: { top: '#bae6fd', body: '#38bdf8', stripe: '#93c5fd' },
  snowy: { top: '#cffafe', body: '#22d3ee', stripe: '#a5f3fc' },
  rainbow: { top: '#fbcfe8', body: '#f472b6', stripe: '#fde047' },
};

/** ぷっくり色鉛筆パステル風のお天気ジュース缶 */
export function JuiceCanArt({ weatherId, className = 'w-14 h-20' }) {
  const pal = CAN_PALETTE[weatherId] ?? CAN_PALETTE.sunny;
  const isRainbow = weatherId === 'rainbow';

  return (
    <svg viewBox="0 0 84 116" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`can-grad-${weatherId}`} x1="0" y1="0" x2="1" y2="1">
          {isRainbow ? (
            <>
              <stop offset="0%" stopColor="#f9a8d4" />
              <stop offset="35%" stopColor="#fde047" />
              <stop offset="70%" stopColor="#6ee7b7" />
              <stop offset="100%" stopColor="#93c5fd" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor={pal.top} />
              <stop offset="55%" stopColor={pal.body} />
              <stop offset="100%" stopColor={pal.stripe} />
            </>
          )}
        </linearGradient>
      </defs>

      {/* 缶の下リム */}
      <ellipse cx="42" cy="103" rx="28" ry="7" fill="#cbd5e1" stroke={LINE} strokeWidth="3" />

      {/* 缶の胴体 */}
      <rect
        x="12"
        y="16"
        width="60"
        height="87"
        rx="14"
        fill={`url(#can-grad-${weatherId})`}
        stroke={LINE}
        strokeWidth="3.5"
      />

      {/* 真ん中のクリーム色ラベル帯 */}
      <rect x="14" y="34" width="56" height="50" rx="6" fill="#fffbeb" opacity="0.93" />
      <line x1="14" y1="34" x2="70" y2="34" stroke={LINE} strokeWidth="2.2" opacity="0.5" />
      <line x1="14" y1="84" x2="70" y2="84" stroke={LINE} strokeWidth="2.2" opacity="0.5" />

      {/* 左側のふんわり色鉛筆ハイライト */}
      <rect x="18" y="22" width="7" height="75" rx="3.5" fill="#ffffff" opacity="0.42" />

      {/* 缶の上蓋とプルタブ */}
      <ellipse cx="42" cy="17" rx="28" ry="7.5" fill="#e2e8f0" stroke={LINE} strokeWidth="3.2" />
      <ellipse cx="42" cy="17" rx="19" ry="4" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.6" />
      <circle cx="46" cy="17" r="3" fill="none" stroke="#64748b" strokeWidth="2" />

      {/* ラベル中央のお天気イラスト（SVG 属性で正確に中央配置） */}
      <WeatherEmblem
        weatherId={weatherId}
        className=""
        svgProps={{ x: 20, y: 37, width: 44, height: 44 }}
      />
    </svg>
  );
}

/** 自販機に入れるパステルゴールドのお天気コイン */
export function CoinArt({ className = 'w-14 h-14' }) {
  return (
    <svg viewBox="0 0 72 72" className={className} aria-hidden="true">
      <circle cx="36" cy="36" r="31" fill="#fde047" stroke={LINE} strokeWidth="3.5" />
      <circle cx="36" cy="36" r="24" fill="#fef08a" stroke="#d97706" strokeWidth="2.5" strokeDasharray="5 3" />
      {/* 中央の可愛い星マーク */}
      <path
        d="M36 18 L40.5 28.5 L52 29.8 L43.4 37.4 L45.8 48.8 L36 43 L26.2 48.8 L28.6 37.4 L20 29.8 L31.5 28.5 Z"
        fill="#fb923c"
        stroke={LINE}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M18 22 Q24 14 33 14" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.75" />
    </svg>
  );
}
