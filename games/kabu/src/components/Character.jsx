import grandpaImg from '../assets/grandpa.webp';
import grandmaImg from '../assets/grandma.webp';
import grandchildImg from '../assets/grandchild.webp';
import dogImg from '../assets/dog.webp';
import catImg from '../assets/cat.webp';
import mouseImg from '../assets/mouse.webp';

/**
 * 各キャラクターの画像と、ステージ SVG 内の配置サイズ（足元中央が (0, 0)）。
 * 左向きで前の仲間の腰やしっぽを掴む位置に手が届くように調整している。
 */
const CHARACTER_SPECS = {
  grandpa: { src: grandpaImg, x: -64, y: -138, width: 92, height: 146 },
  grandma: { src: grandmaImg, x: -62, y: -132, width: 92, height: 138 },
  grandchild: { src: grandchildImg, x: -52, y: -110, width: 72, height: 114 },
  dog: { src: dogImg, x: -46, y: -90, width: 64, height: 94 },
  cat: { src: catImg, x: -38, y: -73, width: 54, height: 76 },
  mouse: { src: mouseImg, x: -28, y: -52, width: 39, height: 54 },
};

/** ステージ内で使う仲間キャラクター（followStyle でドラッグにつられて傾く） */
export function StageCharacter({ id, x, groundY, followStyle, isJoining, isCheering }) {
  const spec = CHARACTER_SPECS[id];
  if (!spec) return null;

  const animClass = isCheering ? 'animate-cheer-jump' : isJoining ? 'animate-helper-join' : '';

  return (
    <g transform={`translate(${x}, ${groundY})`}>
      <g style={followStyle}>
        <g className={animClass}>
          <image
            href={spec.src}
            x={spec.x}
            y={spec.y}
            width={spec.width}
            height={spec.height}
            preserveAspectRatio="xMidYMax meet"
          />
        </g>
      </g>
    </g>
  );
}

/** 呼び出しカードや進捗バー用の単体キャラクターイラスト */
export function CharacterBadge({ id, className = 'w-14 h-14' }) {
  const spec = CHARACTER_SPECS[id];
  if (!spec) return null;

  return (
    <img
      src={spec.src}
      alt=""
      aria-hidden="true"
      draggable="false"
      className={`object-contain select-none pointer-events-none ${className}`}
    />
  );
}
