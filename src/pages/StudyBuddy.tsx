import React, { useState } from 'react';
import { useStudyContext } from '../context/StudyContext';
import { Send, Loader2 } from 'lucide-react';
import { chatTutor } from '../services/gemini';
import Markdown from 'react-markdown';
import { motion } from 'framer-motion';

export default function StudyBuddy() {
  const { profile, addXP } = useStudyContext();
  const [messages, setMessages] = useState<{role: string, content: string}[]>([
    { role: 'model', content: `Welcome, ${profile.name}. I am your academic companion. Shall we engage in a brief review or a rigorous quiz to sharpen your intellect?` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionXP, setSessionXP] = useState(0);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    try {
      const history = messages
        .filter((m, idx) => !(idx === 0 && m.role === 'model'))
        .map(m => ({
          role: m.role,
          parts: [{ text: m.content }]
        }));

      const prompt = `You are a sophisticated, intellectual AI Study Companion for a prestigious academy. Your goal is to keep the student intellectually engaged, ask them rigorous pop-quiz questions to test their knowledge, and acknowledge their correct answers with refined praise. 
      Student's areas for refinement: ${profile.weakAreas.join(', ')}. Quiz them on these topics.
      Keep responses concise and eloquent. If they answer a quiz question correctly, say exactly "CORRECT!" so I can parse it and award academic merit (XP).
      
      Student says: ${userMsg}`;

      const response = await chatTutor(prompt, history, 'interactive');
      setMessages(prev => [...prev, { role: 'model', content: response }]);
      
      if (response.includes('CORRECT!')) {
        const xpGained = 50;
        setSessionXP(prev => prev + xpGained);
        addXP(xpGained);
      }
    } catch (error) {
      console.error("Buddy error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] 2xl:h-[calc(100vh-10rem)] border border-luxury-border bg-white/50">
      <header className="p-6 md:p-8 border-b border-luxury-border bg-luxury-bg flex justify-between items-end">
        <div>
          <h2 className="font-serif text-2xl 2xl:text-3xl text-luxury-ink">Academic Companion</h2>
          <p className="font-display text-[10px] 2xl:text-xs uppercase tracking-[0.15em] text-luxury-muted mt-2">Intellectual discourse & review</p>
        </div>
        <div className="flex gap-6">
          <div className="text-right">
            <p className="font-display text-[9px] uppercase tracking-widest text-luxury-muted">Merit Earned</p>
            <p className="font-serif text-xl text-luxury-gold">+{sessionXP} XP</p>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 2xl:space-y-12 bg-transparent">
        {messages.map((msg, idx) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={idx} 
            className={`flex flex-col max-w-[85%] 2xl:max-w-[75%] ${msg.role === 'user' ? 'ml-auto items-end' : 'items-start'}`}
          >
            <span className="font-display text-[9px] 2xl:text-[10px] uppercase tracking-widest text-luxury-muted mb-2">
              {msg.role === 'user' ? profile.name : "Companion"}
            </span>
            <div className={`p-6 2xl:p-8 text-sm 2xl:text-base font-sans font-light leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-luxury-ink text-luxury-bg' 
                : 'bg-white border border-luxury-border text-luxury-ink'
            }`}>
              <div className={`prose prose-sm 2xl:prose-base max-w-none ${msg.role === 'user' ? 'prose-invert' : 'prose-slate'}`}>
                <Markdown>{msg.content}</Markdown>
              </div>
            </div>
          </motion.div>
        ))}
        {isLoading && (
          <div className="flex flex-col items-start max-w-[85%]">
            <span className="font-display text-[9px] uppercase tracking-widest text-luxury-muted mb-2">Companion</span>
            <div className="p-6 bg-white border border-luxury-border text-luxury-muted flex items-center gap-3">
              <Loader2 size={16} className="animate-spin" />
              <span className="font-sans text-sm font-light">Pondering...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-6 md:p-8 bg-luxury-bg border-t border-luxury-border">
        <div className="flex gap-4 max-w-4xl mx-auto">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Initiate discourse or request a challenge..."
            className="flex-1 bg-transparent border-b border-luxury-ink/20 px-4 py-3 focus:outline-none focus:border-luxury-ink transition-colors font-sans font-light text-luxury-ink placeholder:text-luxury-muted"
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="luxury-button-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            <Send size={16} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
}
