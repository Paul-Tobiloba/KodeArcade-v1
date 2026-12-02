/** Byte, front view, drawn from the model sheet: expressions come only from the eyes. */
export function ByteFace({ mood = 'normal', className = 'adv-byte-face', ...place }: { mood?: 'normal' | 'happy' | 'sad'; className?: string; x?: number; y?: number; width?: number; height?: number }) {
  return <svg className={className} viewBox="-34 -52 68 92" aria-hidden="true" {...place}>
    <path d="M0 -30v-12" stroke="#241259" strokeWidth="3.5" strokeLinecap="round" /><circle className="adv-antenna-dot" cy="-45" r="6" fill={mood === 'sad' ? '#9a94b5' : '#f26b5e'} stroke="#241259" strokeWidth="3" />
    <rect x="-30" y="-30" width="60" height="44" rx="17" fill="#fff" stroke="#241259" strokeWidth="3.5" />
    <rect x="-21" y="-21" width="42" height="26" rx="10" fill="#241259" />
    {mood === 'happy' ? <path d="M-14 -6q5-7 10 0M4 -6q5-7 10 0" stroke="#5fe3d0" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      : mood === 'sad' ? <path d="M-14 -11q5 5 10 0M4 -11q5 5 10 0" stroke="#5fe3d0" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      : <g className="adv-blink"><ellipse cx="-9" cy="-8" rx="4.5" ry="6" fill="#5fe3d0" /><ellipse cx="9" cy="-8" rx="4.5" ry="6" fill="#5fe3d0" /></g>}
    <rect x="-20" y="16" width="40" height="22" rx="9" fill="#e9e4ff" stroke="#241259" strokeWidth="3" /><circle cy="27" r="5" fill="#f6c445" />
  </svg>;
}
