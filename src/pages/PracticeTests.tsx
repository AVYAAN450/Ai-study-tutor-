import React, { useState, useEffect, useRef } from 'react';
import { useStudyContext } from '../context/StudyContext';
import { generatePracticeTest } from '../services/gemini';
import { Loader2, Timer, ChevronRight, CheckCircle2, XCircle, Trophy } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Question {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export default function PracticeTests() {
  const { profile, completePracticeTest } = useStudyContext();
  const [topic, setTopic] = useState(profile.weakAreas[0] || profile.subjects[0]);
  const [difficulty, setDifficulty] = useState('Medium');
  const [numQuestions, setNumQuestions] = useState(5);
  
  const [test, setTest] = useState<Question[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isFinished, setIsFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [invigilatorMessage, setInvigilatorMessage] = useState("Focus. The assessment has begun.");
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const invigilatorTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isActive) {
      const messages = [
        "Focus. No distractions.",
        "Time is ticking. Move faster.",
        "Stop overthinking. Answer now.",
        "Accuracy is everything. Double check.",
        "Only a few minutes left. Finish strong.",
        "Maintain academic integrity.",
        "The clock doesn't wait for anyone."
      ];
      
      invigilatorTimerRef.current = setInterval(() => {
        const randomMsg = messages[Math.floor(Math.random() * messages.length)];
        setInvigilatorMessage(randomMsg);
      }, 15000); // Every 15 seconds
    } else {
      if (invigilatorTimerRef.current) clearInterval(invigilatorTimerRef.current);
    }
    return () => {
      if (invigilatorTimerRef.current) clearInterval(invigilatorTimerRef.current);
    };
  }, [isActive]);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      finishTest();
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError(null);
    setTest([]);
    setIsFinished(false);
    setAnswers({});
    setCurrentQuestion(0);
    
    try {
      const generatedTest = await generatePracticeTest(topic, difficulty, numQuestions);
      setTest(generatedTest);
      setTimeLeft(numQuestions * 60); // 1 minute per question
      setIsActive(true);
    } catch (err: any) {
      console.error("Failed to generate test", err);
      if (err?.message?.includes("429") || err?.status === "RESOURCE_EXHAUSTED") {
        setError("The AI is currently busy due to high demand. Please wait a moment and try again.");
      } else {
        setError("An unexpected error occurred while generating your test. Please try again.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAnswer = (option: string) => {
    if (isFinished) return;
    setAnswers(prev => ({ ...prev, [currentQuestion]: option }));
  };

  const handleNext = () => {
    if (currentQuestion < test.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      finishTest();
    }
  };

  const finishTest = () => {
    setIsFinished(true);
    setIsActive(false);
    if (timerRef.current) clearInterval(timerRef.current);
    
    let correct = 0;
    test.forEach((q, idx) => {
      if (answers[idx] === q.correctAnswer) correct++;
    });
    const score = (correct / test.length) * 100;
    const weakTopics = score < 80 ? [topic] : [];
    completePracticeTest(score, weakTopics);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <AnimatePresence mode="wait">
        {test.length === 0 && !isGenerating ? (
          <motion.div 
            key="setup"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-3xl mx-auto"
          >
            <div className="text-center mb-12">
              <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-4">Practice Mode</h1>
              <p className="font-serif text-xl text-luxury-muted italic">Distraction-free academic evaluation.</p>
            </div>

            <div className="glass-panel p-10 md:p-16 rounded-[3rem] space-y-12">
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 border border-rose-200 bg-rose-50/30 text-rose-800 rounded-2xl flex flex-col gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                    <p className="font-sans text-sm font-medium">{error}</p>
                  </div>
                </motion.div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-4">
                  <label className="micro-label">Discipline</label>
                  <select 
                    value={topic} 
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full bg-transparent border-b-2 border-luxury-ink/10 py-4 focus:outline-none focus:border-luxury-ink font-sans text-xl transition-all"
                  >
                    <optgroup label="Priority Focus">
                      {profile.weakAreas.map(area => <option key={area} value={area}>{area}</option>)}
                    </optgroup>
                    <optgroup label="All Subjects">
                      {profile.subjects.map(sub => <option key={sub} value={sub}>{sub}</option>)}
                    </optgroup>
                  </select>
                </div>
                
                <div className="space-y-4">
                  <label className="micro-label">Rigor Level</label>
                  <div className="flex flex-wrap gap-3">
                    {['Intro', 'Medium', 'Hard', 'Elite'].map((level) => (
                      <button
                        key={level}
                        onClick={() => setDifficulty(level)}
                        className={`px-6 py-3 rounded-full border-2 transition-all font-display text-[10px] uppercase tracking-widest font-bold ${
                          difficulty === level 
                            ? 'bg-luxury-ink border-luxury-ink text-white' 
                            : 'border-luxury-ink/10 hover:border-luxury-ink/30'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <label className="micro-label">Question Volume</label>
                <input 
                  type="range" 
                  min="5" 
                  max="20" 
                  step="5"
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(Number(e.target.value))}
                  className="w-full h-2 bg-luxury-ink/10 rounded-lg appearance-none cursor-pointer accent-luxury-ink"
                />
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest opacity-40">
                  <span>5 Questions</span>
                  <span>10 Questions</span>
                  <span>15 Questions</span>
                  <span>20 Questions</span>
                </div>
              </div>

              <button 
                onClick={handleGenerate} 
                className="w-full py-6 rounded-full bg-luxury-ink text-white font-display text-xs uppercase tracking-[0.3em] font-bold hover:scale-[1.02] active:scale-[0.98] transition-all shadow-2xl"
              >
                Initiate Assessment
              </button>
            </div>
          </motion.div>
        ) : isGenerating ? (
          <motion.div 
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-[600px] flex flex-col items-center justify-center text-center gap-8"
          >
            <div className="relative">
              <Loader2 size={80} className="animate-spin text-luxury-ink opacity-10" strokeWidth={1} />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-6 h-6 rounded-full bg-luxury-ink animate-pulse" />
              </div>
            </div>
            <div>
              <h2 className="text-3xl font-bold tracking-tight mb-2">Formulating Examination</h2>
              <p className="text-luxury-muted font-sans font-light italic">Curating a bespoke set of academic inquiries...</p>
            </div>
          </motion.div>
        ) : !isFinished ? (
          <motion.div 
            key="test"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-4xl mx-auto space-y-12"
          >
            {/* HUD */}
            <div className="flex items-center justify-between glass-panel px-10 py-6 rounded-full sticky top-8 z-50">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-3 text-luxury-ink">
                  <Timer size={20} />
                  <span className="font-mono text-xl font-bold">{formatTime(timeLeft)}</span>
                </div>
                <div className="h-6 w-px bg-luxury-ink/10" />
                <div className="hidden md:block">
                  <AnimatePresence mode="wait">
                    <motion.span 
                      key={invigilatorMessage}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="font-display text-[10px] uppercase tracking-widest font-bold text-rose-600"
                    >
                      INVIGILATOR: {invigilatorMessage}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <div className="h-6 w-px bg-luxury-ink/10 hidden md:block" />
                <div className="font-display text-[10px] uppercase tracking-widest font-bold opacity-60">
                  Question {currentQuestion + 1} of {test.length}
                </div>
              </div>
              <div className="w-48 h-2 bg-luxury-ink/5 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-luxury-ink"
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentQuestion + 1) / test.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Question Card */}
            <div className="glass-panel p-12 md:p-20 rounded-[4rem] shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-2 bg-luxury-ink/5" />
              
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentQuestion}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-12"
                >
                  <h2 className="text-3xl md:text-4xl font-serif italic leading-tight text-luxury-ink">
                    {test[currentQuestion].question}
                  </h2>

                  <div className="grid grid-cols-1 gap-4">
                    {test[currentQuestion].options.map((option, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleAnswer(option)}
                        className={`group relative w-full text-left p-8 rounded-3xl border-2 transition-all duration-300 flex items-center justify-between ${
                          answers[currentQuestion] === option 
                            ? 'bg-luxury-ink border-luxury-ink text-white shadow-xl scale-[1.02]' 
                            : 'bg-white/50 border-luxury-ink/5 hover:border-luxury-ink/20 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-6">
                          <span className={`w-10 h-10 rounded-full border flex items-center justify-center font-display text-xs font-bold transition-colors ${
                            answers[currentQuestion] === option ? 'bg-white/20 border-white/20' : 'bg-luxury-ink/5 border-luxury-ink/10'
                          }`}>
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className="text-lg font-sans font-light">{option}</span>
                        </div>
                        {answers[currentQuestion] === option && (
                          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                            <CheckCircle2 size={24} />
                          </motion.div>
                        )}
                      </button>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="mt-16 flex justify-end">
                <button
                  onClick={handleNext}
                  disabled={!answers[currentQuestion]}
                  className="group flex items-center gap-3 px-10 py-5 rounded-full bg-luxury-ink text-white font-display text-[10px] uppercase tracking-[0.3em] font-bold disabled:opacity-30 disabled:pointer-events-none hover:scale-105 active:scale-95 transition-all shadow-xl"
                >
                  {currentQuestion < test.length - 1 ? 'Next Inquiry' : 'Finish Assessment'}
                  <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="results"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-5xl mx-auto space-y-12"
          >
            {/* Score Header */}
            <div className="glass-panel p-16 rounded-[4rem] text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-luxury-ink/[0.02] to-transparent" />
              <Trophy size={64} className="mx-auto mb-8 text-luxury-ink opacity-20" />
              <h2 className="micro-label mb-6">Assessment Summary</h2>
              
              {(() => {
                let correct = 0;
                test.forEach((q, idx) => { if (answers[idx] === q.correctAnswer) correct++; });
                const score = Math.round((correct / test.length) * 100);
                
                return (
                  <div className="space-y-8 relative z-10">
                    <div className="text-9xl font-bold tracking-tighter text-luxury-ink">
                      {score}<span className="text-4xl opacity-30">%</span>
                    </div>
                    <p className="text-2xl font-serif italic text-luxury-muted">
                      You correctly identified {correct} out of {test.length} academic concepts.
                    </p>
                    
                    <div className="flex justify-center gap-4">
                      <div className="px-8 py-4 rounded-full glass-dark text-white text-[10px] uppercase font-bold tracking-widest">
                        +{score * 2} XP Earned
                      </div>
                      <div className="px-8 py-4 rounded-full glass-panel text-[10px] uppercase font-bold tracking-widest">
                        {score >= 80 ? 'Mastery Achieved' : 'Refinement Needed'}
                      </div>
                    </div>
                  </div>
                );
              })()}

              <button 
                onClick={() => { setTest([]); setIsFinished(false); }} 
                className="mt-12 luxury-button-primary"
              >
                New Assessment
              </button>
            </div>

            {/* Review Section */}
            <div className="space-y-8">
              <h3 className="text-3xl font-bold tracking-tight px-4">Detailed Review</h3>
              <div className="grid grid-cols-1 gap-6">
                {test.map((q, idx) => {
                  const isCorrect = answers[idx] === q.correctAnswer;
                  return (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="glass-panel p-10 rounded-[2.5rem] flex gap-8 items-start"
                    >
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                        isCorrect ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600'
                      }`}>
                        {isCorrect ? <CheckCircle2 size={24} /> : <XCircle size={24} />}
                      </div>
                      <div className="space-y-6 flex-1">
                        <h4 className="text-xl font-serif italic text-luxury-ink leading-relaxed">{q.question}</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <span className="micro-label opacity-40">Your Response</span>
                            <p className={`text-lg font-medium ${isCorrect ? 'text-emerald-600' : 'text-rose-600'}`}>
                              {answers[idx] || 'No response'}
                            </p>
                          </div>
                          {!isCorrect && (
                            <div className="space-y-2">
                              <span className="micro-label opacity-40">Correct Response</span>
                              <p className="text-lg font-medium text-luxury-ink">{q.correctAnswer}</p>
                            </div>
                          )}
                        </div>
                        <div className="p-6 rounded-2xl bg-luxury-ink/[0.02] border border-luxury-ink/5">
                          <span className="micro-label opacity-40 block mb-2">Rationale</span>
                          <p className="text-luxury-muted font-sans font-light leading-relaxed">{q.explanation}</p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
