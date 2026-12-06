/**
 * The TT (travelling ticket examiner). Pure SVG, animated by CSS classes:
 * .is-walking swings the legs, .is-talking moves the mouth, .is-punching swings the arm.
 */
export function Conductor({ className = '', title }: { className?: string; title?: string }) {
  return (
    <svg
      className={`tt ${className}`}
      viewBox="0 0 100 172"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {/* shadow */}
      <ellipse cx="50" cy="166" rx="26" ry="4" fill="rgba(0,0,0,.35)" />
      {/* legs */}
      <g className="tt__leg tt__leg--l">
        <rect x="37" y="118" width="11" height="40" rx="3" fill="#18244a" />
        <ellipse cx="41" cy="160" rx="9" ry="4.5" fill="#0b0b0b" />
      </g>
      <g className="tt__leg tt__leg--r">
        <rect x="52" y="118" width="11" height="40" rx="3" fill="#18244a" />
        <ellipse cx="59" cy="160" rx="9" ry="4.5" fill="#0b0b0b" />
      </g>
      {/* back arm */}
      <path d="M28 78 C20 92 19 104 21 116" stroke="#1f3366" strokeWidth="10" strokeLinecap="round" fill="none" />
      <circle cx="21" cy="118" r="5" fill="#c98b5d" />
      {/* coat */}
      <path d="M30 72 Q50 64 70 72 L75 124 Q50 130 25 124 Z" fill="#1f3366" />
      <path d="M41 71 L50 92 L59 71 Q50 68 41 71 Z" fill="#f1ece2" />
      <path d="M48.3 74 L51.7 74 L53 92 L50 97 L47 92 Z" fill="#ff2b2b" />
      <path d="M41 71 L50 92 L45 96 L36 74 Z" fill="#2a427d" />
      <path d="M59 71 L50 92 L55 96 L64 74 Z" fill="#2a427d" />
      <circle cx="44" cy="104" r="2" fill="#ffb020" />
      <circle cx="56" cy="104" r="2" fill="#ffb020" />
      <circle cx="44" cy="114" r="2" fill="#ffb020" />
      <circle cx="56" cy="114" r="2" fill="#ffb020" />
      <rect x="62" y="84" width="9" height="6" rx="1" fill="#ffb020" />
      <rect x="25" y="121" width="50" height="4" fill="#111a38" />
      {/* head */}
      <rect x="45" y="62" width="10" height="8" fill="#b97b50" />
      <circle cx="33.5" cy="52" r="3.5" fill="#b97b50" />
      <circle cx="66.5" cy="52" r="3.5" fill="#b97b50" />
      <circle cx="50" cy="50" r="16" fill="#c98b5d" />
      <g className="tt__eyes">
        <ellipse cx="44" cy="48" rx="1.8" ry="2.2" fill="#0b0b0b" />
        <ellipse cx="56" cy="48" rx="1.8" ry="2.2" fill="#0b0b0b" />
      </g>
      <path d="M41.5 44 L46 43" stroke="#2a1a10" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M54 43 L58.5 44" stroke="#2a1a10" strokeWidth="1.4" strokeLinecap="round" />
      <ellipse cx="50" cy="53" rx="2.3" ry="2" fill="#a8693f" />
      <ellipse className="tt__mouth" cx="50" cy="60.5" rx="3" ry="1.2" fill="#5a1f14" />
      <path d="M39.5 57.5 Q44 53.5 50 56.5 Q56 53.5 60.5 57.5 Q56 59.5 50 57.8 Q44 59.5 39.5 57.5 Z" fill="#1a1110" />
      {/* cap */}
      <path d="M32 40 Q31 27 50 26 Q69 27 68 40 Z" fill="#18244a" />
      <rect x="32" y="37" width="36" height="5" fill="#ff2b2b" />
      <path d="M33 42 Q50 46 69 41 L71 44 Q50 50 31 45 Z" fill="#0b0b0b" />
      <circle cx="50" cy="32" r="3.2" fill="#ffb020" />
      {/* front arm with ticket punch */}
      <g className="tt__arm">
        <path d="M70 78 C80 72 86 64 87 56" stroke="#1f3366" strokeWidth="10" strokeLinecap="round" fill="none" />
        <circle cx="87" cy="53" r="5" fill="#c98b5d" />
        <g className="tt__ticket">
          <rect x="80" y="33" width="17" height="11" rx="1.5" fill="#f1ece2" stroke="#0b0b0b" strokeWidth="1" />
          <rect x="80" y="33" width="4" height="11" fill="#ff2b2b" />
          <circle cx="91" cy="38.5" r="1.6" fill="#0b0b0b" />
        </g>
      </g>
    </svg>
  );
}
