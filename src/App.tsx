/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Timer, Trophy, RefreshCw, Info, CheckCircle2, XCircle, Languages } from 'lucide-react';

// --- Types ---
interface Color {
  h: number;
  s: number;
  l: number;
}

type Language = 'en' | 'zh';

interface GameState {
  score: number;
  level: number;
  timeLeft: number;
  isPlaying: boolean;
  isGameOver: boolean;
  gridSize: number;
  baseColor: Color;
  targetColor: Color;
  targetIndex: number;
  lastResult: 'correct' | 'wrong' | null;
  language: Language;
}

// --- Translations ---
const translations = {
  en: {
    title: "ChromaVision",
    subtitle: "Art Student Precision Challenge",
    scoreLabel: "Total Score",
    levelLabel: "Level",
    timeLabel: "Time",
    gridLabel: "Grid",
    readyTitle: "Ready to Test?",
    readyDesc: "Identify the block with a slightly different shade. The difference becomes more subtle as you progress.",
    startBtn: "Start Challenge",
    gameOverTitle: "Time's Up!",
    gameOverDesc: "You reached Level {level} with exceptional color perception.",
    tryAgainBtn: "Try Again",
    correctMsg: "Precision Match!",
    wrongMsg: "Deviation Detected (-3s)",
    analysisTitle: "Color Analysis",
    baseShade: "Base Shade",
    targetVariant: "Target Variant",
    sensitivityLabel: "Sensitivity Threshold",
    units: "units",
    proTipsTitle: "Pro Tips",
    tip1: "Relax your eyes to detect 'shimmering' or 'vibrating' blocks.",
    tip2: "Look for shifts in temperature (Hue) or depth (Lightness).",
    tip3: "Speed is key, but wrong guesses penalize your time.",
    footer: "ChromaVision v1.0 • Built for Visual Artists"
  },
  zh: {
    title: "色彩视界",
    subtitle: "艺术生色彩敏感度挑战",
    scoreLabel: "累计得分",
    levelLabel: "当前等级",
    timeLabel: "剩余时间",
    gridLabel: "网格大小",
    readyTitle: "准备好挑战了吗？",
    readyDesc: "在色块矩阵中找出那个颜色稍有不同的色块。随着等级提升，差异会越来越细微。",
    startBtn: "开始挑战",
    gameOverTitle: "时间到！",
    gameOverDesc: "你在等级 {level} 展现了卓越的色彩感知力。",
    tryAgainBtn: "再试一次",
    correctMsg: "精准匹配！",
    wrongMsg: "检测到偏差 (-3s)",
    analysisTitle: "色彩分析",
    baseShade: "基础色调",
    targetVariant: "目标变体",
    sensitivityLabel: "敏感度阈值",
    units: "单位",
    proTipsTitle: "专业技巧",
    tip1: "放松眼部肌肉，寻找产生“闪烁”或“震动”感的色块。",
    tip2: "留意色相（Hue）的冷暖偏移或明度（Lightness）的深浅变化。",
    tip3: "速度至关重要，但错误的点击会扣除你的时间。",
    footer: "色彩视界 v1.0 • 为视觉艺术家打造"
  }
};

// --- Constants ---
const INITIAL_TIME = 30;
const GRID_SIZE = 5;

// --- Helper Functions ---
const generateRandomColor = (): Color => ({
  h: Math.floor(Math.random() * 360),
  s: 40 + Math.floor(Math.random() * 40),
  l: 40 + Math.floor(Math.random() * 30),
});

const getTargetColor = (base: Color, level: number): Color => {
  const diff = Math.max(1, 25 - Math.floor(level / 2));
  const choice = Math.random();
  if (choice < 0.33) {
    return { ...base, h: (base.h + diff) % 360 };
  } else if (choice < 0.66) {
    return { ...base, s: Math.min(100, Math.max(0, base.s + (Math.random() > 0.5 ? diff : -diff))) };
  } else {
    return { ...base, l: Math.min(100, Math.max(0, base.l + (Math.random() > 0.5 ? diff : -diff))) };
  }
};

const colorToCss = (c: Color) => `hsl(${c.h}, ${c.s}%, ${c.l}%)`;

