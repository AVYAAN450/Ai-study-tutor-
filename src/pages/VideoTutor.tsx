import React, { useState, useRef, useEffect } from 'react';
import Webcam from 'react-webcam';
import { Video, Mic, MicOff, VideoOff, PhoneOff, Loader2, Sparkles, RefreshCw } from 'lucide-react';
import { useStudyContext } from '../context/StudyContext';
import { motion, AnimatePresence } from 'framer-motion';
import Markdown from 'react-markdown';
import { useLiveAPI } from '../hooks/useLiveAPI';

export default function VideoTutor() {
  const { profile } = useStudyContext();
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const webcamRef = useRef<Webcam>(null);
  const frameIntervalRef = useRef<number | null>(null);

  const {
    isConnected,
    isMuted,
    setIsMuted,
    isSpeaking,
    messages,
    connect,
    disconnect,
    sendVideoFrame
  } = useLiveAPI();

  useEffect(() => {
    if (isConnected && !isVideoOff) {
      frameIntervalRef.current = window.setInterval(() => {
        if (webcamRef.current) {
          const imageSrc = webcamRef.current.getScreenshot();
          if (imageSrc) {
            sendVideoFrame(imageSrc);
          }
        }
      }, 200); // Increased frame rate to 200ms for even faster response
    } else {
      if (frameIntervalRef.current) {
        clearInterval(frameIntervalRef.current);
        frameIntervalRef.current = null;
      }
    }

    return () => {
      if (frameIntervalRef.current) {
        clearInterval(frameIntervalRef.current);
      }
    };
  }, [isConnected, isVideoOff, sendVideoFrame]);

  const startCall = () => {
    connect();
  };

  const endCall = () => {
    disconnect();
  };

  return (
    <div className="w-full h-[calc(100vh-6rem)] flex flex-col px-4 pb-4">
      {!isConnected ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center space-y-12">
          <motion.div 
            animate={{ 
              scale: [1, 1.1, 1],
              opacity: [0.5, 1, 0.5]
            }}
            transition={{ duration: 4, repeat: Infinity }}
            className="w-32 h-32 rounded-full bg-luxury-ink/5 flex items-center justify-center border border-luxury-ink/10"
          >
            <Video size={48} className="text-luxury-ink opacity-20" />
          </motion.div>
          
          <div className="space-y-4 max-w-2xl">
            <h1 className="text-5xl md:text-7xl font-bold tracking-tighter">Neural Consultation</h1>
            <p className="font-serif text-xl text-luxury-muted italic">
              Engage in high-fidelity academic discourse with real-time visual synthesis.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
            {[
              { icon: Sparkles, title: "Visual Analysis", desc: "Show diagrams or handwritten notes" },
              { icon: Mic, title: "Voice Synthesis", desc: "Natural language academic dialogue" },
              { icon: Loader2, title: "Instant Logic", desc: "Real-time problem solving" }
            ].map((feature, i) => (
              <div key={i} className="glass-panel p-8 rounded-3xl text-center space-y-4">
                <feature.icon size={24} className="mx-auto text-luxury-ink opacity-40" />
                <h3 className="font-display text-[10px] uppercase tracking-widest font-bold">{feature.title}</h3>
                <p className="text-sm text-luxury-muted font-sans font-light">{feature.desc}</p>
              </div>
            ))}
          </div>

          <button 
            onClick={startCall} 
            className="px-12 py-6 rounded-full bg-luxury-ink text-white font-display text-xs uppercase tracking-[0.3em] font-bold hover:scale-105 active:scale-95 transition-all shadow-2xl flex items-center gap-4"
          >
            <Video size={20} /> Initiate Connection
          </button>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0 relative items-center justify-center overflow-hidden">
          {/* Main Video View - 9:16 Aspect Ratio centered */}
          <div className="h-full aspect-[9/16] relative rounded-[3rem] overflow-hidden bg-black shadow-2xl group border-4 border-luxury-ink/10">
            {!isVideoOff ? (
              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                className="w-full h-full object-contain bg-black/40 grayscale-[20%] contrast-125"
                videoConstraints={{ 
                  facingMode,
                  aspectRatio: 9/16
                }}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-luxury-ink gap-6">
                <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                  <VideoOff size={32} className="text-white/20" />
                </div>
                <p className="font-display text-[10px] uppercase tracking-[0.3em] text-white/40 font-bold">Optical Feed Suspended</p>
              </div>
            )}

            {/* AI Avatar Overlay (The Talking Avatar) - Repositioned for portrait */}
            <div className="absolute top-6 right-6 w-40 h-52 rounded-[2rem] glass-dark border border-white/10 overflow-hidden flex flex-col items-center justify-center gap-4 z-20 shadow-2xl backdrop-blur-3xl">
              <div className="relative">
                {/* Talking Animation Rings */}
                <AnimatePresence>
                  {isSpeaking && (
                    <>
                      <motion.div 
                        initial={{ scale: 1, opacity: 0.6 }}
                        animate={{ scale: 2.2, opacity: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.2, repeat: Infinity }}
                        className="absolute inset-0 rounded-full bg-emerald-400/30"
                      />
                      <motion.div 
                        initial={{ scale: 1, opacity: 0.4 }}
                        animate={{ scale: 2.8, opacity: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.8, repeat: Infinity, delay: 0.4 }}
                        className="absolute inset-0 rounded-full bg-emerald-400/20"
                      />
                    </>
                  )}
                </AnimatePresence>
                
                <motion.div 
                  animate={isSpeaking ? { 
                    scale: [1, 1.05, 1],
                    boxShadow: [
                      "0 0 20px rgba(52, 211, 153, 0.3)",
                      "0 0 40px rgba(52, 211, 153, 0.6)",
                      "0 0 20px rgba(52, 211, 153, 0.3)"
                    ]
                  } : {
                    scale: 1,
                    boxShadow: "0 0 15px rgba(255,255,255,0.1)"
                  }}
                  transition={{ duration: 0.4, repeat: isSpeaking ? Infinity : 0 }}
                  className={`w-20 h-20 rounded-full flex items-center justify-center relative z-10 transition-colors duration-500 ${isSpeaking ? 'bg-emerald-400' : 'bg-white'}`}
                >
                  <div className="w-16 h-16 rounded-full border-2 border-black/5 flex items-center justify-center overflow-hidden">
                    {isSpeaking ? (
                      <div className="flex items-center justify-center h-full w-full relative">
                        {/* Mouth Animation */}
                        <motion.div 
                          animate={{ 
                            height: [4, 16, 4],
                            width: [24, 32, 24]
                          }}
                          transition={{ duration: 0.3, repeat: Infinity }}
                          className="bg-black rounded-full opacity-80"
                        />
                        {/* Sound Waves Overlay */}
                        <div className="absolute inset-0 flex items-center justify-center gap-1">
                          {[0, 1, 2, 3, 4].map(i => (
                            <motion.div
                              key={i}
                              animate={{ height: [6, 32, 6] }}
                              transition={{ duration: 0.4, repeat: Infinity, delay: i * 0.08 }}
                              className="w-1 bg-black/20 rounded-full"
                            />
                          ))}
                        </div>
                      </div>
                    ) : (
                      <Sparkles size={24} className="text-black/20" />
                    )}
                  </div>
                </motion.div>
                <motion.div 
                  animate={isSpeaking ? { y: [0, -3, 0] } : {}}
                  transition={{ duration: 2, repeat: Infinity }}
                  className={`absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-black font-display text-[8px] uppercase tracking-[0.2em] font-bold transition-all shadow-lg ${isSpeaking ? 'bg-emerald-400 scale-110' : 'bg-white'}`}
                >
                  {isSpeaking ? 'Speaking' : 'Listening'}
                </motion.div>
              </div>
              <div className="text-center space-y-0.5">
                <h4 className="text-white font-display text-[9px] uppercase tracking-[0.2em] font-bold">Neural Tutor</h4>
                <p className="text-white/40 text-[7px] uppercase tracking-[0.2em]">Active AI</p>
              </div>
            </div>

            {/* Transcript Overlay - Floating and minimal, repositioned for portrait */}
            <div className="absolute top-6 left-6 w-64 max-h-[35%] flex flex-col overflow-hidden z-20">
              <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
                {messages.length === 0 ? (
                  <p className="text-[8px] uppercase tracking-widest font-bold text-white/10 text-center py-4">Awaiting Input</p>
                ) : (
                  messages.slice(-3).map((msg, idx) => (
                    <motion.div 
                      initial={{ opacity: 0, x: -10 }} 
                      animate={{ opacity: 1, x: 0 }} 
                      key={idx} 
                      className="space-y-1 bg-black/20 backdrop-blur-md p-3 rounded-2xl border border-white/5"
                    >
                      <div className="flex items-center gap-2">
                        <div className={`w-1 h-1 rounded-full ${msg.role === 'user' ? 'bg-white/40' : 'bg-emerald-400'}`} />
                        <span className="font-display text-[7px] uppercase tracking-widest font-bold text-white/30">
                          {msg.role === 'user' ? profile.name : "Neural Tutor"}
                        </span>
                      </div>
                      <p className="font-sans font-light text-xs text-white/80 leading-relaxed">
                        {msg.content}
                      </p>
                    </motion.div>
                  ))
                )}
              </div>
            </div>

            {/* Controls Overlay - Adjusted for portrait */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 px-8 py-4 glass-dark rounded-full border border-white/10 backdrop-blur-2xl z-30">
              <button 
                onClick={() => setIsMuted(!isMuted)} 
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                  isMuted ? 'bg-white text-black' : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {isMuted ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
              
              <button 
                onClick={() => setIsVideoOff(!isVideoOff)} 
                className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                  isVideoOff ? 'bg-white text-black' : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {isVideoOff ? <VideoOff size={18} /> : <Video size={18} />}
              </button>

              <button 
                onClick={() => setFacingMode(prev => prev === 'user' ? 'environment' : 'user')} 
                className="w-12 h-12 rounded-full bg-white/10 text-white hover:bg-white/20 flex items-center justify-center transition-all"
                title="Switch Camera"
              >
                <RefreshCw size={18} />
              </button>

              <div className="w-px h-6 bg-white/10" />

              <button 
                onClick={endCall} 
                className="w-12 h-12 rounded-full bg-rose-500 text-white flex items-center justify-center hover:bg-rose-600 hover:scale-110 transition-all shadow-xl"
              >
                <PhoneOff size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
