import turnipImg from '../assets/turnip.webp';
import carrotImg from '../assets/carrot.webp';
import sweetPotatoImg from '../assets/sweet_potato.webp';
import daikonImg from '../assets/daikon.webp';
import goldenTurnipImg from '../assets/golden_turnip.webp';

const CROP_IMAGES = {
  turnip: turnipImg,
  carrot: carrotImg,
  sweet_potato: sweetPotatoImg,
  daikon: daikonImg,
  golden_turnip: goldenTurnipImg,
};

/**
 * 5種類の野菜（かぶ・にんじん・さつまいも・だいこん・きんのかぶ）を
 * ステージ SVG 内に描画する。
 * 原点 (0, 0) が「葉っぱの付け根〜野菜の肩あたり」に揃うよう配置。
 */
export function CropArtwork({ cropId, showSparkles = false }) {
  const src = CROP_IMAGES[cropId] ?? turnipImg;

  return (
    <g>
      <image
        href={src}
        x="-80"
        y="-116"
        width="160"
        height="256"
        preserveAspectRatio="xMidYMid meet"
      />
      {showSparkles && (
        <g className="animate-pulse">
          <path d="M-56,-20 L-52,-10 L-42,-6 L-52,-2 L-56,8 L-60,-2 L-70,-6 L-60,-10 Z" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />
          <path d="M56,-36 L59,-28 L67,-25 L59,-22 L56,-14 L53,-22 L45,-25 L53,-28 Z" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />
          <path d="M48,78 L51,84 L57,86 L51,88 L48,94 L45,88 L39,86 L45,84 Z" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />
        </g>
      )}
    </g>
  );
}

/** タイトル画面・おしまい画面・コレクション表示用の単体野菜イラスト */
export function CropMini({ cropId, className = 'w-16 h-20' }) {
  const src = CROP_IMAGES[cropId] ?? turnipImg;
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
