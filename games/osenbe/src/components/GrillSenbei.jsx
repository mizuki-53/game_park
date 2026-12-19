import { memo } from 'react';
import { LYRICS } from '../constants.js';
import { RAW_SENBEI_IMG, SENBEI_IMAGES } from '../senbeiAssets.js';

const SPARKLES = [
  { tx: '-38px', ty: '-34px', color: '#fbbf24' },
  { tx: '40px', ty: '-30px', color: '#fb923c' },
  { tx: '-44px', ty: '18px', color: '#f472b6' },
  { tx: '42px', ty: '22px', color: '#facc15' },
  { tx: '0px', ty: '-48px', color: '#fde047' },
  { tx: '0px', ty: '44px', color: '#34d399' },
];

/** 湯気アニメーション（焼き上がった1枚からふわ〜っと立ち上る） */
function SteamWisps() {
  return (
    <svg
      viewBox="0 0 80 50"
      className="absolute -top-5 left-1/2 -translate-x-1/2 w-3/4 h-1/2 pointer-events-none z-20 overflow-visible"
      aria-hidden="true"
    >
      <path
        d="M22 42 Q16 28 24 18 Q30 8 22 -2"
        fill="none"
        stroke="#ffffff"
        strokeWidth="4.5"
        strokeLinecap="round"
        opacity="0.85"
        className="animate-steam-1"
      />
      <path
        d="M40 44 Q47 28 38 16 Q32 6 41 -5"
        fill="none"
        stroke="#ffffff"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.9"
        className="animate-steam-2"
      />
      <path
        d="M58 42 Q52 28 60 18 Q66 8 58 -2"
        fill="none"
        stroke="#ffffff"
        strokeWidth="4.5"
        strokeLinecap="round"
        opacity="0.85"
        className="animate-steam-3"
      />
    </svg>
  );
}

/**
 * 焼き網の上のおせんべい1枚。
 * - わらべうたで指さされた瞬間：光ってぽんっと跳ねる
 * - 「な？」で止まった状態（ready）：湯気を出しながらぷるぷる誘う
 * - タップで裏返し（done）：3D フリップで「ぱたん！」とくるっと裏返って焼き色がつく
 * - まだ生（raw）を触ったとき：「まだ だよ〜」の吹き出し＋ぷにっと揺れる
 */
export const GrillSenbei = memo(function GrillSenbei({
  cracker,
  size,
  isHighlighted,
  chantStep,
  isJustFlipped,
  isPuni,
  puniTick,
  onTap,
}) {
  const { id, status, type } = cracker;
  const isReady = status === 'ready';
  const isDone = status === 'done';
  const isRawHop = isHighlighted && status === 'raw';
  const bakedImg = type ? SENBEI_IMAGES[type.id] : RAW_SENBEI_IMG;
  const currentLyric = chantStep >= 0 && chantStep < LYRICS.length ? LYRICS[chantStep] : '';

  const label = isReady
    ? 'やけた おせんべい（タップで ひっくりかえす）'
    : isDone
      ? type?.name ?? 'やけた おせんべい'
      : 'まだ なまの おせんべい';

  return (
    <button
      type="button"
      aria-label={label}
      data-status={status}
      data-senbei-id={id}
      style={{ width: size, height: size }}
      className="senbei-slot relative flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
      onPointerDown={(e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        onTap(id);
      }}
      onClick={(e) => {
        if (e.detail === 0) onTap(id);
      }}
    >
      {/* わらべうたで順番に光るリング */}
      {isRawHop && (
        <div
          key={`ring-${chantStep}`}
          className="absolute inset-0 rounded-full bg-amber-300/45 ring-4 ring-amber-300 animate-chant-ring pointer-events-none"
        />
      )}

      {/* 「な？」で止まった焼き上がりリング */}
      {isReady && (
        <div className="absolute -inset-1 rounded-full bg-orange-400/35 ring-4 ring-amber-300 animate-pulse pointer-events-none" />
      )}

      {/* ぽんっ・ぷにっ・ぱたんジャンプの外側ラッパー */}
      <div
        key={isPuni ? `puni-${puniTick}` : isRawHop ? `hop-${chantStep}` : status}
        className={`relative w-full h-full ${
          isJustFlipped
            ? 'animate-flip-jump'
            : isReady
              ? 'animate-ready-bounce'
              : isRawHop
                ? 'animate-chant-hop'
                : isPuni
                  ? 'animate-puni-squish'
                  : ''
        }`}
      >
        {/* 3D 裏返しカード（表＝生生地、裏＝こんがり焼き上がり） */}
        <div className={`senbei-flip-inner w-full h-full ${isDone ? 'is-flipped' : ''}`}>
          <div className="senbei-face senbei-face-front">
            <img
              src={RAW_SENBEI_IMG}
              alt=""
              draggable="false"
              className="w-full h-full object-contain drop-shadow-md select-none pointer-events-none"
            />
          </div>
          <div className="senbei-face senbei-face-back">
            <img
              src={bakedImg}
              alt=""
              draggable="false"
              className="w-full h-full object-contain drop-shadow-lg select-none pointer-events-none"
            />
          </div>
        </div>
      </div>

      {/* 焼き上がり待ちの湯気 */}
      {isReady && <SteamWisps />}

      {/* わらべうた指さし中の1音バッジ */}
      {(isRawHop || (isReady && isHighlighted)) && currentLyric && (
        <div
          key={`lyric-${chantStep}`}
          className="absolute -top-2 -right-1 z-30 bg-orange-500 text-white font-black text-xs sm:text-base px-2 py-0.5 rounded-full shadow-md border-2 border-white animate-pop-in pointer-events-none"
        >
          {currentLyric}
        </div>
      )}

      {/* 生のおせんべいを触ったときの「まだ だよ〜」吹き出し */}
      {isPuni && (
        <div
          key={`puni-msg-${puniTick}`}
          className="absolute -top-4 left-1/2 -translate-x-1/2 z-30 bg-white/95 border-2 border-amber-400 text-amber-800 font-black text-xs sm:text-sm px-2.5 py-0.5 rounded-full shadow-md whitespace-nowrap animate-pop-in pointer-events-none"
        >
          まだ だよ〜
        </div>
      )}

      {/* 「ぱたん！」と裏返った瞬間のキラキラ粒＆レアバッジ */}
      {isJustFlipped && (
        <>
          <div className="absolute inset-0 pointer-events-none z-30">
            {SPARKLES.map((sp, i) => (
              <span
                key={i}
                className="senbei-sparkle"
                style={{
                  backgroundColor: sp.color,
                  '--tx': sp.tx,
                  '--ty': sp.ty,
                }}
              />
            ))}
          </div>
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
            <span
              className={`inline-block font-black text-xs sm:text-sm px-2.5 py-0.5 rounded-full shadow-md border-2 border-white whitespace-nowrap animate-pop-in ${
                type?.rare ? 'bg-pink-500 text-white' : 'bg-orange-500 text-white'
              }`}
            >
              {type?.rare ? '★ レア！' : 'ぱたん！'}
            </span>
          </div>
        </>
      )}
    </button>
  );
});
