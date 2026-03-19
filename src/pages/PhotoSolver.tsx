import React, { useState, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Camera, Upload, RefreshCcw, Loader2 } from 'lucide-react';
import { solveHomework } from '../services/gemini';
import Markdown from 'react-markdown';
import { motion } from 'framer-motion';

export default function PhotoSolver() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [solution, setSolution] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const webcamRef = useRef<Webcam>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setImageSrc(imageSrc);
      analyzeImage(imageSrc);
    }
  }, [webcamRef]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImageSrc(result);
        analyzeImage(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async (base64Image: string) => {
    setIsAnalyzing(true);
    setSolution(null);
    try {
      const base64Data = base64Image.split(',')[1];
      const mimeType = base64Image.split(';')[0].split(':')[1];
      const result = await solveHomework(base64Data, mimeType);
      setSolution(result);
    } catch (err: any) {
      console.error("Failed to analyze image:", err);
      if (err?.message?.includes("429") || err?.status === "RESOURCE_EXHAUSTED") {
        setSolution("The AI is currently busy due to high demand. Please wait a moment and try again.");
      } else {
        setSolution("Analysis failed. Please ensure the document is clearly legible and try again.");
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setImageSrc(null);
    setSolution(null);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-16 2xl:space-y-24">
      <header className="text-center">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-4">Visual Intelligence</h1>
        <p className="font-serif text-xl text-luxury-muted italic">Neural scanning for academic material.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        {/* Capture Area */}
        <div className="space-y-8">
          <div className="relative aspect-[4/5] glass-panel rounded-[3rem] overflow-hidden group">
            {!imageSrc ? (
              <>
                <Webcam
                  audio={false}
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  className="w-full h-full object-cover grayscale-[30%] contrast-125"
                  videoConstraints={{ facingMode: "environment" }}
                />
                
                {/* Viewfinder */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-64 h-64 border-2 border-white/30 rounded-3xl relative">
                    <div className="absolute -top-1 -left-1 w-8 h-8 border-t-4 border-l-4 border-white rounded-tl-xl" />
                    <div className="absolute -top-1 -right-1 w-8 h-8 border-t-4 border-r-4 border-white rounded-tr-xl" />
                    <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-4 border-l-4 border-white rounded-bl-xl" />
                    <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-4 border-r-4 border-white rounded-br-xl" />
                  </div>
                </div>

                {/* Scan Line */}
                {isAnalyzing && (
                  <motion.div 
                    initial={{ top: '0%' }}
                    animate={{ top: '100%' }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-white to-transparent shadow-[0_0_20px_white] z-10"
                  />
                )}

                <div className="absolute bottom-12 left-0 right-0 flex justify-center gap-6 px-12">
                  <button 
                    onClick={capture} 
                    className="w-20 h-20 rounded-full bg-white border-8 border-white/20 flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-2xl"
                  >
                    <div className="w-12 h-12 rounded-full border-2 border-luxury-ink" />
                  </button>
                  <button 
                    onClick={() => fileInputRef.current?.click()} 
                    className="w-14 h-14 rounded-full glass-dark flex items-center justify-center text-white hover:scale-110 transition-all"
                  >
                    <Upload size={20} />
                  </button>
                  <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
                </div>
              </>
            ) : (
              <div className="w-full h-full relative">
                <img src={imageSrc} alt="Captured" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/20" />
                <button 
                  onClick={reset} 
                  className="absolute top-10 right-10 glass-dark px-6 py-3 rounded-full text-white font-display text-[10px] uppercase tracking-widest font-bold flex items-center gap-2"
                >
                  <RefreshCcw size={14} /> Retake
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Result Area */}
        <div className="space-y-8">
          {isAnalyzing ? (
            <div className="glass-panel p-16 rounded-[3rem] h-[600px] flex flex-col items-center justify-center text-center gap-8">
              <div className="relative">
                <Loader2 size={64} className="animate-spin text-luxury-ink opacity-10" strokeWidth={1} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-4 h-4 rounded-full bg-luxury-ink animate-ping" />
                </div>
              </div>
              <div>
                <h3 className="text-2xl font-bold tracking-tight mb-2">Analyzing Document</h3>
                <p className="text-luxury-muted font-sans font-light">Synthesizing neural pathways for solution...</p>
              </div>
            </div>
          ) : solution ? (
            <div className="space-y-6">
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-panel p-10 rounded-[2.5rem] shadow-xl"
              >
                <h4 className="micro-label mb-6">Neural Solution</h4>
                <div className="prose prose-slate max-w-none font-sans font-light leading-relaxed">
                  <Markdown>{solution}</Markdown>
                </div>
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-dark p-10 rounded-[2.5rem] text-white shadow-2xl"
              >
                <h4 className="font-display text-[10px] uppercase tracking-widest font-bold mb-6 opacity-60">Academic Merit</h4>
                <p className="text-xl font-serif italic mb-4">"Precision is the hallmark of a scholar."</p>
                <div className="flex items-center gap-4">
                  <div className="px-4 py-2 rounded-full bg-white/10 border border-white/10 text-[10px] uppercase font-bold tracking-widest">+150 XP Earned</div>
                  <div className="px-4 py-2 rounded-full bg-white/10 border border-white/10 text-[10px] uppercase font-bold tracking-widest">Visual Mastery</div>
                </div>
              </motion.div>
            </div>
          ) : (
            <div className="glass-panel p-16 rounded-[3rem] h-[600px] flex flex-col items-center justify-center text-center border-dashed border-2 border-luxury-ink/10">
              <div className="w-24 h-24 rounded-full bg-luxury-ink/5 flex items-center justify-center mb-8">
                <Camera size={40} className="text-luxury-ink opacity-20" />
              </div>
              <h3 className="text-2xl font-bold tracking-tight mb-4">Neural Scanner Ready</h3>
              <p className="text-luxury-muted font-sans font-light max-w-xs mx-auto">
                Position your document within the viewfinder and initiate capture for instant analysis.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
