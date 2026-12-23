/**
 * 色紙・貼り絵（コラージュ）風の食べ物イラスト（全16種類）。
 * ハサミで切ったような味わいのある色面と、絵の具の筆ムラを思わせる重ね貼りパッチで表現。
 */

function AppleCollage() {
  return (
    <g>
      {/* 軸と葉っぱ */}
      <path d="M48 24 L52 10 L57 12 L52 25 Z" fill="#78350f" />
      <path d="M52 17 C62 8 76 10 74 20 C67 25 58 23 52 17 Z" fill="#16a34a" />
      <path d="M55 17 C62 12 70 13 71 18 Z" fill="#84cc16" opacity="0.65" />
      {/* りんご本体（貼り絵の赤＋朱色＋黄色の筆ムラパッチ） */}
      <path
        d="M50 26 C38 19 18 25 17 47 C16 70 31 87 46 86 C50 85 52 84 55 86 C70 88 84 69 83 46 C82 25 62 19 50 26 Z"
        fill="#dc2626"
      />
      <path d="M23 36 C28 24 43 24 46 34 C38 46 24 48 23 36 Z" fill="#f97316" opacity="0.55" />
      <path d="M56 32 C68 27 79 38 77 56 C71 64 59 50 56 32 Z" fill="#ef4444" opacity="0.6" />
      <path d="M25 54 C30 68 42 80 54 78 C43 84 26 74 25 54 Z" fill="#991b1b" opacity="0.4" />
      <path d="M28 33 L36 29 L38 37 L29 41 Z" fill="#fde047" opacity="0.38" />
    </g>
  );
}

function PearCollage() {
  return (
    <g>
      <path d="M49 18 L53 8 L57 10 L53 20 Z" fill="#713f12" />
      <path
        d="M50 18 C40 18 36 29 33 40 C28 52 20 60 23 74 C26 86 38 91 51 91 C65 91 77 85 78 72 C79 58 70 50 66 39 C62 28 59 18 50 18 Z"
        fill="#84cc16"
      />
      <path d="M36 28 C44 20 55 24 56 38 C48 45 35 40 36 28 Z" fill="#fde047" opacity="0.5" />
      <path d="M28 62 C36 52 56 56 64 70 C58 84 32 82 28 62 Z" fill="#a3e635" opacity="0.55" />
      <path d="M58 46 C70 54 76 68 71 81 C63 87 56 76 58 46 Z" fill="#4d7c0f" opacity="0.38" />
    </g>
  );
}

function PlumCollage() {
  return (
    <g>
      <path d="M50 22 L54 11 L58 13 L53 23 Z" fill="#581c87" />
      <path
        d="M50 21 C30 20 19 37 21 57 C23 77 36 88 51 87 C67 86 80 73 79 53 C78 33 67 21 50 21 Z"
        fill="#6d28d9"
      />
      <path d="M27 38 C34 26 51 26 54 38 C44 49 28 50 27 38 Z" fill="#a855f7" opacity="0.6" />
      <path d="M48 25 C52 44 51 68 46 85" stroke="#4c1d95" strokeWidth="3" fill="none" opacity="0.45" />
      <path d="M56 44 C70 42 76 60 69 75 C59 79 54 62 56 44 Z" fill="#3b0764" opacity="0.35" />
      <path d="M30 44 L39 39 L41 49 L31 52 Z" fill="#f472b6" opacity="0.35" />
    </g>
  );
}

function StrawberryCollage() {
  return (
    <g>
      {/* 本体 */}
      <path
        d="M50 24 C29 24 19 38 23 56 C27 73 41 88 50 89 C60 88 73 72 77 55 C81 37 70 24 50 24 Z"
        fill="#e11d48"
      />
      <path d="M27 38 C36 29 54 30 58 44 C46 54 29 51 27 38 Z" fill="#fb7185" opacity="0.5" />
      <path d="M48 56 C63 50 74 60 67 76 C56 84 45 72 48 56 Z" fill="#9f1239" opacity="0.35" />
      {/* 緑のヘタ（ギザギザ切り絵） */}
      <path
        d="M50 13 L54 21 L69 17 L61 27 L73 31 L56 31 L50 38 L43 31 L27 31 L38 26 L31 17 L46 21 Z"
        fill="#16a34a"
      />
      {/* つぶつぶ種 */}
      {[
        [36, 44], [50, 46], [64, 44],
        [32, 58], [45, 60], [58, 59], [68, 57],
        [41, 73], [54, 73], [49, 82],
      ].map(([cx, cy], i) => (
        <ellipse key={i} cx={cx} cy={cy} rx="2" ry="3" fill="#fef08a" />
      ))}
    </g>
  );
}

