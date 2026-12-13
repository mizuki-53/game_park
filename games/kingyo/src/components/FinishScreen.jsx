export function FinishScreen({ onRestart }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-4 sm:p-6 bg-white/40">
      <div className="bg-white p-6 sm:p-10 short:p-5 rounded-[30px] shadow-xl border-4 border-pink-100 text-center flex flex-col short:flex-row items-center gap-4 sm:gap-6 animate-pop-in">
        <div>
          <h2 className="text-3xl sm:text-5xl font-black text-pink-600 mb-3 short:mb-1 whitespace-nowrap">おしまい！</h2>
          <p className="text-lg sm:text-2xl font-bold text-slate-500 whitespace-nowrap">じょうずに みつけたね</p>
        </div>
        <button
          type="button"
          onClick={onRestart}
          className="bg-slate-700 text-white px-10 py-4 short:px-7 short:py-3 rounded-full text-xl sm:text-2xl font-bold whitespace-nowrap active:scale-95 transition-transform"
        >
          もういっかい
        </button>
      </div>
    </div>
  );
}
