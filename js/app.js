import * as M from './model.js';
import { TASKS, GATES, ROLES, MEASURES, NOISE, CLAUSES, PLAN, FIT, GAPS, SRC, FAMILY, OWNER } from './data.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const VIEWS = [['start', 'Start here'], ['work', 'Who does what'], ['golive', 'Going live'], ['notes', 'First 90 days'], ['contract', 'Contract'], ['dates', 'Dates'], ['money', 'Costs'], ['proof', 'Proof'], ['places', 'Facilities'], ['docs', 'CV and letter']];
// Small print at the top of the pages that lean on assumptions
const CAVEAT = {
  start: 'I’m an outsider, so the dates, prices and hours here are assumptions. <a href="#dates">Put in your own</a> and the answers change, or <a href="#notes" data-assume>see what I assumed</a>.',
  golive: 'I haven’t seen one of your go-lives. The steps come from public contracts and the timing is my estimate.',
  dates: 'I don’t have your contracts, so every date and price here is an assumption. Put in your own.',
  money: 'I’m estimating these hours and costs from the outside. Yours will be different, and you can change them here.',
  proof: 'I haven’t seen your data. The patient counts, waits and dollar values are assumptions from public sources.',
  places: 'I haven’t talked to the facilities you work with. This uses national averages and simple math.',
};
const N = M.MONTHS, NAMES = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), LONG = 'January February March April May June July August September October November December'.split(' ');
const mon = m => `${NAMES[((m % 12) + 12) % 12]} ${2027 + Math.floor(m / 12)}`;
const long = m => m == null || m >= N ? 'after 2028' : `${LONG[m % 12]} ${2027 + Math.floor(m / 12)}`;
const usd = v => v >= 999500 ? `$${(v / 1e6).toFixed(2)}M` : `$${Math.round(v / 1e3)}K`;
const full = v => '$' + Math.round(v).toLocaleString('en-US');
const near = v => full(Math.round(v / 1000) * 1000);
const pl = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const cap = s => s[0].toUpperCase() + s.slice(1);
const cite = ids => ids?.length ? `<p class="src">Source: ${ids.map(i => `<a href="${SRC[i][1]}" target="_blank" rel="noopener">${SRC[i][0]}</a>`).join('. ')}</p>` : '';
const three = () => WORDS[Math.max(1, Math.min(10, Math.round(R.once.need)))];
const go = (v, t) => `<a href="#${v}">${t}</a>`;

const fresh = () => ({ ...structuredClone(M.DEFAULTS), priced: false, cursor: 11, peek: 1, yes: .32, filter: 'all', role: 'cfo', weeks: { adt: 10 }, early: {}, v: { ...M.VALUE } });
const S = fresh();
let R = {};
const run = o => { // the whole calculation, with any assumption changed
  const a = { ...S, ...o }, path = M.schedule(GATES, a), golive = M.weeksToMonths(path.end), hs = M.hospitals(a, golive), work = M.work(TASKS, hs, a, golive);
  return { a, path, golive, hs, work, cash: M.cash(hs, a), costs: M.costs(work, a), proof: M.proof(hs, a), once: M.golivesAtOnce(TASKS, a, golive), per: M.perHospital(TASKS, a) };
};
const year1 = r => r.costs.total.slice(0, 12).reduce((s, x) => s + x, 0);
const firstFee = r => Math.min(N, ...r.hs.flatMap(h => M.invoices(h, r.a).filter(v => v.what === 'Year 1').map(v => v.m))) + r.a.payLag;
function compute() { R = run({}); R.low = run({ hourScale: .7 }); R.high = run({ hourScale: 1.3 }); R.quick = run({ alike: 1 }); R.slow = run({ alike: 2.5 }); R.late = run({ slip: S.slip + 3 }); }

// ---------- a link that keeps your changes ----------
function toHash(view) {
  const q = new URLSearchParams({ s: S.signs.join('.'), t: S.trigger, l: S.slip, e: S.effect, w: S.weeks.adt, x: Object.keys(S.early).filter(k => S.early[k]).join('.') });
  if (!S.ops) q.set('o', 0);
  if (S.priced) { q.set('p', S.annual); q.set('f', S.setup); }
  return `#${view}?${q}`;
}
function fromHash() {
  const [view, qs] = location.hash.slice(1).split('?');
  if (qs) {
    const q = new URLSearchParams(qs), num = (v, lo, hi) => Math.min(hi, Math.max(lo, Number(v)));
    const s = (q.get('s') || '').split('.').filter(x => /^\d+$/.test(x)).map(x => num(x, 0, N - 1)).slice(0, 10);
    if (s.length) S.signs = s;
    if (['golive', 'sign', 'split', 'backstop'].includes(q.get('t'))) S.trigger = q.get('t');
    if (q.has('l') && !isNaN(q.get('l'))) S.slip = Math.round(num(q.get('l'), 0, 6));
    if (['0.5', '0.75', '1'].includes(q.get('e'))) S.effect = +q.get('e');
    if (q.has('w') && !isNaN(q.get('w'))) S.weeks.adt = Math.round(num(q.get('w'), 4, 24));
    if (q.get('o') === '0') S.ops = false;
    if (+q.get('p') > 0) { S.annual = num(q.get('p'), 1000, 5e6); S.priced = true; if (q.has('f') && !isNaN(q.get('f'))) S.setup = num(q.get('f'), 0, 5e6); }
    S.early = Object.fromEntries((q.get('x') || '').split('.').filter(k => GATES.some(g => g.id === k && g.early)).map(k => [k, true]));
  }
  return VIEWS.some(v => v[0] === view) ? view : 'start';
}

// ---------- charts ----------
const x = (m, w) => (m + .5) / N * w;
const nice = v => { const p = 10 ** Math.floor(Math.log10(v || 1)); return [1, 1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10].map(k => k * p).find(k => k >= v); };
const axis = (w, h) => Array.from({ length: 8 }, (_, q) => q * 3).filter(m => w > 520 || m % 6 === 0).map(m => `<text x="${x(m, w)}" y="${h + 19}" text-anchor="${m ? 'middle' : 'start'}" ${m ? '' : 'dx="-8"'}>${m % 12 ? NAMES[m % 12] : 'Jan ’' + (27 + m / 12)}</text>`).join('');
const grid = (w, h, max, f, at = [.5, 1]) => at.map(k => `<line x1="0" x2="${w}" y1="${h - h * k}" y2="${h - h * k}" stroke="#e4e6e8"/><text x="0" y="${h - h * k - 5}">${f(max * k)}</text>`).join('') + `<line x1="0" x2="${w}" y1="${h}" y2="${h}" stroke="#1a1c1e"/>`;
const cursor = (w, h) => `<line class="cur" x1="${x(S.cursor, w)}" x2="${x(S.cursor, w)}" y1="-6" y2="${h}" stroke="#1a1c1e" stroke-width="1" opacity=".45"/>`;
const step = (d, w, h, max) => d.map((v, m) => `${m ? 'L' : 'M'}${m / N * w},${h - v / max * h}L${(m + 1) / N * w},${h - v / max * h}`).join('');
const svg = (w, h, body, label) => `<svg viewBox="0 -20 ${w} ${h + 46}" height="${h + 46}" role="img" aria-label="${label}">${body}</svg>`;

