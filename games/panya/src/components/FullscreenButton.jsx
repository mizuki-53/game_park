import { useEffect, useState } from 'react';

const fullscreenEnabled = () =>
  typeof document !== 'undefined' && Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled);

const currentFullscreenElement = () => document.fullscreenElement || document.webkitFullscreenElement || null;

/**
 * 全画面ボタン（Fullscreen API 対応ブラウザのみ表示）。
 * iPhone の Safari などは非対応のため、レイアウトを保つスペーサーを出す。
 */
export function FullscreenButton() {
  const [supported] = useState(fullscreenEnabled);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!supported) return undefined;
    const onChange = () => setIsFullscreen(Boolean(currentFullscreenElement()));
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('webkitfullscreenchange', onChange);
    };
  }, [supported]);

  if (!supported) return <div className="icon-button-spacer" aria-hidden="true" />;

  const toggle = async () => {
    try {
      if (currentFullscreenElement()) {
        await (document.exitFullscreen?.() ?? document.webkitExitFullscreen?.());
      } else {
        const el = document.documentElement;
        await (el.requestFullscreen?.() ?? el.webkitRequestFullscreen?.());
      }
    } catch {
      // 全画面にできなくてもゲームは続行
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isFullscreen ? 'ぜんがめんを やめる' : 'ぜんがめんに する'}
      className="icon-button shrink-0"
    >
      <svg
        viewBox="0 0 24 24"
        className="w-6 h-6 sm:w-7 sm:h-7"
        fill="none"
        stroke="#4a2d1b"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {isFullscreen ? (
          <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
        ) : (
          <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
        )}
      </svg>
    </button>
  );
}
