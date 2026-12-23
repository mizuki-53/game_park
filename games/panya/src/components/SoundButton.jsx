/** 効果音の オン／オフ 切り替えボタン */
export function SoundButton({ muted, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={!muted}
      aria-label={muted ? 'おとを だす' : 'おとを けす'}
      className={`icon-button shrink-0 ${muted ? 'opacity-65 bg-stone-100' : ''}`}
    >
      <span aria-hidden="true">{muted ? '🔇' : '🔊'}</span>
    </button>
  );
}
