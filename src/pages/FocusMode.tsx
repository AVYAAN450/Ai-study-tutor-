import React, { useState, useRef, useEffect } from 'react';
import { useStudyContext } from '../context/StudyContext';
import { Timer, Play, Pause, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';

export default function FocusMode() {
  const { recordStudySession } = useStudyContext();
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      handleTimerComplete();
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft]);

  const handleTimerComplete = () => {
    setIsActive(false);
    if (timerRef.current) clearInterval(timerRef.current);

    if (!isBreak) {
      recordStudySession(25);
      setSessionCount(prev => prev + 1);
      setTimeLeft((sessionCount + 1) % 4 === 0 ? 15 * 60 : 5 * 60);
      setIsBreak(true);
    } else {
      setTimeLeft(25 * 60);
      setIsBreak(false);
    }
  };

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setIsBreak(false);
    setTimeLeft(25 * 60);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 bg-black z-[100] flex flex-col items-center justify-center overflow-hidden">
      {/* Ambient Background Animation */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, 90, 180, 270, 360],
            opacity: [0.1, 0.3, 0.1]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] border border-white/10 rounded-full"
        />
        <motion.div 
          animate={{ 
            scale: [1.2, 1, 1.2],
            rotate: [360, 270, 180, 90, 0],
            opacity: [0.05, 0.2, 0.05]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-white/5 rounded-full"
        />
      </div>

      <div className="relative z-10 text-center space-y-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <h2 className="font-display text-[10px] uppercase tracking-[0.5em] text-white/40 font-bold">
            {isBreak ? 'Intermission' : 'Deep Work Mode Activated'}
          </h2>
          <div className="h-px w-12 bg-white/20 mx-auto" />
        </motion.div>

        <motion.div 
          className="relative"
          animate={isActive ? { scale: [1, 1.02, 1] } : {}}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <span className="text-[12rem] md:text-[18rem] font-bold tracking-tighter text-white tabular-nums leading-none">
            {formatTime(timeLeft)}
          </span>
          {isBreak && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute -top-8 left-1/2 -translate-x-1/2 px-6 py-2 rounded-full border border-white/20 bg-white/5 backdrop-blur-md text-white font-display text-[10px] uppercase tracking-widest"
            >
              Recovery Phase
            </motion.div>
          )}
        </motion.div>

        <div className="flex items-center justify-center gap-12">
          <button
            onClick={resetTimer}
            className="w-16 h-16 rounded-full border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:border-white/30 transition-all group"
          >
            <RotateCcw size={24} className="group-hover:rotate-[-45deg] transition-transform" />
          </button>
          
          <button
            onClick={toggleTimer}
            className="w-24 h-24 rounded-full bg-white text-black flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-[0_0_40px_rgba(255,255,255,0.3)]"
          >
            {isActive ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-2" />}
          </button>

          <div className="w-16 h-16" />
        </div>

        <div className="pt-12 grid grid-cols-3 gap-16 border-t border-white/5">
          <div className="text-center space-y-1">
            <p className="font-display text-[10px] uppercase tracking-widest text-white/30">Sessions</p>
            <p className="text-2xl font-bold text-white">{sessionCount}</p>
          </div>
          <div className="text-center space-y-1">
            <p className="font-display text-[10px] uppercase tracking-widest text-white/30">Focus</p>
            <p className="text-2xl font-bold text-white">{sessionCount * 25}m</p>
          </div>
          <div className="text-center space-y-1">
            <p className="font-display text-[10px] uppercase tracking-widest text-white/30">Streak</p>
            <p className="text-2xl font-bold text-white">🔥 4</p>
          </div>
        </div>
      </div>

      {/* Exit Button */}
      <button 
        onClick={() => window.history.back()}
        className="absolute top-12 right-12 text-white/20 hover:text-white transition-colors font-display text-[10px] uppercase tracking-[0.3em] font-bold"
      >
        Exit Sanctuary
      </button>
    </div>
  );
}
