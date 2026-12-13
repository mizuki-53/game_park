import { memo } from 'react';
import { FISH_ASPECT } from '../constants.js';

/** ハズレのときに出る泡 */
function Bubbles() {
  return (
    <div className="absolute top-0 right-0 z-20 pointer-events-none">
      <div className="animate-bubble absolute bg-white border border-[#555] w-2 h-2 rounded-full" style={{ left: 0 }} />
      <div className="animate-bubble absolute bg-white border border-[#555] w-1.5 h-1.5 rounded-full" style={{ left: 15, animationDelay: '0.1s' }} />
      <div className="animate-bubble absolute bg-white border border-[#555] w-3 h-3 rounded-full" style={{ left: 8, animationDelay: '0.2s' }} />
    </div>
  );
}

/**
 * さかなの絵。width を指定すると高さは絵の比率（FISH_ASPECT）から決まる。
 * @param {object} props
 * @param {string} props.color
 * @param {number|string} props.width px 数値、または '100%' など
 * @param {boolean} [props.shaking] ハズレの揺れ
 * @param {number} [props.shakeKey] 変わるたびに揺れアニメを再生し直す
 * @param {boolean} [props.jumping] 正解のジャンプ
 */
export const Fish = memo(function Fish({ color, width, shaking = false, shakeKey = 0, jumping = false }) {
  // 数値なら比率から高さを計算、'100%' などの文字列なら親要素に合わせる
  const height = typeof width === 'number' ? width / FISH_ASPECT : '100%';
  const animation = jumping ? 'animate-goldfish-jump' : shaking ? 'animate-fish-shake' : '';

  return (
    <div className="relative pointer-events-none" style={{ width, height }}>
      {shaking && <Bubbles key={`b${shakeKey}`} />}
      <div key={`f${shakeKey}`} className={`w-full h-full ${animation}`}>
        {/* 魚本体の範囲（x:7〜95, y:40〜90）に合わせた viewBox */}
        <svg viewBox="-5 25 110 80" width="100%" height="100%" style={{ overflow: 'visible' }} aria-hidden="true">
          <g transform="translate(0, 30)">
            <path d="M10,35 Q10,10 50,10 Q90,10 90,35 Q90,60 50,60 Q10,60 10,35" fill={color} stroke="#333" strokeWidth="4" />
            <path d="M10,35 L-8,15 L-8,55 Z" fill={color} stroke="#333" strokeWidth="4" transform="translate(15, 0)" />
            <circle cx="75" cy="30" r="8" fill="white" stroke="#333" strokeWidth="3" />
            <circle cx="77" cy="30" r="4" fill="black" />
            <path d="M88,38 Q95,40 88,42" fill="none" stroke="#333" strokeWidth="3.5" />
          </g>
        </svg>
      </div>
    </div>
  );
});
