import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { generateNotes } from '../services/gemini';
import Markdown from 'react-markdown';
import { motion } from 'framer-motion';

export default function NotesGenerator() {
  const [material, setMaterial] = useState('');
  const [notes, setNotes] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!material.trim()) return;
    setIsGenerating(true);
    setNotes(null);
    try {
      const result = await generateNotes(material);
      setNotes(result);
    } catch (error) {
      console.error("Failed to generate notes:", error);
      setNotes("Failed to generate notes. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (notes) {
      navigator.clipboard.writeText(notes);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (notes) {
      const element = document.createElement("a");
      const file = new Blob([notes], {type: 'text/markdown'});
      element.href = URL.createObjectURL(file);
      element.download = "academic_archives.md";
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }
  };

  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-6rem)] 2xl:h-[calc(100vh-10rem)] flex flex-col space-y-8">
      <header className="shrink-0 border-b border-luxury-border pb-8 2xl:pb-12">
        <h1 className="text-4xl md:text-5xl 2xl:text-6xl font-light text-luxury-ink mb-4">Academic Archives</h1>
        <p className="font-serif text-xl 2xl:text-2xl text-luxury-muted italic">Distill complex texts into refined, essential knowledge.</p>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8 min-h-0">
        {/* Input Area */}
        <div className="border border-luxury-border bg-white/50 flex flex-col overflow-hidden">
          <div className="p-6 border-b border-luxury-border bg-luxury-bg flex justify-between items-center">
            <h3 className="font-display text-xs 2xl:text-sm uppercase tracking-[0.2em] text-luxury-ink">Source Material</h3>
            <span className="font-display text-[9px] uppercase tracking-widest text-luxury-muted">{material.length} chars</span>
          </div>
          
          <textarea
            value={material}
            onChange={(e) => setMaterial(e.target.value)}
            placeholder="Insert manuscript, transcript, or academic text here..."
            className="flex-1 w-full p-8 resize-none focus:outline-none bg-transparent font-sans font-light text-luxury-ink leading-relaxed placeholder:text-luxury-muted/50"
          />
          
          <div className="p-6 border-t border-luxury-border bg-luxury-bg">
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !material.trim()}
              className="luxury-button-primary w-full flex items-center justify-center gap-3"
            >
              {isGenerating ? <Loader2 size={16} className="animate-spin" /> : null}
              {isGenerating ? 'Synthesizing...' : 'Synthesize Knowledge'}
            </button>
          </div>
        </div>

        {/* Output Area */}
        <div className="border border-luxury-border bg-white/50 flex flex-col overflow-hidden">
          <div className="p-6 border-b border-luxury-border bg-luxury-bg flex justify-between items-center">
            <h3 className="font-display text-xs 2xl:text-sm uppercase tracking-[0.2em] text-luxury-ink">Distilled Archives</h3>
            <div className="flex gap-4">
              <button onClick={handleCopy} disabled={!notes} className="font-display text-[9px] uppercase tracking-widest text-luxury-muted hover:text-luxury-ink transition-colors disabled:opacity-50">
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button onClick={handleDownload} disabled={!notes} className="font-display text-[9px] uppercase tracking-widest text-luxury-muted hover:text-luxury-ink transition-colors disabled:opacity-50">
                Download
              </button>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-8 2xl:p-12">
            {isGenerating ? (
              <div className="h-full flex flex-col items-center justify-center text-luxury-muted gap-6">
                <Loader2 size={32} className="animate-spin text-luxury-ink" strokeWidth={1} />
                <p className="font-display text-xs uppercase tracking-[0.2em]">Extracting core principles...</p>
              </div>
            ) : notes ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="prose prose-slate 2xl:prose-lg max-w-none font-sans font-light prose-headings:font-serif prose-headings:font-normal prose-headings:text-luxury-ink prose-a:text-luxury-gold">
                <Markdown>{notes}</Markdown>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-luxury-muted/50 text-center px-8">
                <p className="font-serif text-xl italic">Awaiting material for synthesis.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
