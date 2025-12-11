import React, { useState, useEffect } from 'react';

// Returns a formatted time string
const useTime = () => {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return time;
};

const Overlay: React.FC = () => {
  const time = useTime();

  return (
    <div className="fixed inset-0 pointer-events-none z-10 p-6 flex flex-col justify-between">
      {/* Top Bar */}
      <div className="flex justify-between items-start">
        <div>
           <h1 className="font-['Syncopate'] font-bold text-2xl md:text-4xl text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]">
            LUMINA
          </h1>
          <div className="text-cyan-800 text-[10px] md:text-xs font-['Space_Mono'] tracking-[0.2em] mt-1">
            VOYAGER SYSTEM // ORBITAL
          </div>
        </div>
        
        <div className="text-right">
          <div className="text-cyan-500 font-['Space_Mono'] text-sm md:text-xl">
            {time.toLocaleTimeString([], { hour12: false })}
          </div>
          <div className="text-cyan-900 text-[10px] tracking-widest">
            UTC // SYNCED
          </div>
        </div>
      </div>

      {/* Crosshairs & Decorative Lines */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px] opacity-20">
         <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1px] h-4 bg-cyan-500"></div>
         <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[1px] h-4 bg-cyan-500"></div>
         <div className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-[1px] bg-cyan-500"></div>
         <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-[1px] bg-cyan-500"></div>
         
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full border border-cyan-500"></div>
      </div>
      
      {/* Side Data (Desktop Only) */}
      <div className="absolute top-1/3 left-6 hidden md:block">
        <div className="space-y-2">
            {[75, 40, 90, 25].map((val, i) => (
                <div key={i} className="flex items-center gap-2">
                    <div className="w-16 h-[2px] bg-cyan-900">
                        <div className="h-full bg-cyan-500" style={{ width: `${val}%` }}></div>
                    </div>
                    <span className="text-[10px] text-cyan-700 font-['Space_Mono']">SYS_{i}</span>
                </div>
            ))}
        </div>
      </div>

      {/* Bottom status text */}
      <div className="w-full text-center pb-16 md:pb-0">
          <div className="text-cyan-900/50 text-[10px] font-['Space_Mono'] tracking-[0.5em]">
              TRAJECTORY STABLE // LIGHT SPEED NOMINAL
          </div>
      </div>
    </div>
  );
};

export default Overlay;
