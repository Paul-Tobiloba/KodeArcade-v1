// Shared helpers for characters played from Rive files.
import { useEffect, useState } from 'react';

/**
 * On by default. The free-plan exports play a Rive intro first, so each player stays mounted
 * and a drawing covers it until the character appears. localStorage 'kodearcade-rive' = 'off'
 * shows drawings only.
 */
const RIVE_DEFAULT_ON = true;
export const riveAllowed = () => { try { const v = localStorage.getItem('kodearcade-rive'); return v ? v === 'on' : RIVE_DEFAULT_ON; } catch { return RIVE_DEFAULT_ON; } };
export const prefersStill = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

/**
 * True once the character is really on the canvas. The free-plan Rive intro is a black panel
 * with a small logo (letterboxed when the canvas is a different shape). So: look down the middle
 * of the canvas, and call it shown once something is painted there and most of it isn't black.
 */
/** `running` is anything that is set once the file is playing, like its View Model or the Rive object. */
export function useIntroCleared(running: unknown, canvas: HTMLCanvasElement | null, onShown?: () => void) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!running || !canvas || shown) return;
    const started = Date.now();
    const id = setInterval(() => {
      let clear = false;
      try {
        const g = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
        const column = g ? g.getImageData(Math.floor(w / 2), Math.floor(h * 0.15), 1, Math.max(1, Math.floor(h * 0.8))).data : null;
        let painted = 0, dark = 0;
        if (column) for (let i = 0; i < column.length; i += 4) if (column[i + 3] > 128) { painted++; if (Math.max(column[i], column[i + 1], column[i + 2]) < 28) dark++; }
        clear = painted > 2 && dark / painted < 0.4;
      } catch { /* unreadable: keep waiting */ }
      if (clear) { setShown(true); onShown?.(); clearInterval(id); }
      else if (Date.now() - started > 45000) clearInterval(id);
    }, 250);
    return () => clearInterval(id);
  }, [running, canvas, shown, onShown]);
  return shown;
}
