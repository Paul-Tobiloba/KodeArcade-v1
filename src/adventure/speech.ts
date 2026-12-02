// Read-aloud for Adventure, using the device's built-in voice (the Web Speech API). Nothing is
// recorded or sent anywhere. Younger tracks speak automatically; everyone can mute it, and the
// choice is remembered on this device.
const KEY = 'kodearcade-adventure-voice';
type Listener = (on: boolean) => void;
const listeners = new Set<Listener>();

export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
export function voiceOn(): boolean { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } }
export function setVoice(on: boolean) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* the choice lasts for this visit */ }
  if (!on) stopSpeaking();
  listeners.forEach(l => l(on));
}
export function onVoiceChange(l: Listener) { listeners.add(l); return () => { listeners.delete(l); }; }

/** Turn on-screen text into something a voice reads well: no backticks, blanks said as "blank". */
export function forSpeech(text: string): string {
  return text
    .replace(/`([^`]*)`/g, '$1')
    .replace(/_{2,}/g, ' blank ')
    .replace(/==/g, ' equals ')
    .replace(/!=/g, ' is not ')
    .replace(/\+=/g, ' plus equals ')
    .replace(/-=/g, ' minus equals ')
    .replace(/→/g, ', then ')
    .replace(/[★•]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

let chosen: SpeechSynthesisVoice | null | undefined;
function pickVoice(): SpeechSynthesisVoice | null {
  if (chosen !== undefined) return chosen;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const english = voices.filter(v => /^en(-|_|$)/i.test(v.lang));
  chosen = english.find(v => /natural|online|neural/i.test(v.name)) ?? english.find(v => /en-GB|en-NG|en-US/i.test(v.lang)) ?? english[0] ?? null;
  return chosen;
}

/** Speak text now, replacing anything already being read. `force` speaks even when muted (a tapped speaker button). */
export function speak(text: string, force = false) {
  if (!canSpeak() || (!force && !voiceOn())) return;
  const words = forSpeech(text);
  if (!words) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(words);
  const v = pickVoice();
  if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB';
  u.rate = .92; u.pitch = 1.05;
  window.speechSynthesis.speak(u);
}
export function stopSpeaking() { if (canSpeak()) window.speechSynthesis.cancel(); }