const stack = (w, h, sets, order, f, label) => {
  const sum = sets[order[0]].map((_, m) => order.reduce((s, k) => s + sets[k][m], 0)), max = nice(Math.max(...sum) * 1.03), bw = w / N;
  let out = grid(w, h, max, f, [1]);
  for (let m = 0; m < N; m++) { let y = h; for (const k of order) { const v = sets[k][m] / max * h; if (v > .4) out += `<rect x="${m * bw + 1.5}" y="${y - v}" width="${bw - 3}" height="${Math.max(0, v - 1)}" fill="var(--${k})"/>`; y -= v; } }
  return svg(w, h, out + cursor(w, h) + axis(w, h), label);
};
const lanes = (w, h, body, label) => svg(w, h, [0, 6, 12, 18].map(m => `<line x1="${x(m, w)}" x2="${x(m, w)}" y1="-4" y2="${h}" stroke="#e4e6e8"/><text x="${x(m, w)}" y="${h + 19}" text-anchor="${m ? 'middle' : 'start'}" ${m ? '' : 'dx="-8"'}>${m % 12 ? NAMES[m % 12] : 'Jan ’' + (27 + m / 12)}</text>`).join('') + body, label);
const DRAW = {
  s1(w) {
    const late = o => { const r = run({ slip: S.slip + 3, trigger: o }); return r.hs.map(h => M.invoices(h, r.a).find(v => v.what === 'Year 1')).filter(Boolean).map(v => v.m + r.a.payLag); };
    const row = (ms, y, c, t) => `<text class="k" x="0" y="${y - 13}">${t}</text><line x1="0" x2="${w}" y1="${y}" y2="${y}" stroke="#c9cdd0"/>` + ms.filter(m => m < N).map(m => `<circle cx="${x(m, w)}" cy="${y}" r="6.5" fill="${c}" stroke="#fff" stroke-width="2"/>`).join('');
    return lanes(w, 88, row(late('golive'), 20, '#9aa0a5', 'Billed only at go-live') + row(late('backstop'), 70, '#2a63c9', 'With a 120-day due date'), 'First annual fees arrive earlier with a due date');
  },
  s2(w) {
    const ends = [], bars = [...R.hs].sort((p, q) => p.sign - q.sign).filter(h => h.sign < N).map(h => { let r = ends.findIndex(e => e <= h.sign); if (r < 0) r = ends.length; ends[r] = h.live; return { ...h, r }; });
    const rows = Math.max(1, ends.length), H = Math.min(rows, 6) * 24 + 4;
    return `<div class="key">${S.ops ? '<span><i style="background:var(--ops)"></i>Your operations lead</span>' : ''}${!S.ops || rows > 1 ? '<span><i style="background:var(--contractor)"></i>Contractors</span>' : ''}</div>` +
      lanes(w, H, bars.filter(b => b.r < 6).map(b => { const l = b.sign / N * w, e = Math.min(N, b.live) / N * w; return `<rect x="${l + 1}" y="${b.r * 24}" width="${Math.max(4, e - l - 2)}" height="18" fill="var(--${S.ops && b.r === 0 ? 'ops' : 'contractor'})"/>`; }).join(''), 'Each go-live as a bar, showing where two overlap');
  },
  s3(w) {
    const p = R.proof.month, q = R.quick.proof.month, l = R.slow.proof.month, y2 = Math.min(...R.hs.map(h => h.yearTwo)), at = m => x(Math.min(N - 1, m), w), y = 34, end = l == null ? w : at(l);
    let out = `<line x1="0" x2="${w}" y1="${y}" y2="${y}" stroke="#c9cdd0"/>`;
    if (q != null) out += `<rect x="${at(q)}" y="${y - 9}" width="${Math.max(4, end - at(q))}" height="18" fill="#b9cbea"/>`;
    if (p != null && p < N) { const r = at(p) > w * .62; out += `<circle cx="${at(p)}" cy="${y}" r="7" fill="#2a63c9" stroke="#fff" stroke-width="2"/><text class="k" x="${at(p)}" y="${y - 17}" text-anchor="${r ? 'end' : 'middle'}">Most likely ${mon(p)}</text>`; }
    if (y2 < N) { const r = at(y2) + 130 > w; out += `<line x1="${at(y2)}" x2="${at(y2)}" y1="${y - 12}" y2="${y + 26}" stroke="#a65f00" stroke-width="2"/><text x="${at(y2) + (r ? -7 : 7)}" y="${y + 27}" text-anchor="${r ? 'end' : 'start'}" style="fill:#8a4b00">Second-year bill</text>`; }
    return lanes(w, 66, out, 'The likely date, and how early or late it could be');
  },
  cash(w) {
    const h = 170, c = R.cash, max = nice(Math.max(...c.signed, ...c.collected) * 1.04), bw = w / N;
    return svg(w, h, grid(w, h, max, usd) +
      c.collected.map((v, m) => `<rect x="${m * bw + 1.5}" y="${h - v / max * h}" width="${bw - 3}" height="${v / max * h}" fill="#dfe8f6"/>`).join('') +
      `<path d="${step(c.signed, w, h, max)}" fill="none" stroke="#1a1c1e" stroke-width="2" stroke-dasharray="4 4"/><path d="${step(c.live, w, h, max)}" fill="none" stroke="#2a63c9" stroke-width="2.5"/>` + cursor(w, h) + axis(w, h),
      'Yearly fees signed, yearly fees live and cash collected, by month');
  },
  hours: w => stack(w, 190, R.work.total, ['founders', 'me', 'ops', 'hire', 'contractor', 'agent'], v => Math.round(v) + ' hours', 'Hours of work each month and who does them'),
  spend: w => stack(w, 200, R.costs, ['contractor', 'hire', 'agent'], usd, 'Money spent each month on outside help, full-time hires and AI agents'),
  proof(w) {
    const h = 170, max = 1.6, y = v => h - Math.min(v, max) / max * h, c = R.proof.curve, line = d => d.map((v, m) => `${m ? 'L' : 'M'}${x(m, w)},${y(v)}`).join('');
    const upto = d => { const i = d.findIndex(v => v > max); return i < 0 ? d : d.slice(0, i + 1); };
    const hi = R.quick.proof.curve, lo = R.slow.proof.curve, inv = Math.min(...R.hs.map(k => k.yearTwo)), px = R.proof.month;
    let out = `<path d="${line(hi)}${lo.map((_, i) => N - 1 - i).map(m => `L${x(m, w)},${y(lo[m])}`).join('')}Z" fill="#dfe8f6"/>`;
    out += `<line x1="0" x2="${w}" y1="${y(1)}" y2="${y(1)}" stroke="#1a1c1e" stroke-dasharray="4 4"/><text class="k" x="0" y="${y(1) - 7}">Enough to tell</text><line x1="0" x2="${w}" y1="${h}" y2="${h}" stroke="#1a1c1e"/>`;
    out += `<path d="${line(upto(c))}" fill="none" stroke="#2a63c9" stroke-width="2.5"/>`;
    if (px != null && px < N) out += `<circle cx="${x(px, w)}" cy="${y(c[px])}" r="5" fill="#2a63c9" stroke="#fff" stroke-width="2"/>`;
    if (inv < N) { const r = x(inv, w) + 165 > w; out += `<line x1="${x(inv, w)}" x2="${x(inv, w)}" y1="${y(.36)}" y2="${h}" stroke="#a65f00" stroke-width="2"/><text x="${x(inv, w) + (r ? -7 : 7)}" y="${y(.1)}" text-anchor="${r ? 'end' : 'start'}" style="fill:#8a4b00">First second-year bill</text>`; }
    return svg(w, h, out + cursor(w, h) + axis(w, h), 'How close you are to having enough patients to tell');
  },
};
function draw() {
  for (const el of $$('.view:not([hidden]) .chart[data-c]')) { const w = Math.round(el.clientWidth); if (w) el.innerHTML = DRAW[el.dataset.c](w); }
  const m = S.cursor, c = R.cash, t = R.work.total, k = R.costs, set = (id, h) => { const e = $(id); if (e) e.innerHTML = h; };
  set('#n-cash', `<b>${mon(m)}:</b> ${usd(c.signed[m])} a year signed, ${usd(c.live[m])} a year live, ${usd(c.collected[m])} collected so far.`);
  set('#n-hours', `<b>${mon(m)}:</b> ` + ['agent', 'contractor', 'hire', 'ops', 'me', 'founders'].filter(o => t[o][m] >= .5).map(o => `${OWNER[o] === 'AI agent' ? 'AI agents' : OWNER[o].toLowerCase()} ${Math.round(t[o][m])}`).join(', ') + ' hours.');
  set('#n-proof', `<b>${mon(m)}:</b> ${R.proof.curve[m] >= 1 ? 'enough patients to tell.' : `${Math.round(R.proof.curve[m] * 100)}% of the patients you’d need.`}`);
  set('#n-spend', `<b>${mon(m)}:</b> ${full(k.contractor[m])} on outside help, ${k.hire[m] ? `${full(k.hire[m])} on full-time hires, ` : ''}${full(k.agent[m])} on AI agents.`);
}
const lineKey = c => `<i style="background:${c};height:3px;vertical-align:middle"></i>`;

