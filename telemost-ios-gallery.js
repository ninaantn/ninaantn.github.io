{
  const gallery = document.querySelector('.telemost-juice');
  const track = gallery.querySelector('.phones-track');
  const slides = [...track.children];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0;
  let stops = [];

  function measure() {
    const width = track.clientWidth;
    const gap = parseFloat(getComputedStyle(track).columnGap);
    const count = Math.min(slides.length, Math.floor((width + gap) / (215 + gap)));
    const card = count < 2 ? Math.min(width * 0.8, 228) : Math.min(245, (width - (count - 1) * gap) / count);
    track.style.setProperty('--screen-width', card + 'px');
    const end = track.scrollWidth - track.clientWidth;
    const first = slides[0].getBoundingClientRect().left;
    const offsets = slides.map(slide => Math.min(end, slide.getBoundingClientRect().left - first));
    stops = offsets.filter((offset, i) => i === 0 || offset - offsets[i - 1] > 1);
    track.tabIndex = stops.length > 1 ? 0 : -1;
    active = Math.min(active, stops.length - 1);
    track.scrollTo({left: stops[active], behavior: 'instant'});
  }

  function go(index) {
    active = index;
    track.scrollTo({left: stops[index], behavior: !motion.matches ? 'smooth' : 'instant'});
  }

  function sync() {
    const offset = track.scrollLeft;
    active = stops.reduce((best, pos, i) =>
      Math.abs(pos - offset) < Math.abs(stops[best] - offset) ? i : best, 0);
  }

  track.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    go(Math.max(0, Math.min(stops.length - 1, active + (event.key === 'ArrowRight' ? 1 : -1))));
  });
  let scrollTimer;
  track.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(sync, 110);
  }, {passive: true});
  track.addEventListener('scrollend', sync);
  measure();
  new ResizeObserver(measure).observe(track);
}
