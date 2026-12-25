'use client';
// Opening video: fills the screen when someone opens the home page, then the website appears.
// Shown once per visit (browser tab). It stops by itself after UNTIL.
// To use it again: put a new video in public/intro/, change SRC and UNTIL, and change KEY.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

const SRC = '/intro/quaid-day-2026.mp4';
const UNTIL = '2026-12-27T00:00:00+05:00'; // 25 and 26 December 2026, Pakistan time
const KEY = 'coeIntro-quaid-2026';
const LABEL = 'Quaid-e-Azam Day video';
const SLOW_MS = 12000; // if the video cannot start on a slow connection, open the website

const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// Runs before the page is drawn, so nobody sees a flash of the wrong screen.
const EARLY = `try{if(Date.now()>=${new Date(UNTIL).getTime()}||sessionStorage.getItem('${KEY}'))document.documentElement.setAttribute('data-intro','off')}catch(e){}`;

function wanted() {
  if (Date.now() >= new Date(UNTIL).getTime()) return false;
  try { return !sessionStorage.getItem(KEY); } catch { return true; }
}

export default function IntroVideo() {
  const [state, setState] = useState('show'); // show, leaving, gone
  const [muted, setMuted] = useState(false);
  const [blocked, setBlocked] = useState(false); // the phone did not let the video start by itself
  const video = useRef(null);
  const box = useRef(null);

  const close = useCallback(() => {
    try { sessionStorage.setItem(KEY, '1'); } catch {}
    setState((s) => (s === 'show' ? 'leaving' : s));
  }, []);

  useBeforePaint(() => { if (!wanted()) setState('gone'); }, []);

  useEffect(() => {
    if (state !== 'show' || !wanted()) return undefined;
    const v = video.current;
    let live = true;
    const start = async () => {
      try { v.muted = false; await v.play(); return; } catch (e) { if (!live || e?.name === 'AbortError') return; }
      try { v.muted = true; setMuted(true); await v.play(); } catch (e) { if (live && e?.name !== 'AbortError') setBlocked(true); }
    };
    v.src = SRC;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setBlocked(true); else start();
    const slow = setTimeout(() => { if (v.readyState < 2) close(); }, SLOW_MS);
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    const before = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    box.current?.focus({ preventScroll: true });
    return () => {
      live = false; clearTimeout(slow); v.pause();
      document.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = before;
    };
  }, [state, close]);

  useEffect(() => {
    if (state !== 'leaving') return undefined;
    const id = setTimeout(() => setState('gone'), 600);
    return () => clearTimeout(id);
  }, [state]);

  if (state === 'gone') return null;

  const play = () => { const v = video.current; v.muted = false; setMuted(false); setBlocked(false); v.play().catch(() => setBlocked(true)); };
  const sound = () => { const v = video.current; v.muted = !v.muted; setMuted(v.muted); };

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: EARLY }} />
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <noscript><style>{'.intro{display:none!important}'}</style></noscript>
      <div ref={box} tabIndex={-1} className={`intro${state === 'leaving' ? ' leaving' : ''}`} role="dialog" aria-modal="true" aria-label={LABEL}>
        <video ref={video} className="intro-v" playsInline preload="auto" onEnded={close} onError={close} />
        {blocked && <button type="button" className="intro-play" onClick={play}>Play video</button>}
        <div className="intro-bar">
          {!blocked && (
            <button type="button" className={muted ? 'intro-b hot' : 'intro-b'} onClick={sound}>{muted ? 'Turn on sound' : 'Mute'}</button>
          )}
          <button type="button" className="intro-b" onClick={close}>Skip to website</button>
        </div>
      </div>
    </>
  );
}

const CSS = `
html[data-intro=off] .intro{display:none}
.intro{position:fixed;inset:0;z-index:1000;background:#0E0B3A;transition:opacity .55s ease}
.intro.leaving{opacity:0;pointer-events:none}
.intro:focus{outline:none}
.intro-v{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block}
.intro-bar{position:absolute;top:0;left:0;right:0;display:flex;justify-content:flex-end;gap:10px;padding:calc(14px + env(safe-area-inset-top)) 14px 14px}
.intro button{font:700 17px/1 'Source Sans 3',system-ui,sans-serif;cursor:pointer;border-radius:999px;min-height:46px;padding:0 20px;white-space:nowrap}
.intro-b{background:#0C0C3C;color:#fff;border:2px solid #fff}
.intro-b.hot{background:#E39C24;color:#0C0C3C;border-color:#0C0C3C}
.intro .intro-play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#E39C24;color:#0C0C3C;border:0;font-size:22px;min-height:64px;padding:0 36px}
.intro button:focus-visible{outline:3px solid #E39C24;outline-offset:3px}
`;