// ---------- start ----------
function renderStart() {
  const { hs, proof: p, once } = R, n = hs.length, y2 = Math.min(...hs.map(h => h.yearTwo)), many = three(), isare = many === 'one' ? 'is' : 'are';
  const a = run({ slip: 3, trigger: 'golive' }).cash.collected, b = run({ slip: 3, trigger: 'backstop' }).cash.collected, saved = Math.max(...b.map((v, m) => v - a[m]));
  $('#start').innerHTML = `<div class="open"><h2>Tap a hospital to see what changes</h2><div class="hosps" id="hosps" role="group" aria-label="Hospitals signed"></div><dl class="four" id="four" aria-live="polite"></dl></div>
  <h2 class="sub">Where I’d look first</h2>
  <div class="picks">${[['work', 'Who does what', `${R.work.rows.length} jobs, sorted into AI, contractors, hires and you`], ['golive', 'Going live', 'Every step from signing to launch, and what slows it down'], ['notes', 'First 90 days', 'My plan, and what I’ve already done that’s close to it'], ['contract', 'Contract', 'What I’d ask for, with a real hospital contract as the example']].map(([k, t, d]) => `<a href="#${k}"><b>${t}</b><span>${d}</span></a>`).join('')}</div>
  <h2 class="sub">Three decisions I’d make first</h2>
  <ol class="three">
  <li><h3>Put a due date on the annual fee.</h3><p>If you only bill at go-live, the hospital’s IT team decides when you get paid. I’d make it due at go-live or 120 days after signing, whichever comes first.</p>
    <figure><figcaption>If every go-live runs three months late, first annual fees arrive</figcaption><div class="chart" data-c="s1"></div><p class="now">Up to ${near(saved)} arrives sooner. ${go('contract', 'See what I’d ask for')}</p></figure></li>
  <li><h3>${S.ops ? 'Let your operations lead run one go-live at a time, and use contractors for the next one.' : `Use contractors for go-lives until ${many} ${isare} always running.`}</h3><p>When I was building our NYC office, we’d bring in hourly contractors for two or three months at a time. That stopped making sense once we could plan projects around our own people. I’d use the same test here, and hire once about ${many} go-lives ${isare} always running.</p>
    <figure><figcaption>Go-lives, and who runs them</figcaption><div class="chart" data-c="s2"></div><p class="now">Each one takes about ${Math.round(once.monthly)} hours a month. ${go('money', 'See the costs')}</p></figure></li>
  <li><h3>Put the same data terms in every contract, starting with the next one.</h3><p>Your website says Sonder saves half a day to a full day on each delayed placement. On my numbers, one 200-bed hospital won’t have enough patients to show that. ${n > 1 && p.month != null ? `${cap(WORDS[n])} measured the same way could.` : 'Several measured the same way could.'}</p>
    <figure><figcaption>When you’d have enough patients to know</figcaption><div class="chart" data-c="s3"></div><p class="now">${p.month == null ? 'Not by 2028 with these hospitals.' : `Around ${long(p.month)}${p.month < y2 ? ', before the first hospital gets its second-year bill' : ''}.`} ${go('proof', 'See how I’d prove it')}</p></figure></li>
  </ol>
  <p class="intro">There’s one more group I’d plan for. Nursing facilities never sign with you, but a patient who needs one can’t leave until somebody says yes. ${go('places', 'Here’s what I’d do for them')}.</p>`;
  peek(); draw();
}
const HOSP = '<svg viewBox="0 0 40 44" aria-hidden="true"><path class="bd" d="M3 42V9h34v33z"/><path class="cr" d="M17.500 15h5v5h5v5h-5v5h-5v-5h-5v-5h5z"/><path class="dr" d="M16 42v-7h8v7z"/></svg>';
function peek() {
  const all = [...S.signs].sort((a, b) => a - b), k = Math.min(S.peek, all.length), r = run({ signs: all.slice(0, k) });
  const busy = Math.max(...Array.from({ length: N }, (_, m) => r.hs.filter(h => h.sign <= m && h.live > m).length)), p = r.proof.month;
  $('#hosps').innerHTML = all.map((s, i) => `<button type="button" data-k="${i + 1}" aria-pressed="${i < k}" aria-label="${pl(i + 1, 'hospital')} signed">${HOSP}<span>${mon(s)}</span></button>`).join('');
  $('#four').innerHTML = [
    [usd(r.cash.collected[11]), 'collected by the end of 2027'],
    [busy, `go-live${busy === 1 ? '' : 's'} running at the busiest point`],
    [34 * k, 'promises to keep, if your contracts look like CarePort’s'],
    [p == null || p >= N ? 'Not by 2028' : mon(p), 'when you could show shorter stays'],
  ].map(([v, l]) => `<div><dd>${v}</dd><dt>${l}</dt></div>`).join('');
  $$('#hosps button').forEach(b => (b.onclick = () => { S.peek = +b.dataset.k; peek(); $(`#hosps [data-k="${S.peek}"]`).focus({ preventScroll: true }); }));
}

