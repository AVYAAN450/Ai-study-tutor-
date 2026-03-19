import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, X, MessageCircle, Brain, Zap } from 'lucide-react';
import { useStudyContext } from '../context/StudyContext';
import { GoogleGenAI } from '@google/genai';

const COMPANION_MESSAGES = [
  "Your focus is exceptional today. Keep pushing.",
  "Remember: consistency beats intensity. You're doing great.",
  "Take a deep breath. Clarity follows calm.",
  "You've mastered 3 new concepts this week. Elite progress.",
  "The future belongs to those who prepare today."
];

export default function AICompanion() {
  const { profile } = useStudyContext();
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [isThinking, setIsThinking] = useState(false);

  useEffect(() => {
    // Show a random message every few minutes
    const interval = setInterval(() => {
      if (!isOpen) {
        const randomMsg = COMPANION_MESSAGES[Math.floor(Math.random() * COMPANION_MESSAGES.length)];
        setMessage(randomMsg);
        setIsOpen(true);
        setTimeout(() => setIsOpen(false), 8000);
      }
    }, 180000); // 3 minutes

    return () => clearInterval(interval);
  }, [isOpen]);

  const toggleCompanion = () => {
    if (!isOpen) {
      const randomMsg = COMPANION_MESSAGES[Math.floor(Math.random() * COMPANION_MESSAGES.length)];
      setMessage(randomMsg);
    }
    setIsOpen(!isOpen);
  };

  return (
    <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end gap-4">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="glass-dark p-6 rounded-[2rem] border border-white/10 shadow-2xl max-w-xs relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            
            <button 
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors"
            >
              <X size={14} />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-display text-[8px] uppercase tracking-widest text-white/60 font-bold">Neural Insight</span>
            </div>

            <p className="font-serif text-white text-lg leading-relaxed italic">
              "{message}"
            </p>

            <div className="mt-6 flex gap-2">
              <button className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[8px] uppercase tracking-widest text-white/60 hover:bg-white/10 transition-colors">
                Deep Dive
              </button>
              <button className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[8px] uppercase tracking-widest text-white/60 hover:bg-white/10 transition-colors">
                Next Task
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={toggleCompanion}
        className="w-16 h-16 rounded-full bg-luxury-ink text-white flex items-center justify-center shadow-2xl relative group overflow-hidden border border-white/10"
      >
        <motion.div
          animate={{ 
            rotate: 360,
            scale: [1, 1.2, 1]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 bg-gradient-to-tr from-luxury-ink via-white/10 to-luxury-ink opacity-50"
        />
        <Sparkles size={24} className="relative z-10 group-hover:text-emerald-400 transition-colors" />
        
        {/* Notification Dot */}
        {!isOpen && (
          <span className="absolute top-4 right-4 w-2 h-2 bg-emerald-400 rounded-full shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
        )}
      </motion.button>
    </div>
  );
}
