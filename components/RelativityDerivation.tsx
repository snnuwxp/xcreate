import React, { useState, useEffect, useRef } from 'react';

const DERIVATION_STEPS = [
  "// 监测到引力异常 (GRAVITATIONAL ANOMALY)",
  "// 正在初始化广义相对论解析协议...",
  "测量度规张量 (Metric Tensor) g_uv",
  "ds² = g_uv dx^u dx^v",
  "计算克里斯托费尔联络 Γ^λ_uv...",
  "Γ^λ_uv = ½g^λσ (∂_u g_σv + ∂_v g_σu - ∂_σ g_uv)",
  "推导黎曼曲率张量 (Riemann Tensor)...",
  "R^ρ_σuv = ∂_u Γ^ρ_vσ - ∂_v Γ^ρ_uσ + Γ^ρ_uλ Γ^λ_vσ - Γ^ρ_vλ Γ^λ_uσ",
  "缩并至里奇张量 (Ricci Tensor) R_uv...",
  "R_uv = R^λ_uλv",
  "计算标量曲率 (Scalar Curvature) R = g^uv R_uv",
  "构建爱因斯坦张量 G_uv...",
  "G_uv = R_uv - ½Rg_uv",
  "场方程建立完毕:",
  "G_uv + Λg_uv = (8πG/c⁴) T_uv",
  "求解球对称真空解...",
  "// 已锁定史瓦西解 (Schwarzschild Metric)",
  "ds² = -(1-r_s/r)c²dt² + (1-r_s/r)⁻¹dr² + r²dΩ²",
  "测定事件视界半径 r = r_s = 2GM/c²",
  "// 警告: 时间膨胀效应已达临界值"
];

const RelativityDerivation: React.FC = () => {
  const [lines, setLines] = useState<string[]>([]);
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [currentCharIndex, setCurrentCharIndex] = useState(0);
  
  // Use refs for timers to clear them properly
  const typeTimerRef = useRef<number>(0);

  useEffect(() => {
    if (currentLineIndex >= DERIVATION_STEPS.length) {
      // Loop or stop. Let's restart after a long pause.
      const resetTimer = setTimeout(() => {
        setLines([]);
        setCurrentLineIndex(0);
        setCurrentCharIndex(0);
      }, 5000);
      return () => clearTimeout(resetTimer);
    }

    const currentText = DERIVATION_STEPS[currentLineIndex];

    if (currentCharIndex < currentText.length) {
      // Typing current line
      typeTimerRef.current = window.setTimeout(() => {
        setCurrentCharIndex((prev) => prev + 1);
      }, 30 + Math.random() * 50); // Random typing speed
    } else {
      // Line finished, wait then move to next
      typeTimerRef.current = window.setTimeout(() => {
        setLines((prev) => [...prev, currentText]);
        setCurrentLineIndex((prev) => prev + 1);
        setCurrentCharIndex(0);
      }, 800);
    }

    return () => clearTimeout(typeTimerRef.current);
  }, [currentLineIndex, currentCharIndex]);

  // Current line being typed (not yet in 'lines' array)
  const typingLine = DERIVATION_STEPS[currentLineIndex]?.substring(0, currentCharIndex) || "";

  return (
    <div className="absolute top-1/2 left-1/2 -translate-y-1/2 translate-x-[20%] md:translate-x-[60%] w-[300px] md:w-[400px] pointer-events-none z-5">
      {/* Connector Line to Center */}
      <div className="absolute top-0 -left-12 md:-left-24 w-12 md:w-24 h-[1px] bg-cyan-500/30 flex items-center">
        <div className="w-1 h-1 bg-cyan-400 rounded-full absolute -left-1 shadow-[0_0_10px_#22d3ee]"></div>
      </div>
      
      {/* Code Container */}
      <div className="bg-black/40 backdrop-blur-sm border-l-2 border-cyan-500/30 p-4 font-['Space_Mono'] text-xs md:text-sm text-cyan-400/80 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
        <div className="mb-2 text-cyan-600 text-[10px] tracking-widest border-b border-cyan-900/50 pb-1">
          SYS.ANALYSIS // RELATIVITY_ENG
        </div>
        
        <div className="flex flex-col space-y-1 h-[300px] overflow-hidden mask-image-linear-gradient">
          {lines.slice(-10).map((line, i) => (
            <div key={i} className="opacity-60">{line}</div>
          ))}
          <div className="text-cyan-200 drop-shadow-[0_0_5px_rgba(34,211,238,0.8)]">
            {typingLine}<span className="inline-block w-2 h-4 bg-cyan-400 ml-1 animate-pulse align-middle"></span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RelativityDerivation;