// ---------- dates ----------
function renderDates() {
  $('#dates').innerHTML = `
  <h2>Move the dates and see what changes</h2>
  <div class="levers">
    <label>Your annual fee<input type="number" id="annual" min="1000" max="5000000" step="1000" value="${S.annual}"></label>
    <label>Annual fee is due<select id="trigger"><option value="backstop">at go-live, or 120 days after signing</option><option value="golive">at go-live</option><option value="split">half at signing, half at go-live</option><option value="sign">at signing</option></select></label>
    <label>Go-lives run late by<select id="slip">${[0, 1, 2, 3, 4, 5, 6].map(n => `<option value="${n}">${n ? pl(n, 'month') : 'nothing'}</option>`).join('')}</select></label>
    <label>Time saved per placement<select id="effect"><option value="0.5">half a day</option><option value="0.75">three-quarters of a day</option><option value="1">a full day</option></select></label>
  </div>
  <dl class="dates" id="strip"></dl>
  <div class="lane"><div><h2>Signing dates</h2><p>Drag a handle to move one. Striped means getting ready, and solid means live.</p><p><button type="button" class="link" id="add">Add a hospital</button> <button type="button" class="link" id="reset" style="margin-left:14px">Start over</button></p></div><div id="hosp"></div></div>
  <div class="lane"><div><h2>Cash</h2><p id="a-cash"></p><p class="now" id="n-cash"></p></div><div><div class="key"><span>${lineKey('#1a1c1e')}Signed, per year</span><span>${lineKey('var(--blue)')}Live, per year</span><span><i style="background:#c9d8f0"></i>Collected so far</span></div><div class="chart" data-c="cash"></div></div></div>
  <div class="lane"><div><h2>People</h2><p id="a-hours"></p><p class="now" id="n-hours"></p></div><div><div class="key" id="k-hours"></div><div class="chart" data-c="hours"></div></div></div>
  <div class="lane"><div><h2>Proof</h2><p id="a-proof"></p><p class="now" id="n-proof"></p></div><div class="chart" data-c="proof"></div></div>`;
  $('#trigger').value = S.trigger; $('#slip').value = S.slip; $('#effect').value = S.effect;
  $('#trigger').onchange = e => { S.trigger = e.target.value; update(); };
  $('#slip').onchange = e => { S.slip = +e.target.value; update(); };
  $('#effect').onchange = e => { S.effect = +e.target.value; update(); };
  $('#annual').onchange = e => price('annual', e.target);
  $('#add').onclick = () => { if (S.signs.length < 10) { S.signs.push(Math.min(N - 1, (S.signs.at(-1) ?? -3) + 3)); rows(); update(); } };
  $('#reset').onclick = () => { Object.assign(S, fresh()); history.replaceState(null, '', '#dates'); all(); };
  rows();
}
function price(key, el) { S[key] = Math.min(+el.max, Math.max(+el.min, +el.value || +el.min)); S.priced = true; el.value = S[key]; update(); }
function rows() {
  $('#hosp').innerHTML = S.signs.map((s, i) => `<div class="hosp"><div class="cap"><div><b>Hospital ${i + 1}</b> <span id="cap${i}"></span></div>${S.signs.length > 1 ? `<button type="button" class="link" data-rm="${i}" aria-label="Remove hospital ${i + 1}">Remove</button>` : ''}</div>
    <div class="track"><i class="prep"></i><i class="on"></i><input type="range" min="0" max="${N - 1}" step="1" value="${s}" data-i="${i}" aria-label="Hospital ${i + 1} signing month"></div></div>`).join('');
  $$('#hosp input').forEach(el => (el.oninput = () => { S.signs[+el.dataset.i] = +el.value; update(); }));
  $$('#hosp [data-rm]').forEach(b => (b.onclick = () => { S.signs.splice(+b.dataset.rm, 1); rows(); update(); }));
}
const fmt1 = v => v.toFixed(1).replace('.0', '');
function hireText() {
  const g = R.work.hires.golive, r = `${fmt1(R.high.once.need)} to ${fmt1(R.low.once.need)}`;
  return { r, when: g.start == null ? 'You don’t get there on these dates' : `On these dates, that’s ${mon(g.start)}`, start: g.start };
}
function updateDates() {
  const { hs, work: w, proof: p } = R, fee = firstFee(R), late = firstFee(R.late), h = hireText(), [q, s] = [R.quick.proof.month, R.slow.proof.month];
  $('#strip').innerHTML = [
    ['First annual fee arrives', fee >= N ? 'After 2028' : mon(fee), late > fee ? `${mon(late)} if go-lives run three months later` : 'Holds even if go-lives run three months later'],
    ['Hire a second go-live person', `When ${three()} ${three() === 'one' ? 'is' : 'are'} always running`, `${h.when}. The real number could be ${h.r}`],
    ['Enough patients to test your claim', p.month == null ? 'Not by 2028' : cap(p.month >= N ? 'after 2028' : mon(p.month)), q == null ? 'Even in the best case, not by 2028' : `Between ${mon(q)} and ${s == null ? 'some time after 2028' : mon(s)}`],
  ].map(([t, d, n], i) => `<div><dt><span class="lg">${t}</span><span class="tiny">${['First annual fee', 'Hire at', 'Enough patients'][i]}</span></dt><dd class="d"><span class="lg">${d}</span><span class="tiny">${i === 1 ? `${Math.max(1, Math.round(R.once.need))} at once` : d}</span></dd><dd class="n">${n}</dd></div>`).join('');
  hs.forEach((k, i) => {
    const t = $$('#hosp .track')[i]; if (!t) return; const pc = v => `${Math.min(100, v / N * 100)}%`, a = $('.prep', t), b = $('.on', t);
    a.style.left = pc(k.sign + .5); a.style.right = `calc(100% - ${pc(k.live + .5)})`; b.style.left = pc(k.live + .5); b.style.right = '0';
    $(`#cap${i}`).textContent = `signs ${mon(k.sign)}, live ${k.live < N ? mon(k.live) : 'after 2028'}`;
  });
  $('#a-cash').textContent = {
    golive: `Every month a go-live slips, that hospital’s ${usd(S.annual)} slips too.`,
    split: 'Half at signing covers the go-live work with room to spare. Hospitals usually accept this more easily than the full fee.',
    backstop: 'The 120-day date only matters when a hospital runs late. Try setting go-lives three months late, then change when the fee is due.',
    sign: 'This is the best for your cash and the hardest to get. Most CFOs will want something working before they pay for a year.' }[S.trigger];
  const busy = Math.max(...w.total.me), bm = w.total.me.indexOf(busy), any = Object.values(w.hires).some(k => k.start != null);
  $('#k-hours').innerHTML = Object.entries(OWNER).filter(([k]) => (k !== 'hire' || any) && (k !== 'ops' || S.ops)).map(([k, v]) => `<span><i style="background:var(--${k})"></i>${v === 'AI agent' ? 'AI agents' : v}</span>`).join('');
  $('#a-hours').textContent = `One go-live takes about ${Math.round(R.once.monthly)} hours a month. ${S.ops ? `I assumed your operations lead can give ${S.opsHours}. Contractors cover the rest, and a hire` : 'A full-time hire'} starts to pay off around ${Math.round(w.hires.golive.breakEven)} contractor hours a month. My own regular work peaks at ${Math.round(busy)} hours in ${long(bm)}${busy > S.myHours ? ', which is more than one person can do' : '. The rest of my time goes to the projects nobody owns yet'}.`;
  const alone = M.monthsAlone(S);
  $('#a-proof').textContent = `${alone === Infinity ? 'On my numbers, one 200-bed hospital can’t settle this alone, even with a year of “before” numbers.' : `One 200-bed hospital would need about ${Math.round(alone)} months alone.`} ${hs.length > 1 && p.month != null ? `${cap(WORDS[hs.length])} together get there around ${long(p.month)}. The shaded area shows how far off that could be.` : 'You’d need more hospitals, measured the same way.'}`;
  draw();
}

// ---------- money ----------
function renderMoney() {
  const { per, costs: c, work: w, cash } = R, open = document.activeElement?.dataset?.key, lo = year1(R.low), hi = year1(R.high), y1 = year1(R), left = S.setup - per.onceTotal;
  const items = (l, tot, agent) => l.map(x => `<tr><td>${x.name}</td><td class="r">${full(x.cost)}</td></tr>`).join('') + (agent > 0 ? `<tr><td>AI agents</td><td class="r">${full(agent)}</td></tr>` : '') + `<tr><th>Total</th><th class="r">${full(tot)}</th></tr>`;
  const sum = l => l.reduce((s, x) => s + x.cost, 0), any = Object.values(w.hires).some(k => k.start != null), h = hireText();
  $('#money').innerHTML = `<h2>${left >= 0 ? 'The setup fee just about covers a go-live' : 'The setup fee doesn’t cover a go-live'}</h2>
  <p class="intro">Getting one hospital live takes about ${near(per.onceTotal)} of work at outside rates. If the work takes 30% less or more time than I think, it’s ${near(R.low.per.onceTotal)} to ${near(R.high.per.onceTotal)}. After that, supporting the hospital costs about ${near(per.yearlyTotal)} a year.</p>
  <div class="levers"><label>Your setup fee<input type="number" data-key="setup" min="0" max="5000000" step="250" value="${S.setup}"></label><label>Your annual fee<input type="number" data-key="annual" min="1000" max="5000000" step="1000" value="${S.annual}"></label><label>Who runs go-lives first<select id="ops"><option value="1">Your operations lead</option><option value="0">Contractors</option></select></label></div>
  <div class="two" style="margin-top:26px"><div><h3>Once, to go live</h3><table class="bill">${items(per.once, per.onceTotal, per.onceTotal - sum(per.once))}</table><p class="note">${left >= 0 ? `${full(left)} left from the setup fee.` : `${full(-left)} more than the setup fee.`} ${S.ops ? `If your operations lead runs the go-live, the training and the introductions, you’d pay about ${near(per.onceTotal - per.own)} outside.` : ''}</p><p class="note">Your website says hospitals don’t need retraining. I kept CarePort’s training hours in, because staff will want someone nearby in the first weeks. Without them, the total is about ${near(per.onceTotal - per.training)}.</p></div>
  <div><h3>Each year after that</h3><table class="bill">${items(per.yearly, per.yearlyTotal, per.yearlyTotal - sum(per.yearly))}</table><p class="note">That’s ${Math.round(per.yearlyTotal / S.annual * 100)}% of the annual fee. It leaves out what the product itself costs to run, which I don’t know.</p></div></div>
  <h2 class="sub">What running the company would cost</h2>
  <p>About ${near(y1)} in 2027, or ${near(lo)} to ${near(hi)} if my hours are off by 30%. At the price above, you’d collect about ${near(cash.collected[11])} that year. This leaves out salaries for the people you already have, and for me.</p>
  <div class="key">${['contractor', 'hire', 'agent'].filter(k => k !== 'hire' || any).map(k => `<span><i style="background:var(--${k})"></i>${k === 'agent' ? 'AI agents' : OWNER[k]}</span>`).join('')}</div><div class="chart" data-c="spend"></div><p class="now" id="n-spend"></p>
  <h2 class="sub">When to stop using contractors</h2>
  <p>In our NYC office, the contractors were hourly, on two to three month terms, and the hires came over one to two years. So here I only count a job as full-time once the hours hold up for longer than one contractor’s term.</p>
  <p style="margin-top:-6px">For go-lives, that means about ${three()} running at once, every month. ${h.when}.</p>
  <div class="scroll"><table class="stack"><thead><tr><th>Job</th><th>Yearly salary</th><th>Hourly rate</th><th class="r">Hours a month to justify a hire</th><th class="r">Busiest month</th><th>What I’d do</th></tr></thead><tbody>${Object.entries(w.hires).map(([k, x]) => `<tr><th>${FAMILY[k]}</th><td data-l="Yearly salary"><input type="number" step="5000" min="40000" max="400000" value="${S.families[k].salary}" data-k="${k}" data-p="salary" aria-label="${FAMILY[k]} salary"></td><td data-l="Hourly rate"><input type="number" step="5" min="20" max="600" value="${S.families[k].rate}" data-k="${k}" data-p="rate" aria-label="${FAMILY[k]} hourly rate"></td><td class="r" data-l="Hours to justify a hire">${Math.round(x.breakEven)}</td><td class="r" data-l="Busiest month">${Math.round(x.peak)}</td><td data-l="What I’d do">${x.start == null ? 'Keep it outside' : `Hire by ${mon(x.start)}`}</td></tr>`).join('')}</tbody></table></div>
  <p class="intro">Money isn’t the only reason to hire. If a large health system wants a named privacy officer on its calls, I’d hire one before the hours justify it.</p>${cite(['pay', 'ctrl', 'law', 'epic', 'soc', 'peo'])}`;
  $('#ops').value = S.ops ? '1' : '0'; $('#ops').onchange = e => { S.ops = e.target.value === '1'; update(); $('#ops').focus({ preventScroll: true }); };
  $$('#money [data-key]').forEach(i => (i.onchange = () => price(i.dataset.key, i)));
  $$('#money [data-k]').forEach(i => (i.onchange = () => { S.families[i.dataset.k][i.dataset.p] = Math.min(+i.max, Math.max(+i.min, +i.value || +i.min)); update(); }));
  draw();
}

