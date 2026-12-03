// Optional SVG performance adapter. The host supplies time, state and logical counts.
// This module does not schedule frames, move world objects, award items, or play sound.
export function applyPropPose(svg, {
  elapsed = 0, playbackRate = 1, state = 'idle', charge = 0, progress = 1,
  reducedMotion = false, isActive = false, isCollectible = false,
} = {}) {
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const t = Math.max(0, elapsed) * clamp(playbackRate, .1, 4);
  const root = svg.querySelector('#prop-root');
  const rotor = svg.querySelector('#rotor');
  const fill = svg.querySelector('#fill');
  const lid = svg.querySelector('#lid');
  const f = clamp(t / .32);
  if (root) {
    const gone = state === 'collected' || (state === 'collect' && (reducedMotion || f >= 1));
    const scale = gone ? 0 : state === 'collect' ? 1 - f
      : state === 'complete' && !reducedMotion ? 1 + Math.sin(clamp(t / .5) * Math.PI) * .07 : 1;
    const bob = !reducedMotion && isCollectible && state === 'idle' ? -2 * Math.sin(t * Math.PI * 2 / 1.4) : 0;
    root.setAttribute('transform', `translate(0 ${bob}) rotate(${state === 'collect' && !reducedMotion ? f * 126 : 0}) scale(${scale})`);
  }
  if (rotor) {
    const motion = !reducedMotion && (isActive || state === 'activate');
    // Belts and ripples translate locally; wheel, gear and blender rotors rotate.
    const kind = svg.querySelector('title')?.textContent;
    rotor.setAttribute('transform', kind === 'Conveyor' || kind === 'River'
      ? `translate(${motion ? (t * 20) % 10 : 0} 0)` : `rotate(${motion ? t * 458.37 : 0})`);
  }
  if (fill) {
    const kind = svg.querySelector('title')?.textContent;
    if (kind === 'KeyPanel') {
      fill.setAttribute('transform', 'scale(1)');
      fill.setAttribute('opacity', isActive ? '1' : '.55');
    } else {
      const bounds = fill.getBBox();
      const pivot = bounds.y + bounds.height;
      fill.setAttribute('transform', `translate(0 ${pivot}) scale(1 ${clamp(charge)}) translate(0 ${-pivot})`);
    }
  }
  if (lid) lid.setAttribute('transform', `translate(0 ${reducedMotion ? 0 : -18 * (1 - clamp(progress))})`);
  for (let i = 1; i <= 5; i++) {
    svg.querySelector(`#charge${i}`)?.setAttribute('visibility', charge >= i / 5 ? 'visible' : 'hidden');
  }
}
