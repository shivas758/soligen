// Soligen intro film: the player. Captions, labels, chapters and controls sit on top of
// the 3D scene in scene.js. Plays by itself on a visitor's first visit, and again from
// any element with the class "film-open".

const END = 52;      // keep in step with scene.js
const FINALE = 48;
const CHAPTERS = [[0, 'The bill'], [7.2, 'Survey'], [14.4, 'Fitting'], [26.4, 'Power'], [33.6, 'Savings'], [40.4, 'Power cut'], [FINALE, 'Soligen']];

// from, to, words, smaller words, and the moment shown when motion is reduced
const CAPTIONS = [
  [0.7, 6.6, 'Every summer, the bill <em>climbs</em>', '', 5],
  [7.5, 14, 'It starts with a <em>free</em> site survey', 'An expert looks at your roof and works out the right system.', 12.8],
  [14.6, 17.9, 'A layout made for <em>your roof</em>', 'Placed for the most output and savings.', 17],
  [18.3, 26, 'Fitted safely, neatly <em>and on time</em>', 'With the parts that decide how long a system lasts.', 25],
  [26.6, 29.9, 'Sunlight runs <em>your home</em>', '', 29.6],
  [30.1, 33.3, 'The extra goes <em>to the grid</em>', 'We help with the net metering papers and approvals.', 32.9],
  [33.8, 36.9, 'Your electricity bill <em>comes down</em>', '', 36.4],
  [37.1, 40.1, 'Subsidy up to <em>₹78,000</em>', 'PM Surya Ghar scheme, for home systems up to 10 kW.', 39],
  [40.6, 43.3, 'Then, one evening, the <em>power goes out</em>', '', 42.6],
  [43.6, 47.5, 'Your lights <em>stay on</em>', 'With a hybrid system and its lithium battery.', 46],
];