// ---------- work ----------
function renderWork() {
  const { rows: rs, hires } = R.work, read = rs.find(r => r.name.startsWith('First read')), sort = rs.find(r => r.name.startsWith('Sort card'));
  const own = r => S.ops && r.family === 'golive' ? 'ops' : r.who;
  const next = r => own(r) === 'ops' ? 'Contractors help when two overlap' : r.who === 'agent' ? (r.grad == null ? 'I check every one' : `I check every one until ${mon(r.grad)}`) : r.who === 'contractor' ? (hires[r.family]?.start != null ? `Becomes a hire in ${mon(hires[r.family].start)}` : 'Stays outside') : r.who === 'founders' ? 'Stays with you' : 'Stays with me';
  const openIds = $$('#work .job[open]').map(d => d.dataset.id), count = k => rs.filter(r => own(r) === k).length;
  const areas = $$('#work .area[open]').map(d => d.dataset.a), all = S.filter === 'all', sq = r => `<i class="${all || own(r) === S.filter ? '' : 'dim'}" style="background:var(--${own(r)})" title="${r.name}"></i>`;
  const total = Math.round(read.reps.reduce((a, b) => a + b, 0) / 10) * 10;
  $('#work').innerHTML = `<h2>${rs.length} jobs, and only ${WORDS[count('founders')]} have to be yours</h2>
  <p class="intro">Each square is one job. Tap an area to see them.</p>
  <div class="filters" role="group" aria-label="Show">${[['all', 'Everyone'], ...['agent', 'contractor', 'ops', 'me', 'founders'].filter(count).map(k => [k, `${k === 'agent' ? 'AI agents' : OWNER[k]}, ${count(k)}`])].map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${S.filter === k}">${k === 'all' ? '' : `<i class="dot" style="background:var(--${k})"></i>`}${l}</button>`).join('')}</div>
  <div class="areas">${[...new Set(rs.map(r => r.fn))].map(fn => { const jobs = rs.filter(r => r.fn === fn), show = jobs.filter(r => all || own(r) === S.filter); return `<details class="area" data-a="${fn}" ${areas.includes(fn) ? 'open' : ''}><summary><span class="fnm">${fn}</span><span class="sq">${jobs.map(sq).join('')}</span><span class="ct">${pl(show.length, 'job')}</span></summary>${show.map(r => `<details class="job" data-id="${r.id}" ${openIds.includes('' + r.id) ? 'open' : ''}><summary><span class="nm">${r.name}</span><span class="sm"><i class="dot" style="background:var(--${own(r)})"></i>${OWNER[own(r)]}</span><span class="sm hr">${Math.round(r.hours.slice(0, 12).reduce((a, b) => a + b, 0))} hours in 2027</span><span class="sm ck">${next(r)}</span></summary><div class="in">${r.spec ? `<dl class="spec"><dt>Starts when</dt><dd>${r.spec.starts}.</dd><dt>What it does</dt><dd>${r.spec.does}.</dd><dt>Asks me when</dt><dd>${r.spec.stops}.</dd></dl>` : `<p>${r.why}</p>`}${cite(r.src)}</div></details>`).join('')}</details>`; }).join('')}</div>
  <h2 class="sub">How I sorted them</h2>
  <p class="intro">I’ve done a version of this before. For our NYC office, I made an “Org Chart of Responsibilities and Skills” to see what AI could take on, what we could train someone to do, and when we really needed to hire.</p>
  <ol class="rules"><li>Does it need a license, someone independent, or a service that already exists? Pay for it.</li><li>Does someone have to make a call or keep a relationship? A person does it.</li><li>Can someone check the result faster than doing it over? An AI agent does it.</li><li>Is it anything else? Bring in a specialist by the hour until there’s enough work for a full-time person.</li></ol>
  <h2 class="sub">When I’d stop checking the AI’s work</h2>
  <p>Fifty in a row with no mistakes still leaves room for about 6 errors in 100. It takes 150 to be fairly sure it’s under 2. For contracts I’d want 600, because one missed clause can cost more than a year’s fee.</p>
  <div class="runs">${[['Sorting card charges', sort], ['Reading contracts', read]].map(([t, r]) => { const got = Math.round(r.reps.reduce((a, b) => a + b, 0)), k = Math.min(100, got / r.need * 100); return `<div><div class="ln"><span>${t}</span><b>${r.grad == null ? 'I’d check every one' : `Spot checks from ${mon(r.grad)}`}</b></div><div class="rail"><i style="width:${k}%;background:var(--${r.grad == null ? 'contractor' : 'agent'})"></i></div><p class="note">${got >= r.need ? `Needs ${r.need} in a row. We’ll see about ${Math.round(r.reps[1])} a month.` : `Needs ${r.need} in a row. ${cap(WORDS[S.signs.length])} contract${S.signs.length === 1 ? '' : 's'} only give us about ${total}.`}</p></div>`; }).join('')}</div>`;
  $$('#work [data-f]').forEach(b => (b.onclick = () => { S.filter = b.dataset.f; renderWork(); if (S.filter !== 'all') $$('#work .area').forEach(d => (d.open = !!$('.job', d))); $(`#work [data-f="${S.filter}"]`).focus({ preventScroll: true }); }));
}

