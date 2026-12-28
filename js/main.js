// Accessible disclosure navigation for mobile and tablet.
document.querySelectorAll('.menu').forEach(button => {
  const nav = document.getElementById(button.getAttribute('aria-controls'));
  if (!nav) return;
  const setOpen = open => {
    nav.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  button.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setOpen(false);
      button.focus();
    }
  });
  document.addEventListener('click', event => {
    if (nav.classList.contains('open') && !nav.contains(event.target) && !button.contains(event.target)) setOpen(false);
  });
  const desktop = window.matchMedia('(min-width: 1021px)');
  desktop.addEventListener('change', () => setOpen(false));
});

// Keep both halves of each scrolling banner wider than the viewport.
// Duplicate full phrase sequences to prevent gaps on wide screens.
document.querySelectorAll('.home-ticker').forEach(ticker => {
  const sets = [...ticker.querySelectorAll('.home-ticker-set')];
  if (sets.length !== 2) return;
  const originalItems = sets[0].innerHTML;
  const fillTicker = () => {
    ticker.classList.remove('is-ready');
    sets.forEach(set => { set.innerHTML = originalItems; });
    const targetWidth = ticker.clientWidth + 80;
    const sequenceWidth = sets[0].getBoundingClientRect().width;
    if (sequenceWidth > 0) {
      const repeats = Math.min(100, Math.max(1, Math.ceil(targetWidth / sequenceWidth)));
      const items = originalItems.repeat(repeats);
      if (repeats > 1) sets.forEach(set => { set.innerHTML = items; });
    }
    ticker.classList.add('is-ready');
  };
  fillTicker();
  let lastWidth = ticker.clientWidth;
  let resizeFrame = 0;
  window.addEventListener('resize', () => {
    if (resizeFrame) return;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      const width = ticker.clientWidth;
      if (width !== lastWidth) {
        lastWidth = width;
        fillTicker();
      }
    });
  }, { passive: true });
});

// Preselect inquiry context from approved CTA destinations.
const contactInterest = document.querySelector('form[name="contact"] select[name="interest"]');
if (contactInterest) {
  const params = new URLSearchParams(window.location.search);
  const speaker = document.getElementById('contact-speaker');
  const pkg = document.getElementById('contact-package');
  const speakerGroup = document.getElementById('contact-speaker-group');
  const packageGroup = document.getElementById('contact-package-group');
  if (params.get('interest') === 'platform') {
    contactInterest.value = 'Creating My Own Platform';
    if (params.get('package') === 'foundation') pkg.value = 'Platform Foundation';
    if (params.get('package') === 'podcast') pkg.value = 'Platform + Podcast Launch';
    if (params.get('package') === 'influence') pkg.value = 'Platform & Influence';
  } else if (params.get('interest') === 'speaker') {
    contactInterest.value = 'Interviewing a Speaker';
    if (params.get('speaker') === 'eli') speaker.value = 'Eli Brackenbury';
    if (params.get('speaker') === 'nathan') speaker.value = 'Nathan R Mitchell, MBA';
  }
  const sync = () => {
    speakerGroup.hidden = contactInterest.value !== 'Interviewing a Speaker';
    packageGroup.hidden = contactInterest.value !== 'Creating My Own Platform';
    speaker.disabled = speakerGroup.hidden;
    pkg.disabled = packageGroup.hidden;
  };
  contactInterest.addEventListener('change', sync);
  sync();
}
