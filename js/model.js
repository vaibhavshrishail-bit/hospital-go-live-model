// Pure functions. No DOM. Tested in test/model.test.mjs.
export const MONTHS = 24;
export const Z = 1.96 + 0.8416; // two-sided 5% significance, 80% power

export const DEFAULTS = {
  signs: [0, 1, 4, 7, 10],      // month each hospital signs, 0 = January 2027
  setup: 51250, annual: 192060, rise: 0.04, trigger: 'backstop', backstop: 4, payLag: 1,
  slip: 0,
  team: 8, hiresPerQuarter: 2,
  myHours: 150,
  ops: true, opsHours: 90, // Sonder's operations lead runs go-lives first; hours a month they can give to it
  // evidence
  placements: 56, baseline: 12, sd: 3.0, effect: 0.75,
  alike: 1.5, // patients who share a case manager have similar waits, so each adds less new information
  hourScale: 1,
  // what the AI agents cost: subscriptions a month, plus usage for each hour of work they take on
  tools: 1500, perHour: 10,
  // hire or contract: loaded = salary x 1.25
  load: 1.25, leadMonths: 3,
  families: {
    golive:  { salary: 150000, rate: 110 },
    nurse:   { salary: 130000, rate: 85 },
    finance: { salary: 170000, rate: 125 },
    privacy: { salary: 165000, rate: 175 },
    data:    { salary: 135000, rate: 120 },
  },
};

// ---------- go-live critical path (weeks) ----------
export function schedule(gates, opts = {}) {
  const done = {}, by = Object.fromEntries(gates.map(g => [g.id, g]));
  const dur = g => Math.max(0, opts.weeks?.[g.id] ?? g.weeks);
  const visit = id => {
    if (done[id]) return done[id];
    const g = by[id], early = opts.early?.[id] ? g.early || 0 : 0;
    const needs = (g.needs || []).map(visit);
    let start = needs.length ? Math.max(...needs.map(n => n.end)) : 0;
    if (early) start = -early;
    return (done[id] = { id, start, end: start + dur(g) });
  };
  gates.forEach(g => visit(g.id));
  const end = Math.max(...Object.values(done).map(d => d.end));
  // walk back from the last gate through whichever dependency set its start
  const critical = new Set();
  const back = id => {
    critical.add(id);
    const g = by[id], s = done[id].start;
    if (opts.early?.[id] && g.early) return;
    const n = (g.needs || []).find(x => Math.abs(done[x].end - s) < 1e-9);
    if (n && done[n].end > 0) back(n); else if (n) critical.add(n);
  };
  back(Object.values(done).find(d => d.end === end).id);
  return { rows: gates.map(g => ({ ...done[g.id], critical: critical.has(g.id) })), end };
}
export const weeksToMonths = w => Math.max(1, Math.round(w / 4.345));

// ---------- hospitals ----------
export function hospitals(a, golive) {
  return a.signs.map((s, i) => ({ i, sign: s, live: s + golive + a.slip, yearTwo: s + golive + a.slip + 12 }));
}

// ---------- cash ----------
export function invoices(h, a) {
  const out = [{ m: h.sign, amt: a.setup, what: 'Setup fee' }];
  const t = a.trigger;
  const firsts = t === 'sign' ? [[h.sign, 1]] : t === 'split' ? [[h.sign, .5], [h.live, .5]]
    : t === 'backstop' ? [[Math.min(h.live, h.sign + a.backstop), 1]] : [[h.live, 1]];
  for (const [m, share] of firsts)
    for (let y = 0; m + 12 * y < MONTHS; y++)
      out.push({ m: m + 12 * y, amt: a.annual * share * (1 + a.rise) ** y, what: `Year ${y + 1}` });
  return out;
}
export function cash(hs, a) {
  const signed = Array(MONTHS).fill(0), live = Array(MONTHS).fill(0), got = Array(MONTHS).fill(0);
  for (const h of hs) {
    for (let m = 0; m < MONTHS; m++) { if (m >= h.sign) signed[m] += a.annual; if (m >= h.live) live[m] += a.annual; }
    for (const v of invoices(h, a)) if (v.m + a.payLag < MONTHS) got[v.m + a.payLag] += v.amt;
  }
  let run = 0; const collected = got.map(x => (run += x));
  return { signed, live, monthly: got, collected };
}