// ---------- going live ----------
function renderGolive() {
  const { rows: rs, end } = R.path, lo = Math.min(0, ...rs.map(r => r.start)), span = end - lo, pc = v => (v - lo) / span * 78;
  const openIds = $$('#golive .gate[open]').map(d => d.dataset.id), by = Object.fromEntries(rs.map(r => [r.id, r]));
  const slow = GATES.filter(g => by[g.id].critical).sort((a, b) => (by[b.id].end - by[b.id].start) - (by[a.id].end - by[a.id].start))[0];
  const saved = M.schedule(GATES, { weeks: S.weeks }).end - end, why = { adt: 'The connection to the hospital’s records system takes the longest', rules: 'Learning how the case managers work takes the longest', sec: 'The security review takes the longest', base: 'Collecting the “before” numbers takes the longest' }[slow.id] || `“${slow.name}” takes the longest`;
  $('#golive').innerHTML = `<h2>${end} weeks from signing to going live</h2>
  <p class="intro">${why}. ${saved > 0 ? `Starting early saves ${pl(saved, 'week')} at each hospital.` : 'Starting the security review early doesn’t help by itself, because everyone is still waiting for hospital IT. Ask for a place in their line first.'}</p>
  <div class="opts"><label><input type="checkbox" data-e="adt" ${S.early.adt ? 'checked' : ''}>Get in the IT team’s line 4 weeks before signing</label><label><input type="checkbox" data-e="sec" ${S.early.sec ? 'checked' : ''}>Start the security review 5 weeks before signing, under an NDA</label><label><input type="checkbox" data-e="ai" ${S.early.ai ? 'checked' : ''}>Send the AI committee its paperwork 5 weeks before signing</label>
  <div class="slide"><span>Time in the IT team’s line</span><input type="range" min="4" max="24" value="${S.weeks.adt}" id="wk" aria-label="Weeks to connect to the records system"><output>${S.weeks.adt} weeks</output></div></div>
  <div class="key"><span><i style="background:var(--blue)"></i>A delay here delays the launch</span><span><i style="background:#b9cbea"></i>Has some room</span></div>
  ${GATES.map(g => { const r = by[g.id]; return `<details class="gate" data-id="${g.id}" ${openIds.includes(g.id) ? 'open' : ''}><summary><span><span class="nm">${g.name}</span>${g.door ? ' <span class="tag">One chance</span>' : ''}</span><span class="bar" style="--zero:${pc(0)}%"><i class="${r.critical ? 'crit' : ''}" style="left:${pc(r.start)}%;width:max(4px,${pc(r.end) - pc(r.start)}%)"></i><em style="left:${pc(r.end)}%">${r.end === r.start ? 'Day one' : pl(r.end - r.start, 'week')}</em></span></summary><div class="in"><dl class="spec"><dt>Who</dt><dd>${g.owner}</dd><dt>Finished when</dt><dd>${g.close}</dd><dt>What goes wrong</dt><dd>${g.risk}</dd></dl>${cite(g.src)}</div></details>`; }).join('')}
  <p class="intro" style="margin-top:22px">I’d protect the two marked “One chance” above everything else. If hospital IT is late, you lose weeks. If you launch without the “before” numbers, you can’t show the hospital what changed, and you won’t feel it until renewal.</p>`;
  $$('#golive [data-e]').forEach(c => (c.onchange = () => { S.early[c.dataset.e] = c.checked; update(); $(`#golive [data-e="${c.dataset.e}"]`).focus({ preventScroll: true }); }));
  $('#wk').onchange = e => { S.weeks.adt = +e.target.value; update(); $('#wk').focus({ preventScroll: true }); };
  $('#wk').oninput = e => { e.target.nextElementSibling.textContent = `${e.target.value} weeks`; };
}

// ---------- proof ----------
const SLIDES = [
  ['delayedShare', 'Placements that get delayed', .2, 1, .05, v => `${Math.round(v * 100)}%`, 'My guess'],
  ['daysSaved', 'Days saved on each', .25, 1.5, .05, v => v.toFixed(2), 'Your website says 0.5 to 1'],
  ['backfill', 'Empty beds that get used again', 0, 1, .05, v => `${Math.round(v * 100)}%`, 'My guess. High if patients wait in the ER for a bed, near zero if the hospital has empty ones'],
  ['margin', 'What the hospital earns on a new patient', 2000, 15000, 500, v => full(v), 'My guess. The hospital’s finance team will know'],
];
function renderProof() {
  const date = m => m == null || m >= N ? 'Not by 2028' : mon(m), live = Math.min(...R.hs.map(h => h.live)), ms = MEASURES.map(m => ({ ...m, effect: m.main ? S.effect : m.effect }));
  const opt = m => ({ effect: m.effect, sd: m.sd, n: m.n, baseline: m.baseline }), alone = m => { const v = M.monthsAlone(S, opt(m)); return v === Infinity ? null : Math.ceil(live + v); }, all = m => M.proof(R.hs, S, opt(m)).month;
  const r = ROLES.find(q => q.id === S.role) || ROLES[0], shown = r.show.map(i => ms[i]);
  $('#proof').innerHTML = `<h2>Who are you about to meet?</h2>
  <p class="intro">Your website makes three claims, and different people will check different ones. The goal is something a hospital CFO believes and a researcher can check.</p>
  <div class="who" role="group" aria-label="Person">${ROLES.map(q => `<button type="button" data-r="${q.id}" aria-pressed="${q.id === r.id}">${q.name}</button>`).join('')}</div>
  <div class="role"><div><p class="lab">They’ll probably ask</p><p class="ask">${r.ask}</p><p class="lab">What your website says</p><p>${r.claim}</p></div>
  <div><p class="lab">What I’d show them</p><p>${r.bring}</p><table class="stack mini"><thead><tr><th>Measure</th><th>First hospital alone</th><th>All of yours together</th></tr></thead><tbody>${shown.map(m => `<tr><th>${m.name}</th><td data-l="First hospital alone">${alone(m) == null ? 'Can’t tell' : date(alone(m))}</td><td data-l="All of yours together">${date(all(m))}</td></tr>`).join('')}</tbody></table><p class="lab">What I wouldn’t say</p><p>${r.avoid}</p></div></div>
  ${r.id === 'cfo' ? `<h2 class="sub">What is a day worth?</h2>
  <p>Your $1 to 3M uses the average cost of a day, about $3,200. But the nurses and the building cost the same if one patient leaves early. A University of Michigan study put the last full day at only about $420. The bigger value comes when another patient needs the bed.</p>
  <div class="two"><div class="val" id="val"></div><div id="sl">${SLIDES.map(([k, l, lo, hi, st, f, n]) => `<div class="slide"><span>${l}</span><input type="range" min="${lo}" max="${hi}" step="${st}" value="${S.v[k]}" data-v="${k}" aria-label="${l}"><output>${f(S.v[k])}</output><small>${n}</small></div>`).join('')}</div></div><p id="valnote" class="intro"></p>${cite(['fha', 'taheri', 'rauh', 'hcup'])}` : ''}
  <p class="intro">Before launch, I’d get all four in one room to agree on what counts. I’ve led 100+ workshops with leadership teams, so I know this part well. Nursing facilities will want proof too, and ${go('places', 'it’s different proof')}.</p>
  <h2 class="sub">The question I’d ask every family</h2>
  <p>Your blog says Akash’s grandmother spent six of her seven hospital days waiting for a place to go. No measure of hours would show what that was like. So I’d ask each family one thing before they leave: did you know what was happening next, and when?</p>${cite(['blog'])}
  <details class="cl" style="margin-top:30px"><summary><h3>How I’d measure it</h3><span class="sm">Start on half the units, and compare them with the half that’s waiting</span></summary><div class="in"><div class="scroll"><table class="stack"><thead><tr><th>What we’d measure</th><th>Change we’d look for</th><th>First hospital alone</th><th>All of yours together</th></tr></thead><tbody>${ms.map(m => `<tr><th>${m.name}</th><td data-l="Change we’d look for">${m.effect} ${m.unit}</td><td data-l="First hospital alone">${alone(m) == null ? 'Can’t tell' : date(alone(m))}</td><td data-l="All of yours together">${date(all(m))}</td></tr>`).join('')}</tbody></table></div><p class="why">Readmissions won’t have enough patients to prove anything. I’d watch them every month and agree in advance on what would make us stop.</p></div></details>
  <details class="cl"><summary><h3>What could make the results misleading</h3><span class="sm">Insurers, Congress, a new Medicare program and shared staff</span></summary><div class="in">${NOISE.map(n => `<div class="claim"><h3>${n.t}</h3><div><p>${n.d}</p>${cite(n.src)}</div></div>`).join('')}</div></details>`;
  $$('#proof [data-r]').forEach(b => (b.onclick = () => { S.role = b.dataset.r; renderProof(); $(`#proof [data-r="${S.role}"]`).focus({ preventScroll: true }); }));
  $$('#sl input').forEach(i => (i.oninput = () => { S.v[i.dataset.v] = +i.value; i.nextElementSibling.textContent = SLIDES.find(s => s[0] === i.dataset.v)[5](+i.value); valueBars(); }));
  if (r.id === 'cfo') valueBars();
}
function valueBars() {
  const v = M.value(S.v), max = Math.max(3.2e6, v.average, v.credited), w = k => `${Math.max(.6, k / max * 100)}%`;
  $('#val').innerHTML = `<div><div class="ln"><span>Your website</span><b>$1M to $3M</b></div><div style="height:26px;margin-left:${1e6 / max * 100}%;width:${2e6 / max * 100}%;background:#f0c78a"></div></div>` +
    [['Using the average cost of a day', v.average, 'lt'], ['What a careful CFO might count', v.credited, ''], ['If nobody uses the empty beds', v.variable, 'lt']].map(([l, k, c]) => `<div><div class="ln"><span>${l}</span><b>${usd(k)}</b></div><div class="b ${c}" style="width:${w(k)}"></div></div>`).join('');
  $('#valnote').innerHTML = S.priced ? `At your price of ${full(S.annual)}, a 200-bed hospital gets <b>$${(v.credited / S.annual).toFixed(1)} back for every $1</b> by the careful count. ${v.credited / S.annual >= 2 ? 'I’d lead with that number, because the CFO can check it.' : 'That’s thin. A hospital this size may need a lower price.'}` : `If a CFO wants $3 back for every $1 spent, the careful count supports a fee of up to <b>${near(v.credited / 3)} a year</b> at a 200-bed hospital. ${go('dates', 'Put in your price')} to see what the hospital gets back.`;
}

