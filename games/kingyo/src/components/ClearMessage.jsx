/** 正解後の「いた いた！」メッセージ（タップで次へ進める） */
export function ClearMessage() {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none">
      <div className="flex flex-col items-center gap-2 animate-pop-in">
        <div className="bg-white/95 px-8 sm:px-12 py-4 sm:py-6 rounded-full shadow-2xl border-4 sm:border-[8px] border-pink-400">
          <span className="text-3xl sm:text-5xl font-black text-pink-500 tracking-tighter whitespace-nowrap">いた いた！</span>
        </div>
        <span className="text-sm sm:text-lg font-bold text-pink-400 bg-white/80 px-3 py-0.5 rounded-full">タップで つぎへ</span>
      </div>
    </div>
  );
}