// ---------- work ----------
const spread = (arr, from, to, total) => {
  const f = Math.floor(from), n = Math.max(1, Math.round(to - from));
  for (let k = 0; k < n; k++) if (f + k >= 0 && f + k < MONTHS) arr[f + k] += total / n;
};
export function units(driver, hs, a, golive) {
  const u = Array(MONTHS).fill(0);
  if (driver === 'month') u.fill(1);
  else if (driver === 'signed') hs.forEach(h => spread(u, h.sign - 1, h.sign + 1, 1));
  else if (driver === 'golive') hs.forEach(h => spread(u, h.sign, h.live, 1));
  else if (driver === 'live') hs.forEach(h => { for (let m = Math.max(0, h.live); m < MONTHS; m++) u[m] += 1; });
  else if (driver === 'hire') u.fill(a.hiresPerQuarter / 3);
  else if (driver === 'head') for (let m = 0; m < MONTHS; m++) u[m] = a.team + Math.floor(m * a.hiresPerQuarter / 3);
  return u;
}
export function route(t) {
  if (t.licensed || t.outside) return 'contractor';
  if (t.owner === 'founders') return 'founders';
  if (t.judgment) return 'me';
  if (t.checkable) return 'agent';
  return 'contractor';
}
export const repsNeeded = tol => Math.ceil(3 / tol); // rule of three: 0 errors in n means the true rate is under 3/n
export const breakEven = (f, load = 1.25) => (f.salary * load / 12) / f.rate; // contractor hours a month where a hire costs the same
export const REVIEW = { every: 0.25, sample: 0.05 }; // share of the manual time a person still spends

export function work(tasks, hs, a, golive) {
  const rows = tasks.map(t => {
    const u = units(t.driver, hs, a, golive), hours = u.map(x => x * t.hours * (a.hourScale ?? 1)), who = route(t);
    const r = { ...t, each: t.hours, who, hours, units: u, grad: null };
    if (who === 'agent') {
      const need = repsNeeded(t.tolerance); let c = 0; r.need = need;
      r.reps = u.map(x => x * t.reps);
      for (let m = 0; m < MONTHS; m++) { c += r.reps[m]; if (c >= need) { r.grad = m + 1; break; } }
      r.review = hours.map((h, m) => h * (r.grad !== null && m >= r.grad ? REVIEW.sample : REVIEW.every));
    }
    return r;
  });
  // when does a contractor skill group carry enough steady hours to justify a salary?
  const hires = {}, cover = Array(MONTHS).fill(0); // cover: share of go-live work the operations lead takes
  for (const [k, f] of Object.entries(a.families)) {
    const h = Array(MONTHS).fill(0);
    rows.filter(r => r.who === 'contractor' && r.family === k).forEach(r => r.hours.forEach((x, m) => (h[m] += x)));
    if (k === 'golive') for (let m = 0; m < MONTHS; m++) { const own = a.ops ? Math.min(h[m], a.opsHours * 1) : 0; cover[m] = h[m] ? own / h[m] : 0; h[m] -= own; }
    const be = breakEven(f, a.load);
    let start = null;
    for (let m = 0; m + 3 < MONTHS; m++) if ([0, 1, 2, 3].reduce((s, j) => s + h[m + j], 0) / 4 >= be) { start = m; break; }
    hires[k] = { hours: h, breakEven: be, start, open: start === null ? null : start - a.leadMonths, peak: Math.max(...h) };
  }
  const total = { agent: [], contractor: [], hire: [], ops: [], me: [], founders: [] };
  for (let m = 0; m < MONTHS; m++) {
    const s = { agent: 0, contractor: 0, hire: 0, ops: 0, me: 0, founders: 0 };
    for (const r of rows) {
      if (r.who === 'agent') { s.agent += r.hours[m]; s.me += r.review[m]; }
      else if (r.who === 'contractor') { const own = r.family === 'golive' ? r.hours[m] * cover[m] : 0; s.ops += own; s[hires[r.family]?.start != null && m >= hires[r.family].start ? 'hire' : 'contractor'] += r.hours[m] - own; }
      else s[r.who] += r.hours[m];
    }
    for (const k in s) total[k].push(s[k]);
  }
  const full = total.me.findIndex(x => x > a.myHours);
  return { rows, hires, cover, total, full: full < 0 ? null : full };
}