function OrangeCollage() {
  return (
    <g>
      <circle cx="50" cy="54" r="33" fill="#f97316" />
      <path d="M24 42 C32 25 56 23 66 35 C54 48 31 54 24 42 Z" fill="#fbbf24" opacity="0.55" />
      <path d="M36 66 C52 60 72 64 76 74 C64 86 42 86 36 66 Z" fill="#c2410c" opacity="0.38" />
      {/* ヘタと葉 */}
      <circle cx="50" cy="23" r="4.5" fill="#15803d" />
      <path d="M51 22 C60 13 72 15 70 23 C63 27 56 25 51 22 Z" fill="#22c55e" />
      {/* 果皮ドット */}
      {[
        [35, 48], [44, 40], [62, 46], [56, 62], [40, 68], [66, 60],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="1.6" fill="#ea580c" opacity="0.7" />
      ))}
    </g>
  );
}

function CakeCollage() {
  return (
    <g>
      {/* 三角チョコレートケーキ */}
      <polygon points="16,46 56,24 84,42 84,78 16,78" fill="#78350f" />
      <polygon points="16,46 56,24 84,42 52,54" fill="#451a03" />
      {/* クリームの層 */}
      <rect x="16" y="59" width="68" height="6" fill="#fde68a" />
      <rect x="16" y="70" width="68" height="8" fill="#92400e" />
      {/* 上の赤いさくらんぼ */}
      <path d="M52 25 Q58 12 66 13" stroke="#15803d" strokeWidth="2.5" fill="none" />
      <circle cx="51" cy="28" r="8" fill="#e11d48" />
      <circle cx="49" cy="25" r="2.5" fill="#fda4af" />
    </g>
  );
}

function IcecreamCollage() {
  return (
    <g>
      {/* コーン */}
      <polygon points="33,48 67,48 50,91" fill="#d97706" />
      <path d="M37 56 L63 56 M41 66 L59 66 M45 76 L55 76 M42 48 L54 80 M58 48 L46 80" stroke="#92400e" strokeWidth="2" opacity="0.55" />
      {/* ピンクのアイスクリーム */}
      <path d="M28 48 C25 28 36 16 50 16 C65 16 75 28 72 48 Z" fill="#f472b6" />
      <circle cx="33" cy="47" r="8" fill="#f472b6" />
      <circle cx="50" cy="48" r="8" fill="#f9a8d4" />
      <circle cx="67" cy="47" r="8" fill="#ec4899" />
      <path d="M36 26 C44 19 57 21 60 30 C50 36 37 34 36 26 Z" fill="#fbcfe8" opacity="0.6" />
    </g>
  );
}

function PickleCollage() {
  return (
    <g transform="rotate(-24 50 50)">
      <path
        d="M36 16 C27 18 25 80 37 85 C49 89 65 82 65 50 C65 21 48 13 36 16 Z"
        fill="#15803d"
      />
      <path d="M34 26 C42 20 55 28 54 52 C46 62 33 46 34 26 Z" fill="#4ade80" opacity="0.4" />
      {[
        [38, 30], [52, 34], [42, 48], [55, 54], [38, 66], [50, 72],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="2.8" fill="#14532d" opacity="0.65" />
      ))}
    </g>
  );
}

function CheeseCollage() {
  return (
    <g>
      <polygon points="15,52 60,22 86,44 86,76 15,76" fill="#facc15" />
      <polygon points="15,52 60,22 86,44 52,52" fill="#fde047" />
      {/* チーズの穴 */}
      <circle cx="34" cy="64" r="6.5" fill="#ca8a04" />
      <circle cx="58" cy="62" r="8" fill="#ca8a04" />
      <circle cx="74" cy="67" r="4.5" fill="#ca8a04" />
      <ellipse cx="54" cy="40" rx="7" ry="4" fill="#eab308" />
    </g>
  );
}

function SalamiCollage() {
  return (
    <g>
      {/* サラミの塊と斜めスライス断面 */}
      <rect x="20" y="34" width="54" height="36" rx="18" fill="#991b1b" transform="rotate(-14 47 52)" />
      <ellipse cx="64" cy="54" rx="17" ry="21" fill="#e11d48" stroke="#fef2f2" strokeWidth="2.5" />
      {[
        [59, 46], [68, 48], [62, 57], [70, 60], [58, 64],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="2.6" fill="#ffe4e6" />
      ))}
    </g>
  );
}

function LollipopCollage() {
  return (
    <g>
      {/* 棒 */}
      <rect x="47" y="54" width="6" height="38" rx="3" fill="#e2e8f0" />
      {/* カラフルうずまきキャンディ */}
      <circle cx="50" cy="38" r="26" fill="#ec4899" />
      <path d="M50 38 L50 12 A26 26 0 0 1 74 28 Z" fill="#facc15" />
      <path d="M50 38 L74 48 A26 26 0 0 1 50 64 Z" fill="#3b82f6" />
      <path d="M50 38 L26 48 A26 26 0 0 1 26 28 Z" fill="#10b981" />
      <circle cx="50" cy="38" r="10" fill="#fde047" />
      <circle cx="50" cy="38" r="4.5" fill="#ffffff" />
    </g>
  );
}

