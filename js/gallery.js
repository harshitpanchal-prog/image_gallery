/* ------------------------------------------------------------------
   To use your own photos: drop files into images/full/ (large) and
   images/thumbs/ (small, ~700px wide) with the same file name, then
   edit this list. shape: '' (normal) | 'tall' | 'wide'
------------------------------------------------------------------- */
const ITEMS = [
  { file: 'ridgeline-at-dusk.jpg',  title: 'Ridgeline at dusk',  category: 'Landscapes', shape: '',     alt: 'Layered purple mountain ridges under a pink sunset sky' },
  { file: 'pale-morning.jpg',       title: 'Pale morning',       category: 'Landscapes', shape: 'tall', alt: 'Soft blue-grey hills fading into morning haze' },
  { file: 'long-valley.jpg',        title: 'Long valley',        category: 'Landscapes', shape: 'wide', alt: 'Teal ridges stretching across a golden horizon' },
  { file: 'ember-hills.jpg',        title: 'Ember hills',        category: 'Landscapes', shape: '',     alt: 'Dark hills beneath a glowing red and orange sky' },
  { file: 'night-shift.jpg',        title: 'Night shift',        category: 'Cities',     shape: '',     alt: 'Skyscrapers with lit windows against a deep blue sky' },
  { file: 'harbour-towers.jpg',     title: 'Harbour towers',     category: 'Cities',     shape: 'tall', alt: 'Silhouetted towers rising into a peach sunset' },
  { file: 'evening-grid.jpg',       title: 'Evening grid',       category: 'Cities',     shape: 'wide', alt: 'Wide city skyline in violet and coral dusk light' },
  { file: 'low-sun-high-rise.jpg',  title: 'Low sun, high rise', category: 'Cities',     shape: '',     alt: 'Pale skyline washed in low afternoon light' },
  { file: 'after-hours-bokeh.jpg',  title: 'After-hours bokeh',  category: 'Abstract',   shape: '',     alt: 'Soft glowing orange, cyan and violet circles on dark blue' },
  { file: 'tidal-lines.jpg',        title: 'Tidal lines',        category: 'Abstract',   shape: 'tall', alt: 'Stacked wavy lines shifting from teal to pink' },
  { file: 'mesh-gradient.jpg',      title: 'Mesh gradient',      category: 'Abstract',   shape: '',     alt: 'Blended blobs of coral, blue, gold and violet' },
  { file: 'orbit-rings.jpg',        title: 'Orbit rings',        category: 'Abstract',   shape: '',     alt: 'Concentric rings in navy, blue and amber on a pale ground' }
];

(() => {
  const $ = (id) => document.getElementById(id);
  const grid = $('grid'), filtersEl = $('filters');
  const lb = $('lightbox'), lbImg = $('lb-img'), lbTitle = $('lb-title'),
        lbMeta = $('lb-meta'), lbCount = $('lb-count'),
        btnClose = $('lb-close'), btnPrev = $('lb-prev'), btnNext = $('lb-next');

  const full  = (it) => `images/full/${it.file}`;
  const thumb = (it) => `images/thumbs/${it.file}`;

  let activeCategory = 'All';
  let visible = ITEMS.map((_, i) => i);   // indexes into ITEMS currently shown
  let current = 0;                        // position within `visible`
  let lastFocus = null;
  let loadToken = 0;

  /* ---------- Build grid ---------- */
  const cards = ITEMS.map((it, i) => {
    const li = document.createElement('li');
    li.className = 'card' + (it.shape ? ' ' + it.shape : '');
    li.innerHTML = `
      <button class="thumb" type="button" aria-label="Open ${it.title}">
        <img src="${thumb(it)}" alt="${it.alt}" loading="lazy" decoding="async">
        <span class="cap"><b>${it.title}</b><span>${it.category}</span></span>
      </button>`;
    li.querySelector('button').addEventListener('click', () => {
      open(visible.indexOf(i));
    });
    grid.appendChild(li);
    return li;
  });

  /* ---------- Build filters ---------- */
  const categories = ['All', ...new Set(ITEMS.map((it) => it.category))];
  const chips = categories.map((cat) => {
    const count = cat === 'All' ? ITEMS.length : ITEMS.filter((it) => it.category === cat).length;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.setAttribute('aria-pressed', cat === 'All');
    b.innerHTML = `${cat} <small>${count}</small>`;
    b.addEventListener('click', () => applyFilter(cat));
    filtersEl.appendChild(b);
    return b;
  });

  function applyFilter(cat) {
    activeCategory = cat;
    visible = [];
    cards.forEach((card, i) => {
      const match = cat === 'All' || ITEMS[i].category === cat;
      if (match) {
        visible.push(i);
        if (card.hidden) {
          card.hidden = false;
          // two frames so the browser registers the hidden -> visible change
          requestAnimationFrame(() => requestAnimationFrame(() => card.classList.remove('is-out')));
        } else {
          card.classList.remove('is-out');
        }
      } else {
        card.classList.add('is-out');
        setTimeout(() => { if (card.classList.contains('is-out')) card.hidden = true; }, 340);
      }
    });
    chips.forEach((c, i) => c.setAttribute('aria-pressed', categories[i] === cat));
  }

  /* ---------- Lightbox ---------- */
  function show() {
    const it = ITEMS[visible[current]];
    const token = ++loadToken;
    lbImg.classList.add('is-loading');
    const pre = new Image();
    pre.onload = pre.onerror = () => {
      if (token !== loadToken) return;      // a newer image was requested
      lbImg.src = pre.src;
      lbImg.alt = it.alt;
      lbImg.classList.remove('is-loading');
    };
    pre.src = full(it);

    lbTitle.textContent = it.title;
    lbMeta.textContent = it.category;
    lbCount.textContent = `${current + 1} / ${visible.length}`;

    // warm the cache for neighbours
    [1, -1].forEach((d) => {
      const n = ITEMS[visible[(current + d + visible.length) % visible.length]];
      new Image().src = full(n);
    });

    const single = visible.length < 2;
    btnPrev.hidden = btnNext.hidden = single;
  }

  function open(pos) {
    if (pos < 0) return;
    current = pos;
    lastFocus = document.activeElement;
    lb.inert = false;
    lb.setAttribute('aria-hidden', 'false');
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
    show();
    btnClose.focus();
  }

  function close() {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    lb.inert = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  function step(dir) {
    if (visible.length < 2) return;
    current = (current + dir + visible.length) % visible.length;
    show();
  }

  btnClose.addEventListener('click', close);
  btnPrev.addEventListener('click', () => step(-1));
  btnNext.addEventListener('click', () => step(1));

  // click on the dark backdrop closes
  lb.addEventListener('click', (e) => {
    if (!e.target.closest('button, img, figcaption')) close();
  });

  // keyboard: arrows, Home/End, Esc, and keep Tab inside the dialog
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    switch (e.key) {
      case 'Escape':     close(); break;
      case 'ArrowLeft':  step(-1); break;
      case 'ArrowRight': step(1); break;
      case 'Home':       current = 0; show(); break;
      case 'End':        current = visible.length - 1; show(); break;
      case 'Tab': {
        const f = [btnClose, btnPrev, btnNext].filter((b) => !b.hidden);
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        return;
      }
      default: return;
    }
    if (e.key !== 'Tab') e.preventDefault();
  });

  // touch swipe
  let touchX = null;
  lb.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  }, { passive: true });
})();
