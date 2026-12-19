/**
 * 8匹のお客さん動物を「カラフルな色鉛筆・パステル絵本風」で描画するコンポーネント。
 * mood ('normal' | 'happy' | 'hot' | 'cold' | 'wet' | 'puzzled') に応じて
 * 目の輝きや口元、汗・水滴・はてなマークなどのリアクションが変化する。
 */

const LINE = '#6e503c';

function EyesAndCheeks({ lx = -18, rx = 18, y = -12, cheekY = -2, cheekSpread = 27, mood = 'normal' }) {
  const isHappy = mood === 'happy';
  const isSquint = mood === 'hot' || mood === 'cold' || mood === 'wet';

  return (
    <g>
      {/* ふんわりパステルピンクのほっぺ */}
      <ellipse
        cx={-cheekSpread}
        cy={cheekY}
        rx="7.5"
        ry="5.5"
        fill={mood === 'hot' ? '#fb7185' : mood === 'cold' ? '#93c5fd' : '#fda4af'}
        opacity="0.72"
      />
      <ellipse
        cx={cheekSpread}
        cy={cheekY}
        rx="7.5"
        ry="5.5"
        fill={mood === 'hot' ? '#fb7185' : mood === 'cold' ? '#93c5fd' : '#fda4af'}
        opacity="0.72"
      />

      {isHappy ? (
        <>
          <path d={`M${lx - 6} ${y + 2} Q${lx} ${y - 7} ${lx + 6} ${y + 2}`} fill="none" stroke={LINE} strokeWidth="3.6" strokeLinecap="round" />
          <path d={`M${rx - 6} ${y + 2} Q${rx} ${y - 7} ${rx + 6} ${y + 2}`} fill="none" stroke={LINE} strokeWidth="3.6" strokeLinecap="round" />
        </>
      ) : isSquint ? (
        <>
          {/* ＞ ＜ のコミカル目 */}
          <path d={`M${lx - 5} ${y - 4} L${lx + 4} ${y} L${lx - 5} ${y + 4}`} fill="none" stroke={LINE} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M${rx + 5} ${y - 4} L${rx - 4} ${y} L${rx + 5} ${y + 4}`} fill="none" stroke={LINE} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : (
        <>
          {/* うるうる2点ハイライトの色鉛筆絵本アイ */}
          <circle cx={lx} cy={y} r="6.8" fill="#4a3326" />
          <circle cx={lx - 2} cy={y - 2.2} r="2.3" fill="#ffffff" />
          <circle cx={lx + 2.2} cy={y + 2} r="1.1" fill="#ffffff" />

          <circle cx={rx} cy={y} r="6.8" fill="#4a3326" />
          <circle cx={rx - 2} cy={y - 2.2} r="2.3" fill="#ffffff" />
          <circle cx={rx + 2.2} cy={y + 2} r="1.1" fill="#ffffff" />
        </>
      )}
    </g>
  );
}

function Mouth({ y = 0, mood = 'normal' }) {
  if (mood === 'happy') {
    return (
      <path
        d={`M-9 ${y - 1} Q0 ${y + 11} 9 ${y - 1} Z`}
        fill="#fb7185"
        stroke={LINE}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
    );
  }
  if (mood === 'hot' || mood === 'cold' || mood === 'wet') {
    return (
      <path
        d={`M-8 ${y + 3} Q-4 ${y - 2} 0 ${y + 3} Q4 ${y + 8} 8 ${y + 3}`}
        fill="none"
        stroke={LINE}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    );
  }
  if (mood === 'puzzled') {
    return <circle cx="2" cy={y + 2} r="3.4" fill="none" stroke={LINE} strokeWidth="2.8" />;
  }
  return (
    <path
      d={`M-7 ${y} Q0 ${y + 6} 7 ${y}`}
      fill="none"
      stroke={LINE}
      strokeWidth="3"
      strokeLinecap="round"
    />
  );
}

function ReactionMarks({ mood }) {
  if (mood === 'hot') {
    return (
      <g className="animate-bounce">
        {/* 汗マーク */}
        <path d="M52 -46 C52 -46 60 -34 60 -29 A8 8 0 1 1 44 -29 C44 -34 52 -46 52 -46 Z" fill="#38bdf8" stroke={LINE} strokeWidth="2.4" />
        <path d="M-52 -36 C-52 -36 -46 -27 -46 -23 A6 6 0 1 1 -58 -23 C-58 -27 -52 -36 -52 -36 Z" fill="#7dd3fc" stroke={LINE} strokeWidth="2.2" />
      </g>
    );
  }
  if (mood === 'cold') {
    return (
      <g>
        {/* ぶるぶる線と氷結晶 */}
        <path d="M-64 -26 L-58 -20 L-64 -14 L-58 -8" fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
        <path d="M64 -26 L58 -20 L64 -14 L58 -8" fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
        <circle cx="50" cy="-48" r="5" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />
      </g>
    );
  }
  if (mood === 'wet') {
    return (
      <g>
        <path d="M-44 -48 C-44 -48 -38 -38 -38 -34 A6 6 0 1 1 -50 -34 C-50 -38 -44 -48 -44 -48 Z" fill="#60a5fa" stroke={LINE} strokeWidth="2" />
        <path d="M46 -44 C46 -44 52 -34 52 -30 A6 6 0 1 1 40 -30 C40 -34 46 -44 46 -44 Z" fill="#60a5fa" stroke={LINE} strokeWidth="2" />
      </g>
    );
  }
  if (mood === 'puzzled') {
    return (
      <g>
        <text x="46" y="-40" fontSize="28" fontWeight="900" fill="#f59e0b" stroke={LINE} strokeWidth="1">
          ？
        </text>
      </g>
    );
  }
  return null;
}

function FrogArt({ mood }) {
  return (
    <g>
      {/* 後ろ足 */}
      <ellipse cx="-38" cy="48" rx="18" ry="11" fill="#a3e635" stroke={LINE} strokeWidth="3.2" />
      <ellipse cx="38" cy="48" rx="18" ry="11" fill="#a3e635" stroke={LINE} strokeWidth="3.2" />
      {/* ぷっくり胴体 */}
      <ellipse cx="0" cy="22" rx="44" ry="36" fill="#bef264" stroke={LINE} strokeWidth="3.5" />
      <ellipse cx="0" cy="27" rx="31" ry="25" fill="#fef9c3" />
      {/* 頭と目のふくらみ */}
      <circle cx="-21" cy="-32" r="16" fill="#bef264" stroke={LINE} strokeWidth="3.5" />
      <circle cx="21" cy="-32" r="16" fill="#bef264" stroke={LINE} strokeWidth="3.5" />
      <ellipse cx="0" cy="-14" rx="42" ry="28" fill="#bef264" stroke={LINE} strokeWidth="3.5" />
      <ellipse cx="0" cy="-4" rx="32" ry="15" fill="#fef9c3" />
      <EyesAndCheeks lx={-20} rx={20} y={-28} cheekY={-12} cheekSpread={30} mood={mood} />
      <Mouth y={-9} mood={mood} />
      {/* 葉っぱを持つ手 */}
      <path d="M-4 28 C-2 -2 24 -8 28 10 C24 28 6 32 -4 28 Z" fill="#86efac" stroke={LINE} strokeWidth="2.8" />
      <path d="M-4 28 L18 10" stroke={LINE} strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="-18" cy="22" rx="11" ry="7" fill="#a3e635" stroke={LINE} strokeWidth="3" />
      <ellipse cx="20" cy="24" rx="11" ry="7" fill="#a3e635" stroke={LINE} strokeWidth="3" />
    </g>
  );
}

function PenguinArt({ mood }) {
  return (
    <g>
      {/* 足 */}
      <ellipse cx="-18" cy="54" rx="13" ry="7" fill="#fbbf24" stroke={LINE} strokeWidth="3" />
      <ellipse cx="18" cy="54" rx="13" ry="7" fill="#fbbf24" stroke={LINE} strokeWidth="3" />
      {/* 翼（嬉しいときはパタパタ上向き） */}
      <ellipse
        cx="-42"
        cy={mood === 'happy' ? 4 : 18}
        rx="10"
        ry="22"
        transform={mood === 'happy' ? 'rotate(-38 -42 4)' : 'rotate(16 -42 18)'}
        fill="#7dd3fc"
        stroke={LINE}
        strokeWidth="3.2"
      />
      <ellipse
        cx="42"
        cy={mood === 'happy' ? 4 : 18}
        rx="10"
        ry="22"
        transform={mood === 'happy' ? 'rotate(38 42 4)' : 'rotate(-16 42 18)'}
        fill="#7dd3fc"
        stroke={LINE}
        strokeWidth="3.2"
      />
      {/* 胴体・頭 */}
      <ellipse cx="0" cy="10" rx="40" ry="46" fill="#93c5fd" stroke={LINE} strokeWidth="3.5" />
      <ellipse cx="0" cy="20" rx="28" ry="32" fill="#ffffff" />
      <circle cx="0" cy="-18" r="32" fill="#93c5fd" stroke={LINE} strokeWidth="3.5" />
      <ellipse cx="0" cy="-12" rx="25" ry="21" fill="#ffffff" />
      {/* マフラー */}
      <path d="M-28 4 Q0 14 28 4" fill="none" stroke="#f9a8d4" strokeWidth="10" strokeLinecap="round" />
      <path d="M-28 4 Q0 14 28 4" fill="none" stroke={LINE} strokeWidth="3" strokeLinecap="round" opacity="0.35" />
      <rect x="10" y="6" width="11" height="18" rx="4" fill="#f9a8d4" stroke={LINE} strokeWidth="2.8" />
      <EyesAndCheeks lx={-14} rx={14} y={-20} cheekY={-11} cheekSpread={21} mood={mood} />
      {/* くちばし */}
      <polygon points="-7,-12 7,-12 0,-3" fill="#fde047" stroke={LINE} strokeWidth="2.8" strokeLinejoin="round" />
    </g>
  );
}

function PolarBearArt({ mood }) {
  return (
    <g>
      {/* 丸みみ */}
      <circle cx="-26" cy="-42" r="12" fill="#fffbeb" stroke={LINE} strokeWidth="3.4" />
      <circle cx="-26" cy="-42" r="6" fill="#fde68a" opacity="0.6" />
      <circle cx="26" cy="-42" r="12" fill="#fffbeb" stroke={LINE} strokeWidth="3.4" />
      <circle cx="26" cy="-42" r="6" fill="#fde68a" opacity="0.6" />
      {/* 足・胴体 */}
      <ellipse cx="-20" cy="52" rx="14" ry="9" fill="#fffbeb" stroke={LINE} strokeWidth="3.2" />
      <ellipse cx="20" cy="52" rx="14" ry="9" fill="#fffbeb" stroke={LINE} strokeWidth="3.2" />
      <ellipse cx="0" cy="22" rx="38" ry="33" fill="#fffbeb" stroke={LINE} strokeWidth="3.5" />
      <ellipse cx="-38" cy={mood === 'happy' ? 4 : 20} rx="11" ry="16" fill="#fffbeb" stroke={LINE} strokeWidth="3.2" />
      <ellipse cx="38" cy={mood === 'happy' ? 4 : 20} rx="11" ry="16" fill="#fffbeb" stroke={LINE} strokeWidth="3.2" />
      {/* 水色スカーフ */}
      <path d="M-27 -1 Q0 9 27 -1" fill="none" stroke="#7dd3fc" strokeWidth="9" strokeLinecap="round" />
      {/* 頭 */}
      <ellipse cx="0" cy="-20" rx="34" ry="29" fill="#fffbeb" stroke={LINE} strokeWidth="3.5" />
      <ellipse cx="0" cy="-12" rx="13" ry="10" fill="#fef3c7" />
      <EyesAndCheeks lx={-15} rx={15} y={-24} cheekY={-14} cheekSpread={24} mood={mood} />
      <ellipse cx="0" cy="-16" rx="5.5" ry="4" fill={LINE} />
      <Mouth y={-8} mood={mood} />
    </g>
  );
}

function CamelArt({ mood }) {
  return (
    <g>
      {/* ふたこぶの背中 */}
      <path
        d="M-36 30 C-36 0 -16 0 -12 18 C-6 -2 18 -2 22 20 C26 32 32 46 24 52 L-32 52 Z"
        fill="#fcd34d"
        stroke={LINE}
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      {/* 足 */}
      <rect x="-26" y="42" width="12" height="16" rx="5" fill="#f59e0b" stroke={LINE} strokeWidth="3" />
      <rect x="8" y="42" width="12" height="16" rx="5" fill="#f59e0b" stroke={LINE} strokeWidth="3" />
      {/* 耳と頭 */}
      <ellipse cx="-26" cy="-34" rx="8" ry="11" fill="#fcd34d" stroke={LINE} strokeWidth="3.2" />
      <ellipse cx="26" cy="-34" rx="8" ry="11" fill="#fcd34d" stroke={LINE} strokeWidth="3.2" />
      <ellipse cx="0" cy="-18" rx="31" ry="27" fill="#fde68a" stroke={LINE} strokeWidth="3.5" />
      {/* ふわふわ前髪 */}
      <path d="M-12 -44 Q0 -54 12 -44 Q6 -36 -12 -44 Z" fill="#fbbf24" stroke={LINE} strokeWidth="2.8" />
      <ellipse cx="0" cy="-9" rx="16" ry="11" fill="#fef3c7" />
      <EyesAndCheeks lx={-14} rx={14} y={-22} cheekY={-11} cheekSpread={23} mood={mood} />
      <circle cx="-4" cy="-12" r="1.8" fill={LINE} />
      <circle cx="4" cy="-12" r="1.8" fill={LINE} />
      <Mouth y={-6} mood={mood} />
    </g>
  );
}

function TurtleArt({ mood }) {
  return (
    <g>
      {/* 甲羅 */}
      <ellipse cx="0" cy="20" rx="44" ry="34" fill="#6ee7b7" stroke={LINE} strokeWidth="3.5" />
      <ellipse cx="0" cy="22" rx="33" ry="24" fill="#a7f3d0" stroke="#10b981" strokeWidth="2.5" strokeDasharray="8 4" />
      {/* 足・手 */}
      <ellipse cx="-32" cy="48" rx="13" ry="8" fill="#bef264" stroke={LINE} strokeWidth="3.2" />
      <ellipse cx="32" cy="48" rx="13" ry="8" fill="#bef264" stroke={LINE} strokeWidth="3.2" />
      <ellipse cx="-42" cy={mood === 'happy' ? 10 : 22} rx="11" ry="8" fill="#bef264" stroke={LINE} strokeWidth="3.2" />
      <ellipse cx="42" cy={mood === 'happy' ? 10 : 22} rx="11" ry="8" fill="#bef264" stroke={LINE} strokeWidth="3.2" />
      {/* 丸い頭 */}
      <circle cx="0" cy="-20" r="27" fill="#d9f99d" stroke={LINE} strokeWidth="3.5" />
      <EyesAndCheeks lx={-13} rx={13} y={-23} cheekY={-13} cheekSpread={20} mood={mood} />
      <Mouth y={-11} mood={mood} />
    </g>
  );
}

function SwanArt({ mood }) {
  return (
    <g>
      {/* ふんわり白い体と羽根 */}
      <ellipse cx="0" cy="26" rx="42" ry="28" fill="#ffffff" stroke={LINE} strokeWidth="3.5" />
      <path d="M-38 22 Q-26 8 -12 24" fill="none" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />
      <path d="M38 22 Q26 8 12 24" fill="none" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />
      {/* 頭と小さな水色王冠 */}
      <polygon points="-11,-46 -5,-57 0,-48 5,-57 11,-46" fill="#bae6fd" stroke={LINE} strokeWidth="2.6" strokeLinejoin="round" />
      <circle cx="0" cy="-20" r="27" fill="#ffffff" stroke={LINE} strokeWidth="3.5" />
      <EyesAndCheeks lx={-13} rx={13} y={-22} cheekY={-12} cheekSpread={20} mood={mood} />
      {/* オレンジのくちばし */}
      <ellipse cx="0" cy="-11" rx="9" ry="5.5" fill="#fb923c" stroke={LINE} strokeWidth="2.8" />
    </g>
  );
}

function SheepArt({ mood }) {
  return (
    <g>
      {/* もこもこ羊毛ボディ */}
      {[
        [-28, 12, 18],
        [28, 12, 18],
        [-22, 36, 18],
        [22, 36, 18],
        [0, 40, 20],
        [0, 14, 24],
      ].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="#fffbeb" stroke={LINE} strokeWidth="3.2" />
      ))}
      <circle cx="0" cy="24" r="25" fill="#fffbeb" />
      {/* 足 */}
      <rect x="-19" y="45" width="10" height="13" rx="4" fill="#fed7aa" stroke={LINE} strokeWidth="2.8" />
      <rect x="9" y="45" width="10" height="13" rx="4" fill="#fed7aa" stroke={LINE} strokeWidth="2.8" />
      {/* たれ耳と顔 */}
      <ellipse cx="-32" cy="-18" rx="11" ry="7" transform="rotate(-20 -32 -18)" fill="#fed7aa" stroke={LINE} strokeWidth="3" />
      <ellipse cx="32" cy="-18" rx="11" ry="7" transform="rotate(20 32 -18)" fill="#fed7aa" stroke={LINE} strokeWidth="3" />
      <ellipse cx="0" cy="-18" rx="26" ry="23" fill="#ffedd5" stroke={LINE} strokeWidth="3.4" />
      {/* もこもこ頭頂毛 */}
      <circle cx="-10" cy="-40" r="10" fill="#fffbeb" stroke={LINE} strokeWidth="2.8" />
      <circle cx="10" cy="-40" r="10" fill="#fffbeb" stroke={LINE} strokeWidth="2.8" />
      <circle cx="0" cy="-43" r="11" fill="#fffbeb" stroke={LINE} strokeWidth="2.8" />
      <EyesAndCheeks lx={-12} rx={12} y={-20} cheekY={-10} cheekSpread={19} mood={mood} />
      <Mouth y={-9} mood={mood} />
    </g>
  );
}

function SnailArt({ mood }) {
  return (
    <g>
      {/* パステルラベンダーのうずまき殻 */}
      <circle cx="14" cy="14" r="32" fill="#e9d5ff" stroke={LINE} strokeWidth="3.5" />
      <path
        d="M14 14 m0 -18 a18 18 0 1 1 -14 7 a11 11 0 1 1 14 11"
        fill="none"
        stroke="#c084fc"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* ぷにぷにボディと頭 */}
      <path
        d="M-46 44 C-48 22 -38 -18 -18 -18 C-2 -18 2 14 8 32 C22 36 44 38 46 46 C46 52 -44 52 -46 44 Z"
        fill="#fef9c3"
        stroke={LINE}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* つの */}
      <line x1="-26" y1="-16" x2="-33" y2="-36" stroke={LINE} strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="-34" cy="-39" r="6" fill="#fbcfe8" stroke={LINE} strokeWidth="2.8" />
      <line x1="-10" y1="-16" x2="-5" y2="-36" stroke={LINE} strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="-4" cy="-39" r="6" fill="#fbcfe8" stroke={LINE} strokeWidth="2.8" />
      <EyesAndCheeks lx={-27} rx={-9} y={-4} cheekY={5} cheekSpread={15} mood={mood} />
      <g transform="translate(-18, 0)">
        <Mouth y={6} mood={mood} />
      </g>
    </g>
  );
}

const ANIMAL_BODY = {
  frog: FrogArt,
  penguin: PenguinArt,
  polar_bear: PolarBearArt,
  camel: CamelArt,
  turtle: TurtleArt,
  swan: SwanArt,
  sheep: SheepArt,
  snail: SnailArt,
};

export function AnimalArt({ animalId, mood = 'normal', className = 'w-36 h-36' }) {
  const Body = ANIMAL_BODY[animalId] ?? FrogArt;
  return (
    <svg viewBox="-72 -68 144 134" className={`overflow-visible select-none ${className}`} aria-hidden="true">
      <Body mood={mood} />
      <ReactionMarks mood={mood} />
    </svg>
  );
}
