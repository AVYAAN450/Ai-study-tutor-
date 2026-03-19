import React, { useState, useEffect } from 'react';
import { useStudyContext } from '../context/StudyContext';
import { analyzePerformance } from '../services/gemini';
import { motion } from 'framer-motion';
import { Brain, Target, AlertCircle, TrendingUp, Loader2, CheckCircle2 } from 'lucide-react';

export default function NeuralAnalysis() {
  const { profile } = useStudyContext();
  const [analysis, setAnalysis] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const getAnalysis = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await analyzePerformance([], profile.weakAreas);
        setAnalysis(result);
      } catch (err: any) {
        console.error("Failed to get analysis", err);
        if (err?.message?.includes("429") || err?.status === "RESOURCE_EXHAUSTED") {
          setError("The AI is currently busy due to high demand. Please wait a moment and try again.");
        } else {
          setError("An unexpected error occurred while analyzing your performance. Please try again.");
        }
      } finally {
        setIsLoading(false);
      }
    };
    getAnalysis();
  }, [profile.weakAreas]);

  if (isLoading) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center text-center gap-8">
        <div className="relative">
          <Loader2 size={80} className="animate-spin text-luxury-ink opacity-10" strokeWidth={1} />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-6 h-6 rounded-full bg-luxury-ink animate-pulse" />
          </div>
        </div>
        <div>
          <h2 className="text-3xl font-bold tracking-tight mb-2">Neural Engine Analysis</h2>
          <p className="text-luxury-muted font-sans font-light italic">Processing academic trajectory and performance metrics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center text-center gap-8 px-4">
        <div className="p-12 glass-panel rounded-[3rem] max-w-2xl space-y-8">
          <div className="w-20 h-20 rounded-full bg-rose-500/10 text-rose-600 flex items-center justify-center mx-auto">
            <AlertCircle size={48} />
          </div>
          <div>
            <h2 className="text-3xl font-bold tracking-tight mb-4">Analysis Interrupted</h2>
            <p className="text-luxury-muted font-sans font-light italic leading-relaxed">{error}</p>
          </div>
          <button 
            onClick={() => window.location.reload()}
            className="luxury-button-primary"
          >
            Retry Analysis
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center mb-16">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-4">Neural Analysis</h1>
        <p className="font-serif text-xl text-luxury-muted italic">AI-driven performance diagnostics and optimization.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Priority Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-1 glass-panel p-10 rounded-[3rem] space-y-8 border-l-8 border-rose-500"
        >
          <div className="flex items-center justify-between">
            <div className="p-4 rounded-2xl bg-rose-500/10 text-rose-600">
              <AlertCircle size={32} />
            </div>
            <span className="px-4 py-2 rounded-full bg-rose-500 text-white text-[10px] font-bold uppercase tracking-widest">
              {analysis?.priority} Priority
            </span>
          </div>
          <div>
            <h3 className="text-2xl font-bold mb-2">Critical Focus</h3>
            <p className="text-luxury-muted font-sans font-light leading-relaxed">
              {analysis?.struggleReason}
            </p>
          </div>
        </motion.div>

        {/* Weak Topics */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 glass-panel p-10 rounded-[3rem] space-y-8"
        >
          <div className="flex items-center gap-4">
            <div className="p-4 rounded-2xl bg-luxury-ink/5 text-luxury-ink">
              <Brain size={32} />
            </div>
            <h3 className="text-2xl font-bold">Weakness Mapping</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analysis?.weakTopics.map((topic: string, idx: number) => (
              <div key={idx} className="p-6 rounded-2xl bg-luxury-ink/[0.02] border border-luxury-ink/5 flex items-center gap-4">
                <div className="w-2 h-2 rounded-full bg-rose-500" />
                <span className="font-sans text-lg">{topic}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Practice Tasks */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-3 glass-panel p-12 rounded-[4rem] space-y-12"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-2xl bg-emerald-500/10 text-emerald-600">
                <Target size={32} />
              </div>
              <h3 className="text-3xl font-bold">Optimization Plan</h3>
            </div>
            <TrendingUp className="text-luxury-ink opacity-10" size={48} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {analysis?.practiceTasks.map((task: string, idx: number) => (
              <div key={idx} className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-luxury-ink/5 to-transparent rounded-[2rem] blur opacity-0 group-hover:opacity-100 transition duration-500" />
                <div className="relative p-8 rounded-[2rem] bg-white border border-luxury-ink/5 h-full space-y-6">
                  <div className="w-10 h-10 rounded-full bg-luxury-ink text-white flex items-center justify-center font-display text-xs font-bold">
                    0{idx + 1}
                  </div>
                  <p className="text-xl font-serif italic leading-relaxed">{task}</p>
                  <div className="flex items-center gap-2 text-emerald-600 text-[10px] font-bold uppercase tracking-widest">
                    <CheckCircle2 size={14} />
                    Recommended
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