const HOUSE = c => `<svg class="${c}" viewBox="0 0 40 38" aria-hidden="true"><path d="M20 2 38 17h-4v19H6V17H2z"/></svg>`;
function renderPlaces() {
  const first = M.proof(R.hs, S, { effect: MEASURES[0].effect, sd: MEASURES[0].sd, n: MEASURES[0].n, baseline: MEASURES[0].baseline }).month, stay = R.proof.month;
  $('#places').innerHTML = `<h2>The partners who never sign a contract</h2>
  <p class="intro">Hospitals pay you, but a patient who needs rehab can’t leave until a nursing facility says yes. Those facilities didn’t pick Sonder, so the key is making sure your call is always worth answering.</p>
  <h2 class="sub">How many do you have to ask?</h2>
  <div class="ask1"><div class="slide"><span>How often a facility says yes</span><input type="range" min=".15" max=".8" step=".01" value="${S.yes}" id="yes" aria-label="How often a facility says yes"><output></output></div><div class="homes" id="homes"></div><p id="asktext"></p></div>
  <p>Your website says Sonder works on placements in parallel. That’s great for the hospital. For a facility, it can mean a lot more referrals it was never going to take, and at some point they stop picking up. I’d judge us on how often they say yes, not how many we ask.</p>
  <p class="note">The 32% is WellSky’s 2024 average, and it covers all care after the hospital, not only nursing facilities. They counted 6.6 referrals for each patient. My math assumes each facility decides on its own, and harder patients will take more.</p>${cite(['yes'])}
  <h2 class="sub">What they say hospitals leave out</h2>
  <p>Researchers asked nursing facilities about 471 hospital relationships. This is how often each one was missing. In half of them, the information at least sometimes shows up after the patient does.</p>
  <div class="gaps">${GAPS.map(([t, v]) => `<div><div class="ln"><span>${t}</span><b>${Math.round(v)}%</b></div><div class="rail"><i style="width:${v}%;background:var(--contractor)"></i></div></div>`).join('')}</div>${cite(['gaps'])}
  <h2 class="sub">The promise I’d make them</h2>
  <p class="vow">If we call you, the patient is a fit and the packet is complete.</p>
  <p>Your website makes three promises to hospitals. I didn’t find one for facilities, so I’d start with this one. Then I’d send each facility its own numbers every month: how many of our referrals they took, how often they had to come back for something, and how long they waited on us.</p>
  ${first != null && first < N ? `<p>Faster answers are also ${stay == null || first < stay ? 'something you can show early' : 'worth tracking'}. On these dates you’d have enough by ${long(first)}${stay != null && first < stay ? `, compared with ${long(stay)} for shorter stays` : ''}.</p>` : ''}
  <h2 class="sub">What I’d never do</h2>
  <p><b>Charge them.</b> In June 2026, the federal inspector general looked at a home health agency paying a subscription to get hospital referrals through software. It said that could count as a kickback, because the agencies that paid got to patients faster. The opinion only covers that one company, but I’d treat it as our rule. Hospitals pay, facilities don’t, and nobody moves up a list for money.</p>
  <p><b>Show one facility another one’s numbers.</b> They compete with each other, and they need to trust us with this.</p>${cite(['oig'])}
  <h2 class="sub">How I’d start</h2>
  <p>With the 20 facilities the first hospital uses most. Each one gets a person’s name and number, tells us how they want to be called, and can ask for a human any time. After a month, I’d call and ask one thing: are we making your day easier or harder?</p>`;
  $('#yes').oninput = e => { S.yes = +e.target.value; homes(); };
  homes();
}
function homes() {
  const n = M.ask(S.yes), v = M.value(M.VALUE).placements / 12, lost = Math.round((n - 1) * v / 10) * 10;
  $('#places output').textContent = `${Math.round(S.yes * 100)}%`;
  $('#homes').innerHTML = HOUSE('got') + HOUSE('lost').repeat(n - 1);
  $('#asktext').innerHTML = `Ask <b>${n} at once</b> and you have a 9 in 10 chance that someone says yes. One gets the patient. The other ${n === 2 ? 'one' : WORDS[n - 1] || n - 1} read the packet for nothing. At a 200-bed hospital, that’s about <b>${lost} wasted referrals a month</b>.`;
}