// point in the scene, words, from, to, offset of the words from the point (wide screens, phones)
const TAGS = [
  ['width', '8.4 m', 9.9, 13.9, [20, -46], [6, -34]],
  ['depth', '7.4 m', 10.4, 13.9, [-30, -46], [-10, -36]],
  ['path', 'Path of the sun', 11.9, 15, [40, -34], [-20, -34]],
  ['mast', 'Lightning arrester', 23.4, 26.2, [-104, 4], [-76, -10]],
  ['cable', 'UV-stabilised cable', 23.8, 26.2, [70, -14], [-64, -40]],
  ['dcdb', 'MCB safety box', 24.2, 26.2, [84, -6], null],
  ['acdb', 'Surge protection', 24.6, 26.2, [-98, 26], [-60, 54]],
  ['panels', 'Solar panels', 26.9, 33.2, [-70, -54], [-40, -50]],
  ['inverter', 'Inverter', 28.1, 33.2, [10, 62], [0, 58]],
  ['home', 'Your home', 29, 33.2, [66, 44], [20, -40]],
  ['meter', 'Meter', 30.9, 33.2, [-52, 58], [-40, 50]],
  ['grid', 'Grid', 32, 33.4, [-64, -26], [-44, -34]],
  ['battery', 'Lithium battery', 41.3, 47.4, [84, 30], [24, 54]],
];

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const ease = (n) => n * n * (3 - 2 * n);
const words = (html) => {
  // wrap each word so the line can come into focus word by word, like the site's headlines
  let i = 0;
  return html.replace(/<em>(.*?)<\/em>|([^\s<]+)/g, (_, em, w) => (em ? `<em>${em.split(' ').map((x) => `<span class="w" style="--i:${i++}">${x}</span>`).join(' ')}</em>` : `<span class="w" style="--i:${i++}">${w}</span>`));
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
const BEFORE = [0.36, 0.42, 0.58, 0.78, 0.94, 1], AFTER = [0.1, 0.11, 0.13, 0.17, 0.2, 0.21];

const markup = `
  <div class="fi-pic"></div>
  <div class="fi-shade" aria-hidden="true"></div>
  <svg class="fi-leads" aria-hidden="true">${TAGS.map(() => '<g><path/><circle r="4"/></g>').join('')}</svg>
  <div class="fi-tags" aria-hidden="true">${TAGS.map((t) => `<span>${t[1]}</span>`).join('')}</div>
  <div class="fi-bill" aria-hidden="true">
    <p><b>Electricity bill</b><span>Example</span></p>
    <div class="fi-bars">${MONTHS.map((m) => `<div><i></i><s></s><small>${m}</small></div>`).join('')}</div>
    <p class="fi-key"><span>Before solar</span><span>With solar</span></p>
  </div>
  <div class="fi-words" aria-live="polite"></div>
  <div class="fi-end" inert>
    <svg class="fi-mark" viewBox="585 100 440 390" aria-hidden="true">
      <path class="fi-arc" pathLength="1" d="M690 420A146 146 0 1 1 945 283"/>
      <g class="fi-rays"><path d="M593 389l68-20 2 27z"/><path d="M604 262l69 19-8 23z"/><path d="M675 159l51 54-20 15z"/><path d="M783 108l22 75-25 2z"/><path d="M903 124l-10 74-27-8z"/><path d="M999 204l-46 56-16-23z"/></g>
      <path class="fi-bolt" d="M632 478C690 425 760 392 838 372L813 337C865 312 925 298 990 295L1016 335C965 335 920 342 878 354L903 382C800 388 710 430 632 478Z"/>
    </svg>
    <p class="fi-name">SOLIGEN ENERGY</p>
    <h2>Solar makes life <em>simple</em></h2>
    <div class="fi-go">
      <a class="btn btn-red" href="#contact">Book a free site survey</a>
      <button class="btn btn-glass" type="button" data-do="close">Go to the website</button>
    </div>
    <button class="fi-again" type="button" data-do="again">Watch again</button>
  </div>
  <div class="fi-dip" aria-hidden="true"></div>
  <div class="fi-wait" aria-hidden="true"><svg viewBox="585 100 440 390"><path pathLength="1" d="M690 420A146 146 0 1 1 945 283"/></svg></div>
  <div class="fi-top">
    <span class="brand fi-brand"><svg class="brand-mark" aria-hidden="true"><use href="#mark"/></svg><span class="brand-name">SOLIGEN ENERGY</span></span>
    <button class="fi-pause" type="button" data-do="pause" aria-label="Pause"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="p-pause" d="M8 5v14M16 5v14"/><path class="p-play" d="M8 5l11 7-11 7z"/></svg></button>
    <button class="btn btn-glass fi-skip" type="button" data-do="close">Skip</button>
  </div>
  <div class="fi-rail">
    <svg viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 56Q500 -40 1000 56" vector-effect="non-scaling-stroke"/></svg>
    <svg class="fi-done" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 56Q500 -40 1000 56" vector-effect="non-scaling-stroke"/></svg>
    <i class="fi-sun" aria-hidden="true"></i>
    <div class="fi-chapters">${CHAPTERS.map(([t, n], i) => `<button type="button" data-t="${t}" style="--a:${t / END};--w:${((CHAPTERS[i + 1] || [END])[0] - t) / END}">${n}</button>`).join('')}</div>
  </div>`;

let open = null;

export function play({ first = false, at = 0, paused = false } = {}) {
  if (open) return open;
  const box = document.createElement('dialog');
  box.className = 'fi';
  box.setAttribute('aria-label', 'How solar works with Soligen Energy, a short animated film');
  box.tabIndex = -1;
  box.innerHTML = markup;
  document.body.append(box);
  const $ = (s) => box.querySelector(s);
  const from = document.activeElement;
  const root = document.documentElement;
  const screen = document.createElement('canvas');
  $('.fi-pic').append(screen);

  let scene, t = at, last = 0, frame = 0, running = !paused, closed = false, ratio = 1, slow = 0, count = 0, shown = -2, still = -1, stillTime = 0;
  const bars = [...box.querySelectorAll('.fi-bars > div')], tags = [...box.querySelectorAll('.fi-tags span')], leads = [...box.querySelectorAll('.fi-leads g')];
  const tagSizes = [];
  const chapters = [...box.querySelectorAll('.fi-chapters button')];
  const say = $('.fi-words'), bill = $('.fi-bill'), end = $('.fi-end'), dip = $('.fi-dip'), pause = $('.fi-pause'), bead = $('.fi-sun'), done = $('.fi-done'), shade = $('.fi-shade'), top = $('.fi-top'), rail = $('.fi-rail');

  box.showModal();
  root.classList.add('film-open-now');
  box.focus({ preventScroll: true });

  function size() {
    if (!scene) return;
    const w = box.clientWidth, h = box.clientHeight;
    scene.resize(w, h, ratio);
    // The sun of the last scene rises exactly inside the arc of the logo
    const m = $('.fi-mark').getBoundingClientRect();
    const sx = m.left + m.width * (808.4 - 585) / 440, sy = m.top + m.height * (334.6 - 100) / 390;
    scene.setSunSpot({ x: sx / w, y: sy / h });
    shade.style.setProperty('--sun-x', `${sx}px`); shade.style.setProperty('--sun-y', `${sy}px`); shade.style.setProperty('--sun-r', `${m.width * 0.31}px`);
    tags.forEach((el, i) => { tagSizes[i] = [el.offsetWidth, el.offsetHeight]; });
    draw();
  }

  function caption(n) {
    if (n === shown) return;
    shown = n;
    say.querySelectorAll('.fi-line').forEach((el) => { el.classList.remove('in'); el.setAttribute('aria-hidden', 'true'); setTimeout(() => el.remove(), 500); });
    if (n < 0) return;
    const el = document.createElement('div'), [, , big, small] = CAPTIONS[n];
    el.className = 'fi-line';
    el.innerHTML = `<p class="fi-big" aria-label="${big.replace(/<\/?em>/g, '')}">${words(big)}</p>${small ? `<p class="fi-small">${small}</p>` : ''}`;
    say.append(el); el.getBoundingClientRect(); el.classList.add('in');
  }

  function draw() {
    if (!scene) return;
    scene.render(t);
    caption(CAPTIONS.findIndex((c) => t >= c[0] && t < c[1]));

    // Bill: grows at the start, falls once the solar is on
    const grow = (i) => ease(clamp((t - 1.3 - i * 0.42) / 0.9)), fall = ease(clamp((t - 34.5) / 1.6));
    const b1 = t > 0.9 && t < 6.7, b2 = t > 33.7 && t < 40.1;
    bill.classList.toggle('in', b1 || b2); bill.classList.toggle('after', b2);
    bars.forEach((el, i) => {
      const before = BEFORE[i] * (t < 20 ? grow(i) : 1);
      el.children[0].style.transform = `scaleY(${before})`; el.children[1].style.transform = `scaleY(${t < 20 ? 0 : BEFORE[i] + (AFTER[i] - BEFORE[i]) * fall})`;
    });

    const phone = box.clientWidth < 700, w = box.clientWidth, head = top.offsetHeight + 4, foot = rail.offsetTop - 4;
    TAGS.forEach(([key, , a, b, wide, small], i) => {
      const off = phone ? small : wide, on = off && t > a && t < b, p = on && scene.project(scene.points[key]);
      const ok = on && p.ok && p.x > 0 && p.x < w;
      tags[i].classList.toggle('in', !!ok); leads[i].classList.toggle('in', !!ok);
      if (!ok) return;
      const [tw, th] = tagSizes[i], x = clamp(p.x + off[0], tw / 2 + 10, w - tw / 2 - 10), y = clamp(p.y + off[1], head + th / 2, foot - th / 2);
      tags[i].style.translate = `${(x - tw / 2).toFixed(1)}px ${(y - th / 2).toFixed(1)}px`;
      leads[i].children[0].setAttribute('d', `M${p.x.toFixed(1)} ${p.y.toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`);
      leads[i].children[1].setAttribute('cx', p.x.toFixed(1)); leads[i].children[1].setAttribute('cy', p.y.toFixed(1));
    });

    dip.style.opacity = Math.max(1 - clamp(t / 1.1), clamp(1 - Math.abs(t - FINALE) / 0.75)).toFixed(3);
    const last = t >= FINALE + 0.3;
    if (end.inert === last) end.inert = !last;
    box.classList.toggle('ending', last); shade.classList.toggle('end', last);
    const u = clamp(t / END), y = (56 * (1 - u) * (1 - u) - 80 * u * (1 - u) + 56 * u * u) / 60;
    bead.style.left = `${u * 100}%`; bead.style.top = `calc(${y} * var(--rise))`;
    done.style.clipPath = `inset(-20px ${(1 - u) * 100}% -20px -20px)`;
    let now = 0; CHAPTERS.forEach(([c], i) => { if (t >= c) now = i; });
    chapters.forEach((el, i) => { if (i === now) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current'); });
  }

  function tick(ms) {
    frame = 0;
    if (closed || !running) return;
    const dt = Math.min((ms - last) / 1000, 0.1); last = ms;
    if (calm.matches) {
      // Reduced motion: a slide show of still moments
      stillTime += dt;
      if (still < 0 || stillTime > 5) { still = still < 0 ? Math.max(0, CAPTIONS.findIndex((c) => t <= c[1])) : still + 1; stillTime = 0; t = still < CAPTIONS.length ? CAPTIONS[still][4] : END; draw(); }
    } else {
      t = Math.min(END, t + dt); draw();
      // Drop the picture size a little on slower phones to keep it smooth
      slow += dt; count++;
      if (count === 45) { if (slow / count > 0.026 && ratio > 0.8) { ratio = Math.max(0.8, ratio * 0.8); size(); } slow = count = 0; }
    }
    if (t >= END) { set(false); return; }
    frame = requestAnimationFrame(tick);
  }

  function set(on) {
    running = on;
    pause.classList.toggle('stopped', !on); pause.setAttribute('aria-label', on ? 'Pause' : 'Play');
    if (on && !frame) { last = performance.now(); slow = count = 0; frame = requestAnimationFrame(tick); }
  }
  function seek(to) { t = clamp(to, 0, END); still = -1; stillTime = 0; if (calm.matches) { still = CAPTIONS.findIndex((c) => t <= c[1]) - 1; if (still < -1) still = CAPTIONS.length - 1; stillTime = 9; } draw(); }

  function close(target) {
    if (closed) return;
    closed = true; cancelAnimationFrame(frame);
    root.classList.remove('film-open-now');
    if (window.endFilm) window.endFilm();
    box.classList.add('bye');
    setTimeout(() => {
      box.close(); box.remove(); open = null;
      if (scene) scene.lose();
      if (target) { location.hash = ''; location.hash = target; } else if (from && from !== document.body) from.focus({ preventScroll: true });
    }, calm.matches || !scene ? 0 : 650);
  }

  box.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button, a'); if (!b) return;
    if (b.matches('a')) { e.preventDefault(); close(b.getAttribute('href')); return; }
    if (b.dataset.t) { seek(Number(b.dataset.t) + (Number(b.dataset.t) ? 0.35 : 0)); set(true); }
    if (b.dataset.do === 'close') close();
    if (b.dataset.do === 'again') { seek(0); set(true); pause.focus({ preventScroll: true }); }
    if (b.dataset.do === 'pause') { if (!running && t >= END) seek(0); set(!running); }
  });
  box.addEventListener('keydown', (e) => {
    if (e.key === ' ' && !e.target.closest('button, a')) { e.preventDefault(); pause.click(); }
    if (e.key === 'ArrowRight') { const n = CHAPTERS.find(([c]) => c > t); if (n) seek(n[0] + 0.35); }
    if (e.key === 'ArrowLeft') { const n = CHAPTERS.filter(([c]) => c < t - 2); seek(n.length ? n[n.length - 1][0] + 0.35 : 0); }
  });
  const onSize = () => { if (closed) removeEventListener('resize', onSize); else size(); };
  addEventListener('resize', onSize);
  let away = false;
  const onHide = () => {
    if (closed) { document.removeEventListener('visibilitychange', onHide); return; }
    if (document.hidden) { away = running; set(false); } else if (away) set(true);
  };
  document.addEventListener('visibilitychange', onHide);

  // A slow connection should never hold a new visitor at the door
  const limit = first ? setTimeout(() => { if (!scene) close(); }, 6000) : 0;
  const ready = Promise.all([import('./scene.js'), document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]) : 0]).then(async ([{ createScene }]) => {
    if (closed) return;
    const phone = Math.min(innerWidth, innerHeight) < 700;
    ratio = Math.min(devicePixelRatio || 1, phone ? 1.75 : 2);
    if (innerWidth * innerHeight * ratio * ratio > 5e6) ratio = Math.sqrt(5e6 / (innerWidth * innerHeight));
    const s = createScene(screen, { phone });
    s.resize(box.clientWidth, box.clientHeight, ratio);
    // Draw the busiest moments once, hidden, so nothing stutters later
    for (const m of [12.5, 24, 32, 46, 50]) { s.render(m); await new Promise((r) => setTimeout(r)); }
    if (closed) { s.lose(); return; }
    clearTimeout(limit); scene = s;
    try { localStorage.setItem('soligen-film', '1'); } catch { /* private window */ }
    size(); box.classList.add('ready');
    if (running) set(true); else set(false);
  }).catch((err) => { console.warn('Intro film could not start', err); close(); });

  open = { ready, seek, set, close, box };
  return open;
}

const can3d = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
if (can3d && window.HTMLDialogElement) {
  document.querySelectorAll('.film-open').forEach((b) => {
    b.hidden = false;
    b.addEventListener('click', (e) => { e.preventDefault(); play(); });
  });
  if (document.documentElement.classList.contains('film-first')) { window.filmStarted = true; play({ first: true }); document.documentElement.classList.remove('film-first'); }
} else if (window.endFilm) window.endFilm();