function PieCollage() {
  return (
    <g>
      {/* さくらんぼパイ */}
      <polygon points="16,58 54,22 86,46 76,78 16,74" fill="#d97706" />
      {/* 赤いチェリーフィリング */}
      <polygon points="18,58 74,56 72,74 18,71" fill="#be123c" />
      <circle cx="34" cy="64" r="5" fill="#f43f5e" />
      <circle cx="50" cy="64" r="5" fill="#f43f5e" />
      <circle cx="64" cy="64" r="4.5" fill="#f43f5e" />
      {/* パイ生地の網目と耳 */}
      <path d="M52 22 C62 18 88 36 86 47" stroke="#b45309" strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M34 42 L72 48 M44 32 L64 54 M28 50 L58 30" stroke="#fef3c7" strokeWidth="3.5" strokeLinecap="round" opacity="0.8" />
    </g>
  );
}

function SausageCollage() {
  return (
    <g transform="rotate(-18 50 52)">
      {/* 両端の結び目 */}
      <polygon points="14,52 6,45 6,59" fill="#9a3412" />
      <polygon points="86,52 94,45 94,59" fill="#9a3412" />
      <path d="M14 40 C34 32 66 32 86 40 C90 48 90 58 86 64 C66 58 34 58 14 64 C10 58 10 48 14 40 Z" fill="#c2410c" />
      <path d="M22 41 C40 36 62 36 78 41 C64 46 38 46 22 41 Z" fill="#fb923c" opacity="0.6" />
    </g>
  );
}

function CupcakeCollage() {
  return (
    <g>
      {/* カップ */}
      <polygon points="26,54 74,54 66,86 34,86" fill="#38bdf8" />
      <line x1="36" y1="54" x2="40" y2="86" stroke="#0284c7" strokeWidth="2.5" opacity="0.5" />
      <line x1="50" y1="54" x2="50" y2="86" stroke="#0284c7" strokeWidth="2.5" opacity="0.5" />
      <line x1="64" y1="54" x2="60" y2="86" stroke="#0284c7" strokeWidth="2.5" opacity="0.5" />
      {/* ふわふわピンククリーム */}
      <path d="M22 54 C18 38 30 28 50 28 C70 28 82 38 78 54 Z" fill="#f472b6" />
      <path d="M32 34 C34 20 66 20 68 34 Z" fill="#f9a8d4" />
      {/* カラフルチョコスプレー */}
      <rect x="36" y="40" width="6" height="2.5" rx="1" fill="#fde047" transform="rotate(-20 36 40)" />
      <rect x="56" y="38" width="6" height="2.5" rx="1" fill="#4ade80" transform="rotate(25 56 38)" />
      <rect x="46" y="46" width="6" height="2.5" rx="1" fill="#60a5fa" />
      <circle cx="50" cy="20" r="6" fill="#e11d48" />
    </g>
  );
}

function WatermelonCollage() {
  return (
    <g>
      {/* 緑の皮 */}
      <path d="M14 62 A38 38 0 0 0 86 62 L82 54 A32 32 0 0 1 18 54 Z" fill="#15803d" />
      {/* 赤い果肉（三角カット） */}
      <polygon points="18,56 50,16 82,56" fill="#ef4444" />
      <polygon points="32,52 50,22 65,52" fill="#fb7185" opacity="0.4" />
      {/* 黒い種 */}
      {[
        [50, 32], [41, 44], [59, 44], [33, 53], [50, 52], [67, 53],
      ].map(([cx, cy], i) => (
        <ellipse key={i} cx={cx} cy={cy} rx="2" ry="3.2" fill="#1e293b" />
      ))}
    </g>
  );
}

function LeafCollage() {
  return (
    <g>
      {/* みどりの大きな葉っぱ（貼り絵の濃淡グリーン） */}
      <path d="M14 78 Q24 68 30 62" stroke="#15803d" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path
        d="M26 65 C18 40 34 16 64 14 C82 13 88 28 84 46 C78 68 52 80 26 65 Z"
        fill="#22c55e"
      />
      <path d="M32 48 C34 26 56 17 76 20 C68 38 46 54 32 48 Z" fill="#84cc16" opacity="0.6" />
      <path d="M44 66 C64 64 80 50 82 32 C84 54 66 74 44 66 Z" fill="#15803d" opacity="0.45" />
      {/* 葉脈 */}
      <path d="M27 64 Q54 42 79 21 M44 50 L41 34 M57 40 L56 25 M52 54 L67 52" stroke="#dcfce7" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.7" />
    </g>
  );
}

const FOOD_MAP = {
  apple: AppleCollage,
  pear: PearCollage,
  plum: PlumCollage,
  strawberry: StrawberryCollage,
  orange: OrangeCollage,
  cake: CakeCollage,
  icecream: IcecreamCollage,
  pickle: PickleCollage,
  cheese: CheeseCollage,
  salami: SalamiCollage,
  lollipop: LollipopCollage,
  pie: PieCollage,
  sausage: SausageCollage,
  cupcake: CupcakeCollage,
  watermelon: WatermelonCollage,
  leaf: LeafCollage,
};

export function CollageFoodArt({ foodId, className = 'w-16 h-16' }) {
  const Art = FOOD_MAP[foodId] ?? AppleCollage;
  return (
    <svg viewBox="0 0 100 100" className={`drop-shadow-md select-none pointer-events-none ${className}`} aria-hidden="true">
      <Art />
    </svg>
  );
}