// ---------- contract ----------
function renderContract() {
  $('#contract').innerHTML = `<h2>What I’d ask for, and where I’d stop</h2>
  <p class="intro">The closest public contract I found is between UMC, a public hospital in Las Vegas, and CarePort, which also handles hospital discharge. I went through it with Claude, then wrote down what I’d want in yours.</p>
  <div style="margin-top:20px">${CLAUSES.map((c, i) => `<details class="cl" ${i === 0 ? 'open' : ''}><summary><h3>${c.name}</h3><span class="sm">${c.saw}${c.where ? ` (${c.where})` : ''}</span><span class="sm">${c.call}</span></summary><div class="in"><div class="cols"><div><h4>I’d ask for</h4><p>${c.ask}</p></div><div><h4>I’d accept</h4><p>${c.fall}</p></div><div><h4>I’d say no to</h4><p>${c.walk}</p></div></div><p class="why">${c.why}</p>${cite(c.src)}</div></details>`).join('')}</div>
  <h2 class="sub">Everything that contract asks for</h2><p>Signing is when the work starts. I had Claude read the contract and list every promise CarePort made, with page numbers. It found 34 and noticed three places where the contract contradicts itself. I’d do the same with each of yours. Nobody has checked every line of this list yet, so treat it as a first draft.</p>
  <details class="cl" id="reg"><summary><h3>The 34 promises</h3><span class="sm">Who would do each one, when, and the page it’s on</span></summary><div class="in"></div></details>
  <details class="cl" id="prm"><summary><h3>What I asked Claude to do</h3><span class="sm">You can use the same instructions</span></summary><div class="in"></div></details>
  <p class="intro" style="margin-top:22px">The master agreement is the version UMC’s committee reviewed in 2023, first written for a different product from the same company. I haven’t seen the signed copy, and I didn’t find the insurance requirements. A lawyer should read any real contract.</p>`;
  lazy('#reg', 'agents/contract-intake/umc-careport.json', async r => { const d = await r.json(), who = { 'Chief of staff': 'Me', Founders: 'You two', Contractor: 'Outside help', Agent: 'AI agent' }; return `<p>${d.conflicts.map(c => `<b>${c.topic}:</b> ${c.text} (${c.page}).`).join(' ')} <b>Not found:</b> ${d.notFound.join(', ').toLowerCase()}.</p><div class="scroll" style="margin-top:14px"><table class="stack"><thead><tr><th>Promise</th><th>Area</th><th>Who</th><th>When</th><th>Page</th></tr></thead><tbody>${d.obligations.map(o => `<tr><th style="font-weight:400">${esc(o.obligation)}</th><td data-l="Area">${esc(o.area)}</td><td data-l="Who">${esc(who[o.doneBy] || o.doneBy)}</td><td data-l="When">${esc(o.when)}</td><td data-l="Page">${esc(o.source.split(' ')[0] === 'CarePort' ? 'Order' : o.source.split(' ')[0])} ${esc(o.page)}</td></tr>`).join('')}</tbody></table></div>`; });
  lazy('#prm', 'agents/contract-intake/prompt.md', async r => `<pre>${esc((await r.text()).replace(/^#.*\n+/, ''))}</pre>`);
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function lazy(id, url, make) {
  const d = $(id), box = $('.in', d);
  d.ontoggle = async () => { if (!d.open || box.innerHTML) return; try { const r = await fetch(url); if (!r.ok) throw 0; box.innerHTML = await make(r); } catch { box.innerHTML = `<p><a href="${url}">Open the file</a></p>`; } };
}

// ---------- notes ----------
function renderNotes() {
  $('#notes').innerHTML = `<h2>My first 90 days</h2>
  <div class="ruler" aria-hidden="true">${PLAN.map((p, k) => `<i style="left:${(k ? PLAN[k - 1].day : 0) / 90 * 100}%;width:${(p.day - (k ? PLAN[k - 1].day : 0)) / 90 * 100}%"></i>`).join('')}</div>
  <ol class="days">${PLAN.map(p => `<li><h3>By day ${p.day}</h3><p>${p.what}</p><p class="done">${p.done}</p></li>`).join('')}</ol>
  <h2 class="sub">What you asked for, and what I’ve done</h2>
  <div class="grew"><div class="ppl" aria-hidden="true">${Array.from({ length: 15 }, (_, k) => `<i class="${k < 2 ? 'was' : ''}"></i>`).join('')}</div><p>When our founding partners let me move to NYC during COVID, I built our consulting firm’s office there from 2 people to 15. I also spend a lot of time with startups. I’m an angel investor in university biotech and health tech spinouts, and I regularly advise healthcare and life sciences startups.</p></div>
  <table class="stack fit"><thead><tr><th>You need</th><th>What I’ve done</th><th>Who I’d bring in</th></tr></thead><tbody>${FIT.map(f => `<tr><th>${f.need}</th><td>${f.me}</td><td class="with">${f.with}</td></tr>`).join('')}</tbody></table>
  <details class="cl" id="assume" style="margin-top:34px" ${S.assume ? 'open' : ''}><summary><h3>What I assumed</h3><span class="sm">Price, hours, placements and statistics</span></summary><div class="in"><dl class="kv">
  <div><dt><b>Price</b></dt><dd>${S.priced ? 'You’ve put in your own.' : `${full(S.setup)} to set up, then ${full(S.annual)} a year rising 4%. It’s what UMC pays CarePort for 541 beds, so it’s probably high for you.`}</dd></div>
  <div><dt><b>Hours and pay</b></dt><dd>The hours are my estimates, except training and launch cover. Pay is from published New York figures where I found them.</dd></div>
  <div><dt><b>Your team</b></dt><dd>Your operations hire gives go-lives ${S.opsHours} hours a month. You can ${go('money', 'switch that off')}.</dd></div>
  <div><dt><b>AI agents</b></dt><dd>${full(S.tools)} a month, plus $${S.perHour} for each hour of work they take on.</dd></div>
  <div><dt><b>Placements</b></dt><dd>${S.placements} delayed a month at a 200-bed hospital: 70% full, five-day stays, 11% going to a facility (federal data, 2013) and 60% of those delayed.</dd></div>
  <div><dt><b>Statistics</b></dt><dd>An 80% chance of catching a real change and a 5% chance of a false alarm, with 1.5 times the patients because they share case managers. I assumed waits vary by three days. If it’s two, one hospital could show it in about ${Math.round(M.monthsAlone(M.DEFAULTS, { sd: 2 }))} months.</dd></div>
  <div><dt><b>A hospital day</b></dt><dd>$3,200 is a Florida average. The $420 is from 2000, so I used $800.</dd></div></dl></div></details>
  <details class="cl"><summary><h3>Sources</h3><span class="sm">${Object.keys(SRC).length} links</span></summary><div class="in"><ul class="sources">${Object.values(SRC).map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join('')}</ul></div></details>
  <p class="intro" style="margin-top:20px">I built this with Claude. It read the contracts, found the sources and wrote the code. No hospital has used it.</p>`;
}

// ---------- CV and letter ----------
function renderDocs() {
  $('#docs').innerHTML = `<h2>CV and cover letter</h2><p class="intro">Here if you need them. Both open as PDFs.</p>
  <ul class="files"><li><a href="docs/Vaibhav%20Shrishail%20-%20Chief%20of%20Staff%20At%20Sonder%20-%20CV.pdf" target="_blank" rel="noopener">Vaibhav Shrishail, CV</a></li><li><a href="docs/Vaibhav%20Shrishail%20-%20Chief%20of%20Staff%20At%20Sonder%20-%20Cover%20Letter.pdf" target="_blank" rel="noopener">Vaibhav Shrishail, cover letter</a></li></ul>`;
}

// ---------- page ----------
let view = 'start';
const RENDER = { start: renderStart, dates: updateDates, money: renderMoney, work: renderWork, golive: renderGolive, proof: renderProof, contract: renderContract, notes: renderNotes, places: renderPlaces, docs: renderDocs };
function show(v, scroll) {
  view = v;
  $('#tabs').innerHTML = VIEWS.map(([k, l]) => `<a href="#${k}" ${k === v ? 'aria-current="page"' : ''}>${l}</a>`).join('');
  $$('.view').forEach(e => (e.hidden = e.id !== v));
  $('#caveat').innerHTML = CAVEAT[v] || ''; $('#caveat').hidden = !CAVEAT[v];
  RENDER[v]();
  const a = $('#tabs [aria-current]'), box = $('#tabs'); box.scrollLeft = a.offsetLeft - box.offsetLeft - 40;
  if (scroll) { const top = $('main').offsetTop - $('.tabs').offsetHeight; if (scrollY > top) scrollTo(0, top); }
}
function update() { compute(); RENDER[view](); }
function all(scroll) { const v = fromHash(); compute(); renderDates(); show(v, scroll); }

addEventListener('hashchange', () => { all(true); if (S.assume && view === 'notes') { S.assume = false; $('#assume').scrollIntoView(); } });
document.addEventListener('click', e => { if (e.target.closest?.('[data-assume]')) S.assume = true; });
let raf; new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }).observe(document.body);
const point = e => { const c = e.target.closest?.('.chart[data-c]'); if (!c) return; const b = c.getBoundingClientRect(), m = Math.min(N - 1, Math.max(0, Math.floor((e.clientX - b.left) / b.width * N))); if (m !== S.cursor) { S.cursor = m; draw(); } };
document.addEventListener('pointermove', point); document.addEventListener('pointerdown', point);
$('#copy').onclick = async e => {
  const url = location.href.split('#')[0] + toHash(view);
  try { await navigator.clipboard.writeText(url); e.target.textContent = 'Copied'; } catch { prompt('Copy this link', url); }
  setTimeout(() => (e.target.textContent = 'Copy a link with my changes'), 2000);
};
all();
history.scrollRestoration = 'manual';
addEventListener('load', () => requestAnimationFrame(() => scrollTo(0, 0)));
