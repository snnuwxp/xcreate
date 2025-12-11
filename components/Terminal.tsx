import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, MessageRole } from '../types';
import { Send, Cpu, ChevronRight, Minimize2, Maximize2 } from 'lucide-react';

interface TerminalProps {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  isLoading: boolean;
  streamingContent: string;
}

const Terminal: React.FC<TerminalProps> = ({ messages, onSendMessage, isLoading, streamingContent }) => {
  const [input, setInput] = useState('');
  const [isMinimized, setIsMinimized] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent, isMinimized]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input);
    setInput('');
  };

  return (
    <div className={`
      fixed bottom-0 left-0 right-0 md:left-1/2 md:-translate-x-1/2 md:bottom-8
      w-full md:w-[800px] z-10 transition-all duration-500 ease-in-out
      ${isMinimized ? 'h-16' : 'h-[70vh] md:h-[600px]'}
    `}>
      <div className="
        w-full h-full flex flex-col
        bg-black/60 backdrop-blur-md
        border border-cyan-900/50 rounded-t-lg md:rounded-lg
        shadow-[0_0_30px_rgba(8,145,178,0.2)]
        overflow-hidden
      ">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2 bg-cyan-950/30 border-b border-cyan-900/50 cursor-pointer"
             onClick={() => setIsMinimized(!isMinimized)}>
          <div className="flex items-center gap-2 text-cyan-400">
            <Cpu size={16} className={isLoading ? 'animate-pulse' : ''} />
            <span className="font-['Space_Mono'] text-xs tracking-widest uppercase">
              Lumina Nav Sys v2.5 // {isLoading ? 'PROCESSING' : 'ONLINE'}
            </span>
          </div>
          <button className="text-cyan-400 hover:text-white transition-colors">
            {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
          </button>
        </div>

        {/* Chat Area */}
        {!isMinimized && (
          <div className="flex-1 overflow-y-auto p-4 space-y-6 font-['Space_Mono'] scrollbar-hide">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-cyan-700 opacity-50 select-none">
                <div className="text-4xl mb-4">❖</div>
                <p>System Initialized.</p>
                <p>Awaiting coordinates or inquiry.</p>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === MessageRole.USER ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`
                    max-w-[85%] md:max-w-[70%] p-3 text-sm md:text-base leading-relaxed
                    ${msg.role === MessageRole.USER
                      ? 'bg-cyan-900/20 text-cyan-100 border-r-2 border-cyan-500 text-right'
                      : 'text-cyan-300 drop-shadow-[0_0_5px_rgba(34,211,238,0.3)]'
                    }
                  `}
                >
                  {msg.role === MessageRole.MODEL && (
                    <span className="text-xs text-cyan-600 block mb-1 tracking-widest">
                      // AI_CORE
                    </span>
                  )}
                  {msg.text.split('\n').map((line, i) => (
                    <p key={i} className="mb-1">{line}</p>
                  ))}
                </div>
              </div>
            ))}

            {/* Streaming Message */}
            {isLoading && (
               <div className="flex justify-start">
               <div className="max-w-[85%] md:max-w-[70%] p-3 text-sm md:text-base text-cyan-300">
                 <span className="text-xs text-cyan-600 block mb-1 tracking-widest animate-pulse">
                   // INCOMING_TRANSMISSION...
                 </span>
                 <p className="whitespace-pre-wrap">{streamingContent}<span className="inline-block w-2 h-4 bg-cyan-400 ml-1 animate-pulse"></span></p>
               </div>
             </div>
            )}
            
            <div ref={bottomRef} />
          </div>
        )}

        {/* Input Area */}
        <div className="p-3 bg-black/40 border-t border-cyan-900/50">
          <form onSubmit={handleSubmit} className="flex gap-2 items-center">
            <ChevronRight className="text-cyan-500 animate-pulse" size={20} />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter command or inquiry..."
              className="flex-1 bg-transparent border-none outline-none text-cyan-100 placeholder-cyan-800 font-['Space_Mono']"
              autoFocus
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="p-2 text-cyan-500 hover:text-cyan-300 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Terminal;
