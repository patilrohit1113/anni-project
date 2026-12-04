import { useEffect, useRef, useState } from 'react';

export default function CampaignMedia({ hero = false, image, video, alt }) {
  const frame = useRef(null);
  const player = useRef(null);
  const [inView, setInView] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [enabled, setEnabled] = useState(() =>
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData);
  const shouldPlay = enabled && inView;
  const hasVideo = !failed && (shouldPlay || loaded);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: .2 });
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stopMotion = (event) => { if (event.matches) setEnabled(false); };
    preference.addEventListener('change', stopMotion);
    return () => preference.removeEventListener('change', stopMotion);
  }, []);
  useEffect(() => {
    const element = player.current;
    if (!element) return;
    if (!shouldPlay) {
      element.pause();
      return;
    }
    let active = true;
    element.play().catch((error) => {
      if (active && error.name !== 'AbortError') setEnabled(false);
    });
    return () => { active = false; };
  }, [shouldPlay, hasVideo]);

  return <div className={hero ? 'campaign-media campaign-media--hero' : 'campaign-media campaign-media--editorial'} ref={frame}>
    <img src={image} alt={alt} width="1536" height="1024" loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : 'auto'} />
    {hasVideo && <video className={loaded ? 'is-ready' : ''} ref={player} src={video} muted loop playsInline preload="none" aria-hidden="true" onPlaying={() => setLoaded(true)} onError={() => setFailed(true)} />}
    {!failed && <button type="button" className="campaign-control" aria-label={enabled ? 'Pause background video' : 'Play background video'} onClick={() => setEnabled(!enabled)}><span aria-hidden="true">{enabled ? 'Ⅱ' : '▶'}</span></button>}
  </div>;
}
