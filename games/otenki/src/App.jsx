import React, { useState, useEffect } from 'react';
import { Sun, Cloud, CloudRain, Snowflake, Play, Sparkles, XCircle } from 'lucide-react';

// 動物データの定義
const ANIMALS_DATA = [
  {
    id: 'camel',
    name: 'ラクダ',
    emoji: '🐫',
    request: 'あついくらいが ちょうどいい',
    answer: 'sunny',
    bg: 'from-orange-100 to-yellow-200',
    successMsg: 'わ〜い！ポカポカで うれしいな！',
  },
  {
    id: 'swan',
    name: 'しらとり',
    emoji: '🦢',
    request: 'ひにやけちゃ イヤだわ',
    answer: 'cloudy',
    bg: 'from-blue-50 to-blue-100',
    successMsg: 'くもってて 安心。ありがとう！',
  },
  {
    id: 'frog',
    name: 'かえる',
    emoji: '🐸',
    request: 'なんだかノドが かわくなあ',
    answer: 'rainy',
    bg: 'from-green-50 to-blue-200',
    successMsg: 'あめだ！おみずが おいしいケロ！',
  },
  {
    id: 'penguin',
    name: 'ペンギン',
    emoji: '🐧',
    request: 'ナンキョクが こいしいよ',
    answer: 'snowy',
    bg: 'from-slate-100 to-blue-50',
    successMsg: 'つめた〜い！ここが さいこうだね！',
  },
];

// ジュース缶のデザイン用データ
const WEATHER_INFO = [
  { id: 'sunny', icon: <Sun className="w-6 h-6 text-orange-500" />, color: 'bg-orange-400', label: 'はれ' },
  { id: 'cloudy', icon: <Cloud className="w-6 h-6 text-gray-500" />, color: 'bg-gray-400', label: 'くもり' },
  { id: 'rainy', icon: <CloudRain className="w-6 h-6 text-blue-600" />, color: 'bg-blue-400', label: 'あめ' },
  { id: 'snowy', icon: <Snowflake className="w-6 h-6 text-cyan-400" />, color: 'bg-cyan-400', label: 'ゆき' },
];

const WEATHER_BUTTONS = [
  { id: 'sunny', icon: <Sun className="w-10 h-10 text-orange-500" />, label: 'はれ', color: 'bg-orange-400', shadow: 'bg-orange-600' },
  { id: 'cloudy', icon: <Cloud className="w-10 h-10 text-gray-500" />, label: 'くもり', color: 'bg-gray-400', shadow: 'bg-gray-600' },
  { id: 'rainy', icon: <CloudRain className="w-10 h-10 text-blue-600" />, label: 'あめ', color: 'bg-blue-400', shadow: 'bg-blue-600' },
  { id: 'snowy', icon: <Snowflake className="w-10 h-10 text-cyan-400" />, label: 'ゆき', color: 'bg-cyan-400', shadow: 'bg-cyan-600' },
];

// ジュース缶コンポーネント（タイトル画面用）
const JuiceCan = ({ item }) => (
  <div className="flex flex-col items-center scale-90 sm:scale-100 transform hover:rotate-3 transition-transform">
    {/* 缶の本体 */}
    <div className={`relative w-12 h-20 ${item.color} rounded-lg border-x-2 border-white/30 shadow-md flex flex-col items-center overflow-hidden`}>
      {/* 缶のプルタブ部分（上部） */}
      <div className="w-full h-2 bg-gray-300 border-b border-black/10"></div>
      
      {/* ラベル部分 */}
      <div className="flex-1 w-full flex items-center justify-center relative">
        <div className="absolute inset-x-0 h-10 bg-white/90 flex items-center justify-center shadow-sm">
          {item.icon}
        </div>
      </div>

      {/* 缶の下部パーツ */}
      <div className="w-full h-1 bg-black/10"></div>
    </div>
  </div>
);

