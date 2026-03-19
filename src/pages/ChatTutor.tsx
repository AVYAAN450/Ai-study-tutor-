import React, { useState, useRef, useEffect } from 'react';
import { useStudyContext } from '../context/StudyContext';
import { chatTutor } from '../services/gemini';
import { Send, Loader2 } from 'lucide-react';
import Markdown from 'react-markdown';
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';

interface Message {
  role: 'user' | 'model';
  content: string;
}

export default function ChatTutor() {
  const { profile, recordStudySession } = useStudyContext();
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: `Welcome back, ${profile.name}. I am your private AI tutor, optimized for **${profile.learningStyle}** instruction. What shall we master today?` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    return () => {
      const durationMinutes = (Date.now() - startTimeRef.current) / 60000;
      if (durationMinutes > 1) {
        recordStudySession(durationMinutes);
      }
    };
  }, [recordStudySession]);

  const handleSend = async (customMsg?: string) => {
    const userMsg = customMsg || input.trim();
    if (!userMsg || isLoading) return;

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

      const response = await chatTutor(userMsg, history, profile.learningStyle);
      setMessages(prev => [...prev, { role: 'model', content: response }]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { role: 'model', content: "I apologize, but I encountered an error processing your request. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)] 2xl:h-[calc(100vh-14rem)] glass-panel rounded-[3rem] overflow-hidden">
      <header className="p-10 border-b border-luxury-border bg-white/50 backdrop-blur-md flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">AI Private Tutor</h2>
          <p className="micro-label mt-2">Optimized for {profile.learningStyle} methodology</p>
        </div>
        <div className="flex gap-3">
          <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-display text-[10px] font-bold uppercase tracking-widest">Neural Link Active</span>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-10 space-y-12 bg-transparent">
        {messages.map((msg, idx) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            key={idx} 
            className={`flex flex-col max-w-[85%] 2xl:max-w-[75%] ${msg.role === 'user' ? 'ml-auto items-end' : 'items-start'}`}
          >
            <span className="micro-label mb-3 opacity-60">
              {msg.role === 'user' ? profile.name : "Neural Tutor"}
            </span>
            <div className={cn(
              "p-8 text-base font-sans font-light leading-relaxed rounded-[2rem]",
              msg.role === 'user' 
                ? 'bg-luxury-ink text-white shadow-xl shadow-black/10' 
                : 'glass-panel text-luxury-ink'
            )}>
              <div className={cn(
                "prose prose-sm 2xl:prose-base max-w-none",
                msg.role === 'user' ? 'prose-invert' : 'prose-slate'
              )}>
                <Markdown>{msg.content}</Markdown>
              </div>
              
              {msg.role === 'model' && idx === messages.length - 1 && !isLoading && (
                <div className="mt-8 pt-8 border-t border-luxury-border flex flex-wrap gap-3">
                  <button onClick={() => handleSend("Explain this simpler")} className="px-4 py-2 rounded-full border border-luxury-ink/10 text-[10px] uppercase font-bold tracking-widest hover:bg-luxury-ink hover:text-white transition-all">Explain simpler</button>
                  <button onClick={() => handleSend("Give me a quick test on this")} className="px-4 py-2 rounded-full border border-luxury-ink/10 text-[10px] uppercase font-bold tracking-widest hover:bg-luxury-ink hover:text-white transition-all">Give test</button>
                  <button onClick={() => handleSend("Show me a real-world example")} className="px-4 py-2 rounded-full border border-luxury-ink/10 text-[10px] uppercase font-bold tracking-widest hover:bg-luxury-ink hover:text-white transition-all">Show example</button>
                </div>
              )}
            </div>
          </motion.div>
        ))}
        {isLoading && (
          <div className="flex flex-col items-start max-w-[85%]">
            <span className="micro-label mb-3 opacity-60">Neural Tutor</span>
            <div className="p-8 glass-panel rounded-[2rem] flex items-center gap-4">
              <div className="flex gap-1">
                <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 rounded-full bg-luxury-ink/30" />
                <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 rounded-full bg-luxury-ink/30" />
                <motion.div animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 rounded-full bg-luxury-ink/30" />
              </div>
              <span className="font-display text-[10px] font-bold uppercase tracking-widest opacity-40">Synthesizing...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-10 bg-white/50 backdrop-blur-xl border-t border-luxury-border">
        <div className="flex gap-6 max-w-5xl mx-auto items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Pose a question to the neural network..."
            className="flex-1 bg-transparent border-b-2 border-luxury-ink/10 px-4 py-4 focus:outline-none focus:border-luxury-ink transition-all font-sans text-lg font-light text-luxury-ink placeholder:text-luxury-muted"
          />
          <button
            onClick={() => handleSend()}
            disabled={isLoading || !input.trim()}
            className="w-16 h-16 rounded-full bg-luxury-ink text-white flex items-center justify-center hover:scale-110 active:scale-95 transition-all disabled:opacity-20 shadow-xl shadow-black/20"
          >
            <Send size={24} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
}