export default function App() {
  const [state, setState] = useState<GameState>({
    score: 0,
    level: 1,
    timeLeft: INITIAL_TIME,
    isPlaying: false,
    isGameOver: false,
    gridSize: GRID_SIZE,
    baseColor: { h: 0, s: 0, l: 0 },
    targetColor: { h: 0, s: 0, l: 0 },
    targetIndex: -1,
    lastResult: null,
    language: 'zh',
  });

  const t = translations[state.language];
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const toggleLanguage = () => {
    setState(prev => ({ ...prev, language: prev.language === 'en' ? 'zh' : 'en' }));
  };

  const startNewRound = useCallback((currentLevel: number, currentScore: number) => {
    const base = generateRandomColor();
    const target = getTargetColor(base, currentLevel);
    const index = Math.floor(Math.random() * (GRID_SIZE * GRID_SIZE));
    
    setState(prev => ({
      ...prev,
      baseColor: base,
      targetColor: target,
      targetIndex: index,
      level: currentLevel,
      score: currentScore,
      isPlaying: true,
      isGameOver: false,
    }));
  }, []);

  const startGame = () => {
    setState(prev => ({ ...prev, timeLeft: INITIAL_TIME, score: 0, level: 1, lastResult: null }));
    startNewRound(1, 0);
  };

  const handleBlockClick = (index: number) => {
    if (!state.isPlaying || state.isGameOver) return;

    if (index === state.targetIndex) {
      const newScore = state.score + 1;
      const newLevel = state.level + 1;
      setState(prev => ({ ...prev, lastResult: 'correct' }));
      setState(prev => ({ ...prev, timeLeft: Math.min(INITIAL_TIME, prev.timeLeft + 2) }));
      startNewRound(newLevel, newScore);
    } else {
      setState(prev => ({ ...prev, lastResult: 'wrong', timeLeft: Math.max(0, prev.timeLeft - 3) }));
    }
  };

  useEffect(() => {
    if (state.isPlaying && state.timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setState(prev => {
          if (prev.timeLeft <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            return { ...prev, timeLeft: 0, isPlaying: false, isGameOver: true };
          }
          return { ...prev, timeLeft: prev.timeLeft - 1 };
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [state.isPlaying]);

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#1A1A1A] font-sans selection:bg-indigo-100 p-4 md:p-8 flex flex-col items-center">
      {/* Language Switcher */}
      <div className="w-full max-w-2xl flex justify-end mb-4">
        <button 
          onClick={toggleLanguage}
          className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-full border border-black/5 shadow-sm text-xs font-bold hover:bg-zinc-50 transition-colors"
        >
          <Languages size={14} />
          {state.language === 'en' ? '中文' : 'English'}
        </button>
      </div>

      {/* Header Section */}
      <header className="w-full max-w-2xl mb-8 flex flex-col gap-4">
        <div className="flex justify-between items-end border-b border-black/10 pb-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight uppercase italic font-serif">{t.title}</h1>
            <p className="text-xs text-black/50 font-mono uppercase tracking-widest">{t.subtitle}</p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 justify-end text-indigo-600">
              <Trophy size={16} />
              <span className="font-mono font-bold text-xl">{state.score}</span>
            </div>
            <p className="text-[10px] text-black/40 uppercase font-bold">{t.scoreLabel}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white p-3 rounded-2xl shadow-sm border border-black/5 flex flex-col items-center">
            <span className="text-[10px] text-black/40 uppercase font-bold mb-1">{t.levelLabel}</span>
            <span className="text-xl font-mono font-bold">{state.level}</span>
          </div>
          <div className={`p-3 rounded-2xl shadow-sm border transition-colors flex flex-col items-center ${state.timeLeft < 10 ? 'bg-red-50 border-red-100 text-red-600' : 'bg-white border-black/5'}`}>
            <span className="text-[10px] opacity-60 uppercase font-bold mb-1 flex items-center gap-1">
              <Timer size={10} /> {t.timeLabel}
            </span>
            <span className="text-xl font-mono font-bold">{state.timeLeft}s</span>
          </div>
          <div className="bg-white p-3 rounded-2xl shadow-sm border border-black/5 flex flex-col items-center">
            <span className="text-[10px] text-black/40 uppercase font-bold mb-1">{t.gridLabel}</span>
            <span className="text-xl font-mono font-bold">{GRID_SIZE}x{GRID_SIZE}</span>
          </div>
        </div>
      </header>

      {/* Main Game Area */}
      <main className="relative w-full max-w-md aspect-square mb-8">
        {!state.isPlaying && !state.isGameOver ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white rounded-3xl shadow-xl border border-black/5 p-8 text-center z-10">
            <div className="w-20 h-20 bg-indigo-600 rounded-full flex items-center justify-center mb-6 text-white shadow-lg shadow-indigo-200">
              <Info size={32} />
            </div>
            <h2 className="text-2xl font-bold mb-2">{t.readyTitle}</h2>
            <p className="text-sm text-black/60 mb-8 leading-relaxed">
              {t.readyDesc}
            </p>
            <button 
              onClick={startGame}
              className="w-full py-4 bg-black text-white rounded-2xl font-bold uppercase tracking-widest hover:bg-zinc-800 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              {t.startBtn}
            </button>
          </div>
        ) : state.isGameOver ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-white rounded-3xl shadow-xl border border-black/5 p-8 text-center z-10"
          >
            <h2 className="text-4xl font-serif italic font-bold mb-2">{t.gameOverTitle}</h2>
            <div className="text-6xl font-mono font-bold text-indigo-600 my-6">{state.score}</div>
            <p className="text-sm text-black/60 mb-8">
              {t.gameOverDesc.replace('{level}', state.level.toString())}
            </p>
            <button 
              onClick={startGame}
              className="w-full py-4 bg-black text-white rounded-2xl font-bold uppercase tracking-widest hover:bg-zinc-800 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <RefreshCw size={18} /> {t.tryAgainBtn}
            </button>
          </motion.div>
        ) : (
          <div 
            className="grid gap-2 w-full h-full p-2 bg-white rounded-3xl shadow-inner border border-black/5"
            style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)` }}
          >
            {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => (
              <motion.button
                key={`${state.level}-${i}`}
                whileHover={{ scale: 0.98 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleBlockClick(i)}
                className="w-full h-full rounded-xl shadow-sm transition-shadow hover:shadow-md"
                style={{ 
                  backgroundColor: i === state.targetIndex 
                    ? colorToCss(state.targetColor) 
                    : colorToCss(state.baseColor) 
                }}
              />
            ))}
          </div>
        )}

        {/* Feedback Overlay */}
        <AnimatePresence>
          {state.lastResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute -bottom-12 left-0 right-0 flex justify-center pointer-events-none"
            >
              {state.lastResult === 'correct' ? (
                <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm bg-emerald-50 px-4 py-2 rounded-full border border-emerald-100">
                  <CheckCircle2 size={16} /> {t.correctMsg}
                </div>
              ) : (
                <div className="flex items-center gap-2 text-red-600 font-bold text-sm bg-red-50 px-4 py-2 rounded-full border border-red-100">
                  <XCircle size={16} /> {t.wrongMsg}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Visualization / Info Section */}
      <section className="w-full max-w-2xl mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-black/5 shadow-sm">
          <h3 className="text-xs font-bold uppercase tracking-widest text-black/40 mb-4 flex items-center gap-2">
            <Info size={14} /> {t.analysisTitle}
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{t.baseShade}</span>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg border border-black/5" style={{ backgroundColor: colorToCss(state.baseColor) }} />
                <span className="font-mono text-xs opacity-60">
                  H:{state.baseColor.h} S:{state.baseColor.s}% L:{state.baseColor.l}%
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{t.targetVariant}</span>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg border border-black/5" style={{ backgroundColor: colorToCss(state.targetColor) }} />
                <span className="font-mono text-xs opacity-60">
                  H:{state.targetColor.h} S:{state.targetColor.s}% L:{state.targetColor.l}%
                </span>
              </div>
            </div>
            <div className="pt-4 border-t border-black/5">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] uppercase font-bold opacity-40">{t.sensitivityLabel}</span>
                <span className="text-xs font-mono font-bold text-indigo-600">
                  {Math.max(1, 25 - Math.floor(state.level / 2))} {t.units}
                </span>
              </div>
              <div className="w-full h-1.5 bg-black/5 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-indigo-600"
                  animate={{ width: `${Math.min(100, (state.level / 50) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-black text-white p-6 rounded-3xl shadow-xl">
          <h3 className="text-xs font-bold uppercase tracking-widest text-white/40 mb-4">{t.proTipsTitle}</h3>
          <ul className="text-sm space-y-3 opacity-80">
            <li className="flex gap-2">
              <span className="text-indigo-400 font-bold">•</span>
              {t.tip1}
            </li>
            <li className="flex gap-2">
              <span className="text-indigo-400 font-bold">•</span>
              {t.tip2}
            </li>
            <li className="flex gap-2">
              <span className="text-indigo-400 font-bold">•</span>
              {t.tip3}
            </li>
          </ul>
        </div>
      </section>

      <footer className="mt-auto pt-12 pb-4 text-[10px] uppercase tracking-[0.2em] font-bold opacity-30">
        {t.footer}
      </footer>
    </div>
  );
}
