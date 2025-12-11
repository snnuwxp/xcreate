import React from 'react';

interface SpaceCatProps {
  isWarping: boolean;
  variant?: 'cockpit' | 'horizon';
}

const SpaceCat: React.FC<SpaceCatProps> = ({ isWarping, variant = 'cockpit' }) => {
  const isHorizon = variant === 'horizon';

  return (
    <div className={`
      pointer-events-none transition-all duration-1000 ease-in-out
      ${isHorizon 
        ? 'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[5] w-32 h-32 md:w-48 md:h-48 opacity-90 mix-blend-lighten' 
        : `fixed bottom-0 left-4 md:left-10 z-20 w-48 h-48 md:w-64 md:h-64 ${isWarping ? 'translate-y-2 scale-95 opacity-80' : 'translate-y-0 scale-100 opacity-100'}`
      }
    `}>
      <style>
        {`
          @keyframes tailWag {
            0% { transform: rotate(0deg); }
            25% { transform: rotate(-5deg); }
            75% { transform: rotate(5deg); }
            100% { transform: rotate(0deg); }
          }
          @keyframes float {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-10px); }
          }
          @keyframes tumble {
            0% { transform: rotate(0deg) scale(0.8); }
            50% { transform: rotate(180deg) scale(0.9); }
            100% { transform: rotate(360deg) scale(0.8); }
          }
          @keyframes blink {
            0%, 96%, 100% { transform: scaleY(1); }
            98% { transform: scaleY(0.1); }
          }
          .cat-tail {
            transform-origin: bottom center;
            animation: tailWag 4s infinite ease-in-out;
          }
          .cat-body {
            /* If in horizon, we tumble the whole SVG container instead */
            animation: ${isHorizon ? 'none' : 'float 6s infinite ease-in-out'};
          }
          .cat-eye {
            transform-origin: center;
            animation: blink 4s infinite;
          }
          .cat-container {
             animation: ${isHorizon ? 'tumble 20s infinite linear' : 'none'};
             transform-origin: center center;
             width: 100%;
             height: 100%;
          }
        `}
      </style>
      
      {/* Container for the cat */}
      <div className="cat-container relative">
        {/* Dashboard reflection/glow - only in cockpit */}
        {!isHorizon && (
          <div className="absolute bottom-0 w-full h-1/3 bg-cyan-900/20 blur-xl rounded-full"></div>
        )}

        {/* Horizon Glow - only in horizon */}
        {isHorizon && (
           <div className="absolute inset-0 bg-orange-500/20 blur-3xl rounded-full animate-pulse"></div>
        )}

        <svg viewBox="0 0 200 200" className={`w-full h-full drop-shadow-2xl ${isHorizon ? 'filter contrast-125 brightness-110' : ''}`}>
          <g className="cat-body">
            {/* Tail */}
            <path 
              d="M140 150 Q 160 120, 150 90 T 140 50" 
              className="cat-tail"
              fill="none" 
              stroke={isHorizon ? "#475569" : "#334155"} 
              strokeWidth="12" 
              strokeLinecap="round"
            />
            
            {/* Body */}
            <ellipse cx="100" cy="160" rx="50" ry="40" fill={isHorizon ? "#334155" : "#1e293b"} />
            
            {/* Head */}
            <g transform="translate(0, -10)">
                <circle cx="100" cy="100" r="35" fill={isHorizon ? "#334155" : "#1e293b"} />
                
                {/* Ears */}
                <path d="M75 80 L65 50 L95 70 Z" fill={isHorizon ? "#334155" : "#1e293b"} />
                <path d="M125 80 L135 50 L105 70 Z" fill={isHorizon ? "#334155" : "#1e293b"} />
                
                {/* Inner Ears */}
                <path d="M78 78 L70 60 L90 72 Z" fill="#475569" />
                <path d="M122 78 L130 60 L110 72 Z" fill="#475569" />
                
                {/* Eyes */}
                <g className="cat-eye">
                    <ellipse cx="90" cy="100" rx="8" ry="6" fill="#fbbf24" />
                    <ellipse cx="90" cy="100" rx="2" ry="4" fill="#000" />
                </g>
                <g className="cat-eye" style={{ animationDelay: '0.1s' }}>
                    <ellipse cx="110" cy="100" rx="8" ry="6" fill="#fbbf24" />
                    <ellipse cx="110" cy="100" rx="2" ry="4" fill="#000" />
                </g>
                
                {/* Nose */}
                <path d="M97 110 L103 110 L100 114 Z" fill="pink" />
                
                {/* Space Helmet Glass Reflection */}
                <circle cx="100" cy="100" r="40" fill="url(#helmetGradient)" opacity="0.4" stroke={isHorizon ? "#fb923c" : "#a5f3fc"} strokeWidth="1" />
            </g>
          </g>

          <defs>
            <linearGradient id="helmetGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity={isHorizon ? "0.6" : "0.8"} />
              <stop offset="50%" stopColor={isHorizon ? "#fb923c" : "#a5f3fc"} stopOpacity="0.1" />
              <stop offset="100%" stopColor={isHorizon ? "#fb923c" : "#a5f3fc"} stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
};

export default SpaceCat;