import React, { useState, useEffect } from 'react';
import { useStudyContext } from '../context/StudyContext';
import { generateStudyPlan } from '../services/gemini';
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface StudyBlock {
  day: string;
  topic: string;
  duration: string;
  focus: string;
  tasks: string[];
}

export default function StudyPlanner() {
  const { profile } = useStudyContext();
  const [plan, setPlan] = useState<StudyBlock[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [availableHours, setAvailableHours] = useState(2);

  const handleGeneratePlan = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const generatedPlan = await generateStudyPlan(
        profile.subjects,
        profile.examDate,
        profile.weakAreas,
        availableHours
      );
      setPlan(generatedPlan);
    } catch (err: any) {
      console.error("Failed to generate plan", err);
      if (err?.message?.includes("429") || err?.status === "RESOURCE_EXHAUSTED") {
        setError("The AI is currently busy due to high demand. Please wait a moment and try again.");
      } else {
        setError("An unexpected error occurred while generating your plan. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (plan.length === 0) {
      handleGeneratePlan();
    }
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-12 2xl:space-y-16">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 border-b border-luxury-border pb-8 2xl:pb-12">
        <div>
          <h1 className="text-4xl md:text-5xl 2xl:text-6xl font-light text-luxury-ink mb-4">Academic Itinerary</h1>
          <p className="font-serif text-xl 2xl:text-2xl text-luxury-muted italic">A bespoke schedule tailored to your objectives.</p>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <label className="font-display text-[9px] uppercase tracking-widest text-luxury-muted mb-2">Daily Commitment (Hours)</label>
            <input 
              type="number" min="1" max="12" 
              value={availableHours}
              onChange={(e) => setAvailableHours(Number(e.target.value))}
              className="bg-transparent border-b border-luxury-ink/20 py-2 focus:outline-none focus:border-luxury-ink font-sans font-light text-luxury-ink w-32"
            />
          </div>
          <button onClick={handleGeneratePlan} disabled={isLoading} className="luxury-button mt-4">
            {isLoading ? 'Drafting...' : 'Revise Itinerary'}
          </button>
        </div>
      </header>

      {error && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 border border-red-200 bg-red-50/30 text-red-800 rounded-lg flex flex-col gap-4"
        >
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <p className="font-sans text-sm font-medium">{error}</p>
          </div>
          <button 
            onClick={handleGeneratePlan}
            className="text-xs uppercase tracking-widest font-display text-red-600 hover:text-red-700 transition-colors w-fit"
          >
            Try Again
          </button>
        </motion.div>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-32 text-luxury-muted gap-6">
          <Loader2 size={32} className="animate-spin text-luxury-ink" strokeWidth={1} />
          <p className="font-display text-xs uppercase tracking-[0.2em]">Curating your schedule...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-luxury-border border border-luxury-border">
          {plan.map((block, idx) => (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: idx * 0.1 }}
              key={idx} 
              className="bg-luxury-bg flex flex-col"
            >
              <div className="p-8 border-b border-luxury-border flex justify-between items-center">
                <h3 className="font-serif text-2xl text-luxury-ink">{block.day}</h3>
                <span className="font-display text-[9px] uppercase tracking-widest text-luxury-muted border border-luxury-border px-3 py-1">
                  {block.duration}
                </span>
              </div>
              
              <div className="p-8 flex-1 flex flex-col gap-8">
                <div>
                  <p className="font-display text-[9px] uppercase tracking-widest text-luxury-muted mb-2">Discipline</p>
                  <p className="font-sans font-light text-luxury-ink text-lg">{block.topic}</p>
                </div>
                
                <div>
                  <p className="font-display text-[9px] uppercase tracking-widest text-luxury-muted mb-2">Objective</p>
                  <p className="font-serif italic text-luxury-ink text-lg">{block.focus}</p>
                </div>
                
                <div className="mt-auto pt-8 border-t border-luxury-border">
                  <p className="font-display text-[9px] uppercase tracking-widest text-luxury-muted mb-4">Directives</p>
                  <ul className="space-y-4">
                    {block.tasks.map((task, tIdx) => (
                      <li key={tIdx} className="flex items-start gap-4 font-sans font-light text-sm text-luxury-ink">
                        <span className="w-1.5 h-1.5 rounded-full bg-luxury-gold shrink-0 mt-1.5" />
                        <span className="leading-relaxed">{task}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
