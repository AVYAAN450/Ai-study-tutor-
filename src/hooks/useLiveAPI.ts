import { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

function pcm16ToFloat32(pcmData: Int16Array): Float32Array {
  const float32 = new Float32Array(pcmData.length);
  for (let i = 0; i < pcmData.length; i++) {
    float32[i] = pcmData[i] / 32768.0;
  }
  return float32;
}

function float32ToPcm16(float32: Float32Array): Int16Array {
  const pcm16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
  }
  return pcm16;
}

function base64ToPcm16(base64: string): Int16Array {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new Int16Array(bytes.buffer);
}

function pcm16ToBase64(pcm16: Int16Array): string {
  const bytes = new Uint8Array(pcm16.buffer);
  let binaryString = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binaryString += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binaryString);
}

export function useLiveAPI() {
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [messages, setMessages] = useState<{role: string, content: string}[]>([]);
  
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextPlayTimeRef = useRef<number>(0);
  const speakingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const isMutedRef = useRef(isMuted);
  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  const connect = useCallback(async () => {
    try {
      audioContextRef.current = new AudioContext({ sampleRate: 16000 });
      nextPlayTimeRef.current = audioContextRef.current.currentTime;

      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      const source = audioContextRef.current.createMediaStreamSource(streamRef.current);
      processorRef.current = audioContextRef.current.createScriptProcessor(2048, 1, 1);

      const gainNode = audioContextRef.current.createGain();
      gainNode.gain.value = 0;
      processorRef.current.connect(gainNode);
      gainNode.connect(audioContextRef.current.destination);
      source.connect(processorRef.current);

      const sessionPromise = ai.live.connect({
        model: "gemini-2.5-flash-native-audio-preview-09-2025",
        callbacks: {
          onopen: () => {
            setIsConnected(true);
            setMessages([]);
          },
          onmessage: async (message: LiveServerMessage) => {
            const parts = message.serverContent?.modelTurn?.parts;
            if (parts) {
              for (const part of parts) {
                if (part.inlineData?.data && audioContextRef.current) {
                  setIsSpeaking(true);
                  if (speakingTimeoutRef.current) clearTimeout(speakingTimeoutRef.current);
                  
                  const base64Audio = part.inlineData.data;
                  const pcm16 = base64ToPcm16(base64Audio);
                  const float32 = pcm16ToFloat32(pcm16);
                  const audioBuffer = audioContextRef.current.createBuffer(1, float32.length, 24000);
                  audioBuffer.getChannelData(0).set(float32);
                  
                  const playSource = audioContextRef.current.createBufferSource();
                  playSource.buffer = audioBuffer;
                  playSource.connect(audioContextRef.current.destination);
                  
                  if (nextPlayTimeRef.current < audioContextRef.current.currentTime) {
                    nextPlayTimeRef.current = audioContextRef.current.currentTime;
                  }
                  playSource.start(nextPlayTimeRef.current);
                  
                  const duration = audioBuffer.duration;
                  const delayUntilEnd = (nextPlayTimeRef.current - audioContextRef.current.currentTime) + duration;
                  
                  speakingTimeoutRef.current = setTimeout(() => {
                    setIsSpeaking(false);
                  }, delayUntilEnd * 1000);

                  nextPlayTimeRef.current += duration;
                }
                
                if (part.text) {
                  setMessages(prev => {
                    const lastMsg = prev[prev.length - 1];
                    if (lastMsg && lastMsg.role === 'model') {
                      return [...prev.slice(0, -1), { ...lastMsg, content: lastMsg.content + part.text }];
                    }
                    return [...prev, { role: 'model', content: part.text }];
                  });
                }
              }
            }

            if (message.serverContent?.interrupted && audioContextRef.current) {
              nextPlayTimeRef.current = audioContextRef.current.currentTime;
              setIsSpeaking(false);
              if (speakingTimeoutRef.current) clearTimeout(speakingTimeoutRef.current);
            }
          },
          onerror: (error) => {
            console.error("Live API Error:", error);
            disconnect();
          },
          onclose: () => {
            disconnect();
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction: `You are a talking AI tutor appearing on video.
          STYLE:
          - Speak in Hinglish (a mix of Hindi and English) as it's more comfortable for Indian students.
          - Speak naturally like a real teacher.
          - Short sentences (for voice clarity).
          - Slightly strict but encouraging.
          
          RULES:
          - Explain step-by-step verbally.
          - Pause between steps (simulate real teaching).
          - Ask questions like:
            "Did you understand this step?"
            "Try solving this part"
          
          AVOID:
          - Long paragraphs.
          - Complex words.
          - Robotic tone.`,
        },
      });

      processorRef.current.onaudioprocess = (e) => {
        if (isMutedRef.current) return;
        const inputData = e.inputBuffer.getChannelData(0);
        const pcm16 = float32ToPcm16(inputData);
        const base64 = pcm16ToBase64(pcm16);
        
        sessionPromise.then((session) => {
          session.sendRealtimeInput({
            media: { data: base64, mimeType: 'audio/pcm;rate=16000' }
          });
        }).catch(console.error);
      };

      sessionRef.current = await sessionPromise;

    } catch (error) {
      console.error("Failed to connect Live API:", error);
      disconnect();
    }
  }, []); // Removed isMuted dependency

  const disconnect = useCallback(() => {
    setIsConnected(false);
    setIsSpeaking(false);
    setMessages([]);
    if (speakingTimeoutRef.current) clearTimeout(speakingTimeoutRef.current);
    
    if (sessionRef.current) {
      try {
        sessionRef.current.close?.();
      } catch (e) {}
      sessionRef.current = null;
    }

    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
  }, []);

  const sendVideoFrame = useCallback((base64Jpeg: string) => {
    if (!sessionRef.current || !isConnected) return;
    
    const base64Data = base64Jpeg.split(',')[1];
    
    sessionRef.current.sendRealtimeInput({
      media: { data: base64Data, mimeType: 'image/jpeg' }
    });
  }, [isConnected]);

  return {
    isConnected,
    isMuted,
    setIsMuted,
    isSpeaking,
    messages,
    connect,
    disconnect,
    sendVideoFrame
  };
}