export default function App() {
  const [gameState, setGameState] = useState('title'); 
  const [animalQueue, setAnimalQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lastResult, setLastResult] = useState(null); 

  const startGame = () => {
    const shuffled = [...ANIMALS_DATA].sort(() => Math.random() - 0.5);
    setAnimalQueue(shuffled);
    setCurrentIndex(0);
    setGameState('playing');
    setLastResult(null);
  };

  const currentAnimal = animalQueue[currentIndex];

  const handleWeatherSelect = (weatherId) => {
    if (gameState !== 'playing' || lastResult === 'correct') return;

    if (weatherId === currentAnimal.answer) {
      setLastResult('correct');
      
      setTimeout(() => {
        if (currentIndex < animalQueue.length - 1) {
          setCurrentIndex(currentIndex + 1);
          setLastResult(null);
        } else {
          setGameState('clear');
        }
      }, 2500);
    } else {
      setLastResult('wrong');
      setTimeout(() => setLastResult(null), 1000);
    }
  };

  return (
    <div className="min-h-screen bg-orange-50 font-sans text-gray-800 flex flex-col items-center justify-center p-4">
      {/* 自動販売機の筐体 */}
      <div className="w-full max-w-sm bg-red-500 rounded-[2.5rem] p-3 shadow-[10px_15px_0_0_rgba(185,28,28,1)] border-x-8 border-t-8 border-red-600 relative overflow-hidden flex flex-col aspect-[9/16]">
        
        {/* 上部の看板 */}
        <div className="bg-red-700 rounded-xl py-2 px-2 mb-2 text-center border-b-4 border-red-800 shadow-inner shrink-0">
          <h1 className="text-white text-lg font-black tracking-widest drop-shadow-md">
            おてんき じどうはんばいき
          </h1>
        </div>

        {/* ディスプレイエリア */}
        <div className="flex-1 bg-white rounded-2xl border-4 border-gray-800 shadow-inner overflow-hidden relative flex flex-col min-h-0 max-h-[42%]">
          
          {gameState === 'title' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-blue-50 p-4 text-center overflow-hidden">
              
              {/* お天気ジュース缶リスト */}
              <div className="flex justify-center items-center gap-3 sm:gap-4 mb-12 w-full max-w-full px-2 overflow-hidden shrink-0">
                {WEATHER_INFO.map(item => (
                  <JuiceCan key={item.id} item={item} />
                ))}
              </div>

              <button 
                onClick={startGame}
                className="bg-yellow-400 hover:bg-yellow-500 text-red-600 font-black py-5 px-14 rounded-full text-3xl shadow-[0_8px_0_0_#d97706] active:translate-y-1 active:shadow-none transition-all shrink-0 transform hover:scale-105"
              >
                スタート
              </button>
            </div>
          )}

          {gameState === 'playing' && currentAnimal && (
            <div className={`absolute inset-0 flex flex-col bg-gradient-to-b ${currentAnimal.bg} transition-colors duration-1000`}>
              {/* ステータスバー */}
              <div className="p-1.5 flex justify-center items-center bg-white/30 shrink-0">
                <div className="flex space-x-1.5">
                  {animalQueue.map((a, i) => (
                    <div key={a.id} className={`w-3.5 h-3.5 rounded-full border border-black/10 ${i < currentIndex ? 'bg-green-500 shadow-inner' : i === currentIndex ? 'bg-yellow-400 animate-pulse border-white' : 'bg-gray-300'}`} />
                  ))}
                </div>
              </div>

              {/* 吹き出し */}
              <div className="px-3 py-2 flex items-center justify-center shrink-0">
                <div className="bg-white p-3 rounded-2xl shadow-md relative animate-fade-in border-2 border-gray-100 max-w-[90%]">
                  <p className="text-base font-bold text-center leading-relaxed">
                    {lastResult === 'correct' ? currentAnimal.successMsg : currentAnimal.request}
                  </p>
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white rotate-45 border-r-2 border-b-2 border-gray-100"></div>
                </div>
              </div>

              {/* キャラクター */}
              <div className="flex-1 flex items-center justify-center relative min-h-0">
                <div className={`text-8xl transition-all duration-500 ${lastResult === 'correct' ? 'scale-125 rotate-12' : ''}`}>
                  {currentAnimal.emoji}
                </div>
                {lastResult === 'correct' && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <Sparkles className="w-48 h-48 text-yellow-400 animate-ping opacity-60" />
                  </div>
                )}
                {lastResult === 'wrong' && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <XCircle className="w-32 h-32 text-red-500/40 animate-pulse" />
                  </div>
                )}
              </div>
            </div>
          )}

          {gameState === 'clear' && (
            <div className="absolute inset-0 flex flex-col items-center justify-evenly bg-gradient-to-b from-yellow-300 to-orange-400 p-2 text-center animate-fade-in">
              <h2 className="text-2xl font-black text-white drop-shadow-md leading-tight shrink-0">
                ぜんいん<br/>クリア！
              </h2>
              <p className="text-white font-bold opacity-90 text-xs shrink-0">みんな ニコニコ うれしいね！</p>
              
              <div className="flex space-x-1.5 bg-white/20 px-3 py-2 rounded-2xl backdrop-blur-sm shrink-0">
                {ANIMALS_DATA.map(a => <span key={a.id} className="text-2xl">{a.emoji}</span>)}
              </div>
              
              <button 
                onClick={startGame}
                className="bg-white text-orange-500 font-black py-2.5 px-8 rounded-full text-base shadow-lg active:scale-95 transition-all shrink-0"
              >
                もういっかい
              </button>
            </div>
          )}
        </div>

        {/* 操作パネル (自動販売機の下半分) */}
        <div className="mt-2 bg-gray-200 rounded-2xl p-3 border-4 border-gray-400 shadow-inner relative shrink-0">
          
          <div className="absolute right-3 top-1.5 flex flex-col items-center space-y-1.5 opacity-50">
            <div className="w-1 h-5 bg-gray-600 rounded-full"></div>
            <div className="w-2.5 h-2.5 bg-gray-400 rounded-full border-2 border-gray-500"></div>
          </div>

          <div className="text-center mb-2">
            <div className="inline-block bg-yellow-50 px-5 py-1 rounded-full border-2 border-yellow-200 shadow-inner min-w-[140px]">
              <span className="text-orange-500 font-black text-xs tracking-widest uppercase">
                {gameState === 'playing' ? 'どれにする？' : 'じゅんびOK！'}
              </span>
            </div>
          </div>

          {/* 4つのボタン */}
          <div className="grid grid-cols-2 gap-3">
            {WEATHER_BUTTONS.map((btn) => (
              <button
                key={btn.id}
                onClick={() => handleWeatherSelect(btn.id)}
                disabled={gameState !== 'playing' || lastResult === 'correct'}
                className={`
                  ${btn.color} relative h-20 rounded-2xl shadow-[0_6px_0_0_rgba(0,0,0,0.2)] 
                  active:shadow-none active:translate-y-[6px] transition-all flex flex-col items-center justify-center
                  disabled:opacity-50 group
                `}
              >
                <div className={`absolute inset-0 ${btn.shadow} opacity-0 group-active:opacity-20 transition-opacity`}></div>
                <div className="bg-white/90 p-1.5 rounded-xl mb-1 shadow-sm group-active:scale-95 transition-transform">
                  {btn.icon}
                </div>
                <span className="text-white font-black text-sm tracking-widest drop-shadow-md">
                  {btn.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* 取り出し口の装飾 */}
        <div className="mt-2 h-8 bg-gray-800 rounded-xl border-t-4 border-gray-900 shadow-inner flex items-center justify-center flex-none">
          <div className="w-1/2 h-1 bg-gray-700 rounded-full opacity-30"></div>
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
}