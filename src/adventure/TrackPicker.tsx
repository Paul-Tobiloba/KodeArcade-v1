// The Adventure front door: choose an age track. Each track has its own journey map, worlds
// and saved progress. Tracks without any built worlds yet show as coming soon.
import type { ReactNode } from 'react';

export type TrackId = 'little' | 'explorers' | 'creators';
export type TrackInfo = { id: TrackId; name: string; grades: string; how: string; blurb: string; tone: string; dark: string };
export const TRACKS: TrackInfo[] = [
  { id: 'little', name: 'Little Coders', grades: 'Grades 1–2', how: 'Tap picture arrows', blurb: 'Tap arrows to plan the path, press play, and watch your friend hop. No reading needed: everything is read aloud.', tone: '#ffe3b0', dark: '#a85a00' },
  { id: 'explorers', name: 'Code Explorers', grades: 'Grades 3–4', how: 'Snap blocks together', blurb: 'Snap colourful blocks together to move, repeat, choose and fix things around Robot City.', tone: '#d9f5ec', dark: '#0f7f74' },
  { id: 'creators', name: 'Code Creators', grades: 'Grades 5–6', how: 'Type real code', blurb: 'Write real Python-style code, or switch to blocks, across six worlds from Robot City to Game Lab.', tone: '#e9e4ff', dark: '#5136ab' },
];

type Progress = { done: number; total: number; worlds: number };
type Props = { progress: Record<TrackId, Progress>; last: TrackId | null; faces: Record<TrackId, ReactNode>; onPick: (t: TrackId) => void };

export default function TrackPicker({ progress, last, faces, onPick }: Props) {
  return <div className="adv-map-page adv-tracks-page">
    <header className="adv-bar">
      <a className="adv-bar-button" href="#/learn"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>Courses</a>
      <div className="adv-bar-title"><span className="adv-eyebrow">Adventure</span><h1>Choose your adventure</h1></div>
    </header>
    <main className="adv-tracks">
      <p className="adv-tracks-lead">Pick the adventure for your grade. Each one has its own map, friends and stars.</p>
      <ul>{TRACKS.map(t => {
        const p = progress[t.id], ready = p.worlds > 0, isLast = last === t.id;
        return <li key={t.id} className={`adv-track${isLast ? ' adv-track-last' : ''}${ready ? '' : ' adv-track-soon'}`} style={{ ['--tone' as string]: t.tone, ['--dark' as string]: t.dark }}>
          <div className="adv-track-art" aria-hidden="true">{faces[t.id]}</div>
          <div className="adv-track-body">
            <span className="adv-track-grades">{t.grades}</span>
            <h2>{t.name}</h2>
            <strong className="adv-track-how">{t.how}</strong>
            <p>{t.blurb}</p>
            {ready ? <>
              <div className="adv-progress adv-track-progress"><div style={{ width: `${p.total ? p.done / p.total * 100 : 0}%` }} /></div>
              <p className="adv-track-count">{p.done} of {p.total} stops · {p.worlds} world{p.worlds === 1 ? '' : 's'}</p>
              <button className="adv-play adv-track-go" onClick={() => onPick(t.id)}><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="#fff" /></svg>{p.done ? 'Continue' : 'Start'} {t.name}</button>
            </> : <p className="adv-track-count"><em>Coming soon</em></p>}
          </div>
        </li>;
      })}</ul>
      {/* Required by the CC BY 4.0 licence of the customer mascot. */}
      <p className="adv-credits">Customer mascot: <a href="https://rive.app/marketplace/29117-55196-fully-customizable-mascot-rig-and-dynamic-accessory-system/" target="_blank" rel="noopener noreferrer">“Blinky” by VinCrea</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>. Colour variants by KodeArcade.</p>
    </main>
  </div>;
}
