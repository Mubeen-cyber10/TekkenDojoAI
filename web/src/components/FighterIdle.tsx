/** Lightweight 2D fighter silhouette (original SVG) with CSS idle bounce.
 * Used in modals and as the WebGL fallback. */
export default function FighterIdle({ size = 160, pose = "idle", className = "" }: { size?: number; pose?: "idle" | "punch"; className?: string }) {
  return (
    <div className={`fighter2d ${pose} ${className}`} style={{ width: size, height: size * 1.4 }} aria-hidden="true">
      <style>{`
        .fighter2d svg{width:100%;height:100%;overflow:visible}
        .fighter2d .body{animation:f2d-bob 1.1s ease-in-out infinite;transform-origin:50% 90%}
        .fighter2d .armF{animation:f2d-guard 1.1s ease-in-out infinite;transform-origin:60px 58px}
        .fighter2d.punch .armF{animation:f2d-punch .7s cubic-bezier(.2,.9,.3,1) infinite}
        @keyframes f2d-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(3px)}}
        @keyframes f2d-guard{0%,100%{transform:rotate(0)}50%{transform:rotate(-4deg)}}
        @keyframes f2d-punch{0%,100%{transform:rotate(0) translateX(0)}35%{transform:rotate(-70deg) translateX(10px)}}
        @media (prefers-reduced-motion:reduce){.fighter2d .body,.fighter2d .armF{animation:none}}
      `}</style>
      <svg viewBox="0 0 120 168">
        <ellipse cx="60" cy="162" rx="36" ry="5" fill="#000" opacity=".55" />
        <g className="body">
          <circle cx="62" cy="24" r="12" fill="#2a2523" stroke="#e23a52" strokeWidth="1.5" />
          <path d="M57 20h14" stroke="#b3122e" strokeWidth="3" />
          <path d="M48 40 Q62 34 76 40 L72 86 L52 86 Z" fill="#221e1c" stroke="#ebe4d8" strokeOpacity=".25" />
          <path d="M52 86 L42 128 L36 158 M72 86 L80 124 L90 158" stroke="#1d1918" strokeWidth="13" strokeLinecap="round" fill="none" />
          <path d="M52 86 L42 128 L36 158 M72 86 L80 124 L90 158" stroke="#ebe4d8" strokeOpacity=".15" strokeWidth="1" fill="none" />
          <rect x="50" y="82" width="24" height="6" fill="#b3122e" />
          <path d="M50 44 L36 64 L46 72" stroke="#2a2523" strokeWidth="9" strokeLinecap="round" fill="none" />
          <circle cx="47" cy="72" r="6" fill="#b3122e" />
          <g className="armF">
            <path d="M72 44 L84 60 L74 66" stroke="#2a2523" strokeWidth="9" strokeLinecap="round" fill="none" />
            <circle cx="74" cy="66" r="6.5" fill="#e23a52" />
          </g>
        </g>
      </svg>
    </div>
  );
}