// ---------- cost ----------
export const rateOf = (t, a) => t.family ? a.families[t.family].rate : t.rate;
export function unitCost(t, a) { // one unit of an outside job: one hospital, one month, one employee
  return t.flat ?? (t.each ?? t.hours) * (a.hourScale ?? 1) * rateOf(t, a);
}
export function costs(w, a) {
  const out = { contractor: [], hire: [], agent: [], total: [] };
  for (let m = 0; m < MONTHS; m++) {
    let c = 0, h = 0, g = a.tools;
    for (const r of w.rows) {
      if (r.who === 'agent') g += r.hours[m] * a.perHour;
      if (r.who === 'contractor' && !(w.hires[r.family]?.start != null && m >= w.hires[r.family].start)) c += r.units[m] * unitCost(r, a) * (r.family === 'golive' ? 1 - w.cover[m] : 1);
    }
    for (const [k, f] of Object.entries(a.families)) if (w.hires[k].start != null && m >= w.hires[k].start) h += f.salary * a.load / 12;
    out.contractor.push(c); out.hire.push(h); out.agent.push(g); out.total.push(c + h + g);
  }
  return out;
}
export function perHospital(tasks, a) {
  const pick = ds => tasks.filter(t => ds.includes(t.driver) && route(t) === 'contractor').map(t => ({ name: t.short || t.name, cost: unitCost(t, a) })).sort((x, y) => y.cost - x.cost);
  const lead = tasks.filter(t => t.family === 'golive' && t.driver === 'golive'), own = lead.reduce((s, t) => s + unitCost(t, a), 0), training = unitCost(tasks.find(t => t.training), a);
  const agent = d => tasks.filter(t => d.includes(t.driver) && route(t) === 'agent').reduce((s, t) => s + t.hours * (a.hourScale ?? 1) * a.perHour, 0);
  const sum = l => l.reduce((s, x) => s + x.cost, 0), once = pick(['signed', 'golive']), yearly = pick(['live']).map(x => ({ ...x, cost: x.cost * 12 }));
  return { own, training, once, onceTotal: sum(once) + agent(['signed']), yearly, yearlyTotal: sum(yearly) + agent(['live']) * 12 };
}
// how many go-lives have to run at the same time, every month, before a salary beats the hourly bill
export function golivesAtOnce(tasks, a, golive) {
  const hours = tasks.filter(t => t.family === 'golive' && t.driver === 'golive').reduce((s, t) => s + t.hours, 0) * (a.hourScale ?? 1);
  return { hours, monthly: hours / golive, need: (breakEven(a.families.golive, a.load) + (a.ops ? a.opsHours : 0)) / (hours / golive) };
}

// ---------- evidence ----------
// Difference in differences: pilot units against comparison units, before against after.
// Half of a hospital's delayed placements sit in each arm. Information adds across hospitals.
export function information(months, a, { sd = a.sd, n = a.placements, baseline = a.baseline, alike = a.alike } = {}) {
  if (months <= 0) return 0;
  const perArm = n / 2;
  return 1 / (2 * sd * sd * alike * (1 / (perArm * baseline) + 1 / (perArm * months)));
}
export const infoNeeded = effect => (Z / effect) ** 2;
export function monthsAlone(a, { effect = a.effect, sd = a.sd, n = a.placements, baseline = a.baseline, alike = a.alike } = {}) {
  const perArm = n / 2;
  const room = effect ** 2 / (2 * sd * sd * alike * Z * Z) - 1 / (perArm * baseline);
  return room <= 0 ? Infinity : 1 / (perArm * room);
}
export function proof(hs, a, { effect = a.effect, ...o } = {}) {
  const need = infoNeeded(effect), curve = [];
  for (let m = 0; m < MONTHS; m++) curve.push(hs.reduce((s, h) => s + information(m + 1 - h.live, a, o), 0) / need);
  const at = curve.findIndex(x => x >= 1);
  return { curve, month: at < 0 ? null : at + 1 }; // plus a month to analyse
}

// ---------- value of a day ----------
export function value(v) {
  const discharges = v.beds * v.occupancy * 365 / v.alos;
  const placements = discharges * v.pacShare, delayed = placements * v.delayedShare, days = delayed * v.daysSaved;
  return { discharges, placements, delayed, days,
    average: days * v.avgCost, variable: days * v.varCost,
    // a refilled day earns margin; an empty one only saves supplies, drugs and the like
    credited: days * ((1 - v.backfill) * v.varCost + v.backfill * v.margin / v.alos) };
}
export const VALUE = { beds: 200, occupancy: .70, alos: 5, pacShare: .11, delayedShare: .60, daysSaved: .75, avgCost: 3200, varCost: 800, backfill: .60, margin: 6000 };

// ---------- asking nursing facilities ----------
// How many to ask at once for a 90% chance of at least one yes, if each decides on its own.
export function ask(yes, goal = .9) { return Math.max(1, Math.ceil(Math.log(1 - goal) / Math.log(1 - yes) - 1e-9)); }
