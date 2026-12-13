import { useEffect } from 'react';

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function fly(el) {
  const to = document.querySelector('.cartBtn');
  if (!el || !to || calm()) return;
  const a = el.getBoundingClientRect(), b = to.getBoundingClientRect(), c = el.cloneNode(true);
  Object.assign(c.style, { position: 'fixed', left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', margin: 0, zIndex: 60, pointerEvents: 'none' });
  document.body.appendChild(c);
  const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2;
  c.animate([{ transform: 'none' }, { transform: `translate(${x * .5}px,${y * .5 - 90}px) scale(.6) rotate(180deg)`, offset: .5 }, { transform: `translate(${x}px,${y}px) scale(.12) rotate(360deg)`, opacity: .4 }], { duration: 750, easing: 'ease-in-out' }).onfinish = () => c.remove();
}

export function useScrollFx(list) {
  useEffect(() => {
    const on = () => {
      const d = document.documentElement;
      d.style.setProperty('--y', window.scrollY);
      d.style.setProperty('--p', window.scrollY / Math.max(1, d.scrollHeight - innerHeight));
      d.classList.toggle('scrolled', window.scrollY > 40);
    };
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    if (!window.IntersectionObserver || calm()) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.replace('wait', 'in'); io.unobserve(e.target); } }));
    document.querySelectorAll('.card:not(.in)').forEach((el) => { el.classList.add('wait'); io.observe(el); });
    return () => io.disconnect();
  }, [list]);
}
