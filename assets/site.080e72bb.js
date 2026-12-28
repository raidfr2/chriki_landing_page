// Header line, the moving bus, and the line search. The pages work without any of it.
{
  const head = document.querySelector('header'), top = () => head.classList.toggle('on', scrollY > 8); addEventListener('scroll', top, { passive: true }); top();

  // the bus follows the road in the picture: every point is [x %, y %, distance], every piece has a direction
  const bus = document.querySelector('.bus');
  if (bus && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const { track, dirs, stops, at } = JSON.parse(document.getElementById('road').textContent);
    let leg = at, from = performance.now() + 1200, seen = true, hidden = 0;
    const put = (d) => { let i = 1; while (i < track.length - 1 && track[i][2] < d) i++; const a = track[i - 1], b = track[i], k = (d - a[2]) / (b[2] - a[2] || 1); bus.style.left = `${a[0] + (b[0] - a[0]) * k}%`; bus.style.top = `${a[1] + (b[1] - a[1]) * k}%`; bus.style.backgroundPositionX = `${(Math.round(dirs[i - 1]) % 24) / 23 * 100}%`; };
    const step = (now) => {
      if (!seen) return; requestAnimationFrame(step);
      if (now < from) return;
      if (leg === stops.length - 1) { // arrived: fade out, and start again from the beginning
        if (!hidden) { hidden = 1; bus.style.opacity = 0; from = now + 600; return; }
        hidden = 0; leg = 0; put(stops[0]); bus.style.opacity = 1; from = now + 900; return;
      }
      const a = stops[leg], b = stops[leg + 1], k = Math.min(1, (now - from) / ((b - a) * 150)), e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; put(a + (b - a) * e);
      if (k === 1) { leg++; from = now + (leg === stops.length - 1 ? 2200 : 900); }
    };
    let left = 0;
    new IntersectionObserver(([e]) => { const now = performance.now(); if (!e.isIntersecting) { seen = false; left = now; } else if (!seen) { seen = true; from += now - left; requestAnimationFrame(step); } }).observe(bus.parentElement);
    requestAnimationFrame(step);
  }

  const form = document.querySelector('.ask');
  if (form) {
    const input = form.querySelector('input'), pick = form.querySelector('select'), out = document.querySelector('.found'), full = document.querySelector('.full'), w = form.dataset, only = w.only;
    const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[’'`\-–_.,()/]/g, ' ').replace(/\s+/g, ' ').trim();
    let data, asked; const load = () => data ||= fetch(w.src).then((r) => { if (!r.ok) throw r; return r.json(); }).then((all) => all.map((l) => ({ ...l, k: plain(l.n), q: plain(`${l.a} ${l.b} ${l.o || ''}`), z: l.s.map(plain) }))).catch((e) => { data = null; throw e; });
    const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) { e.textContent = text; e.dir = 'auto'; } return e; };
    const show = async () => {
      const q = plain(input.value), mine = asked = {}; full?.classList.toggle('hide', !!q); if (!q) return out.replaceChildren();
      let all; try { all = await load(); } catch { return out.replaceChildren(el('p', 'msg', w.fail)); } if (mine !== asked) return;
      const place = only || pick?.value, hits = [], word = q.replace(/^(الحافله|حافله|الخط|خط|ligne|bus|line)\s+(?=\S)/, '');
      for (const l of all) { if (place && l.w !== place) continue; const i = l.z.findIndex((s) => s.startsWith(q) || s.includes(` ${q}`)), j = i < 0 && q.length > 2 ? l.z.findIndex((s) => s.includes(q)) : i, score = l.k === word ? 0 : l.k.startsWith(word) ? 1 : l.q.includes(q) && q.length > 1 ? 2 : j >= 0 && q.length > 1 ? 3 : 9; if (score < 9) hits.push([score, l, score > 1 ? l.s[j] : '']); }
      hits.sort((a, b) => a[0] - b[0]);
      const rows = hits.slice(0, 12).map(([, l, stop]) => { const a = el('a', 'row'); a.href = l.u; const c = el('span', `chip${l.n.length > 5 ? ' long' : ''}`, l.n); c.style.setProperty('--c', l.c); c.style.setProperty('--on', l.i); const t = el('span'), b = el('b', '', l.a && l.b ? `${l.a} – ${l.b}` : l.o || w.noname); t.append(b); const note = [only ? '' : l.p, stop && stop !== l.a && stop !== l.b ? `${w.stops} ${stop}` : ''].filter(Boolean).join(' · '); if (note) t.append(el('small', '', note)); a.append(c, t); return a; });
      if (!rows.length) { const p = el('p', 'msg', `${w.none} `), a = el('a', '', w.tell); a.href = w.wa; p.append(a); rows.push(p); } else if (hits.length > 12) rows.push(el('p', 'msg', w.more));
      out.replaceChildren(...rows);
    };
    input.addEventListener('focus', () => load().catch(() => {}), { once: true }); input.addEventListener('input', show); pick?.addEventListener('change', show);
    form.addEventListener('submit', (e) => { e.preventDefault(); show(); });
    for (const b of document.querySelectorAll('.try button')) b.addEventListener('click', () => { input.value = b.textContent; if (pick) pick.value = ''; show(); });
  }
}
