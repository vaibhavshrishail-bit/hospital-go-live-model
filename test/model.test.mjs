import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../js/model.js';
import { TASKS, GATES, SRC, CLAUSES, NOISE } from '../js/data.js';
const near = (a, b, t = 1e-6) => assert.ok(Math.abs(a - b) <= t, `${a} is not ${b}`);
const run = (o = {}) => { const a = { ...M.DEFAULTS, ...o }, p = M.schedule(GATES), g = M.weeksToMonths(p.end), hs = M.hospitals(a, g); const w = M.work(TASKS, hs, a, g); return { a, p, g, hs, c: M.cash(hs, a), w, k: M.costs(w, a), e: M.proof(hs, a) }; };

test('critical path is the longest chain', () => { const { p, g } = run(); assert.equal(p.end, 14); assert.equal(g, 3); });
test('starting security early only helps once the interface moves too', () => {
  assert.equal(M.schedule(GATES, { early: { sec: true, ai: true } }).end, 14);
  assert.equal(M.schedule(GATES, { early: { adt: true } }).end, 11);
  assert.equal(M.schedule(GATES, { early: { adt: true, sec: true, ai: true } }).end, 11);
});
test('one hospital, billed at go-live, 30 days to pay', () => {
  const { c } = run({ signs: [0] });
  near(c.collected[1], 51250); near(c.collected[3], 51250); near(c.collected[4], 51250 + 192060); near(c.collected[16], 51250 + 192060 * 2.04);
});
test('billing at signature brings cash forward and never changes year one', () => {
  const s = run({ signs: [0], trigger: 'sign' }).c, h = run({ signs: [0], trigger: 'split' }).c;
  near(s.collected[1], 51250 + 192060); near(h.collected[4], 51250 + 192060);
});
test('the backstop bites only when a go-live is late', () => {
  near(run({ signs: [0], trigger: 'backstop' }).c.collected[4], 51250 + 192060);
  const late = run({ signs: [0], trigger: 'backstop', slip: 6 }), open = run({ signs: [0], slip: 6, trigger: 'golive' });
  near(late.c.collected[5], 51250 + 192060); near(open.c.collected[5], 51250);
});
test('live fees never exceed signed fees', () => { const { c } = run(); c.live.forEach((v, m) => assert.ok(v <= c.signed[m])); });
test('every hour lands on exactly one owner, plus review', () => {
  const { w } = run(), all = w.rows.reduce((s, r) => s + r.hours[6], 0), review = w.rows.reduce((s, r) => s + (r.review?.[6] || 0), 0);
  near(Object.values(w.total).reduce((s, t) => s + t[6], 0), all + review, 1e-6);
});
test('rule of three', () => { assert.equal(M.repsNeeded(.02), 150); assert.equal(M.repsNeeded(.005), 600); near(1 - .05 ** (1 / 150), .0198, 1e-4); });
test('agent, contractor or person follows the four questions', () => {
  assert.equal(M.route({ licensed: 1, checkable: 1 }), 'contractor'); assert.equal(M.route({ judgment: 1, checkable: 1 }), 'me');
  assert.equal(M.route({ checkable: 1 }), 'agent'); assert.equal(M.route({}), 'contractor');
  TASKS.forEach(t => assert.ok(M.route(t) === 'agent' ? t.spec && t.reps && t.tolerance : t.why, t.name));
});
test('break-even is loaded pay over the contractor rate', () => near(M.breakEven({ salary: 140000, rate: 110 }), 140000 * 1.25 / 12 / 110));
test('sample size matches the textbook formula', () => {
  // equal arms, equal periods: n per cell = 4 sd^2 z^2 / effect^2
  const a = { ...M.DEFAULTS, alike: 1, baseline: 1e9 }, m = M.monthsAlone(a, { effect: 1 });
  near(m * a.placements / 2, 2 * 9 * M.Z ** 2, .01);
  const n = 4 * 9 * M.Z ** 2, b = { ...M.DEFAULTS, alike: 1, placements: 2 * n, baseline: 1 };
  near(M.monthsAlone(b, { effect: 1 }), 1, 1e-6);
});
test('one 200-bed hospital cannot settle the length-of-stay claim quickly, several can', () => {
  assert.equal(M.monthsAlone(M.DEFAULTS), Infinity); assert.ok(M.monthsAlone(M.DEFAULTS, { alike: 1 }) > 24); assert.ok(run().e.month < 24);
  assert.ok(run().e.month < run({ signs: [0, 6] }).e.month || run({ signs: [0, 6] }).e.month === null);
});
test('pooling identical hospitals adds information', () => near(M.information(5, M.DEFAULTS, { n: 112 }), 2 * M.information(5, M.DEFAULTS)));
test('patients with similar waits push the date back', () => {
  const [a, b, c] = [1, 1.5, 2.5].map(alike => run({ alike }).e.month); assert.ok(a < b && b < c); near(M.information(6, M.DEFAULTS, { alike: 3 }) * 3, M.information(6, M.DEFAULTS, { alike: 1 }));
});
test('every outside job has a price, and monthly costs add up', () => {
  TASKS.filter(t => M.route(t) === 'contractor').forEach(t => assert.ok(M.unitCost(t, M.DEFAULTS) > 0, t.name));
  const { k } = run(); k.total.forEach((v, m) => { assert.ok(Number.isFinite(v)); near(v, k.contractor[m] + k.hire[m] + k.agent[m]); });
});
test('one hospital costs the same whether you add it up by job or by month', () => {
  const one = run({ signs: [2], ops: false }), none = run({ signs: [], ops: false }), p = M.perHospital(TASKS, M.DEFAULTS), through = 5; // signs in month 2, live in month 5
  let extra = 0; for (let m = 0; m < through; m++) extra += one.k.total[m] - none.k.total[m];
  near(extra, p.onceTotal, 1e-6); near(12 * (one.k.total[10] - none.k.total[10]), p.yearlyTotal, 1e-6);
});
test('a hire replaces the hourly bill once two go-lives keep overlapping', () => {
  const { w, k } = run({ signs: [0, 0, 3, 3, 6, 6, 9, 9] }), s = w.hires.golive.start; assert.equal(s, null); // the operations lead absorbs the first one
  const off = run({ signs: [0, 0, 3, 3, 6, 6, 9, 9], ops: false }); assert.equal(off.w.hires.golive.start, 0); near(off.k.hire[0], 150000 * 1.25 / 12);
  assert.equal(run({ signs: [0, 0, 0, 3, 3, 3, 6, 6, 6] }).w.hires.golive.start, 0);
  const be = M.breakEven(M.DEFAULTS.families.golive); near(M.golivesAtOnce(TASKS, M.DEFAULTS, 3).need, (be + 90) / (236 / 3)); near(M.golivesAtOnce(TASKS, { ...M.DEFAULTS, ops: false }, 3).need, be / (236 / 3));
});
test('value of a day', () => {
  const v = M.value(M.VALUE); near(v.discharges, 10220); near(v.days, 505.89, .01); near(v.average, 505.89 * 3200, 10);
  near(M.value({ ...M.VALUE, backfill: 0 }).credited, v.variable); near(M.value({ ...M.VALUE, backfill: 1 }).credited, v.days * 6000 / 5);
  near(v.delayed / 12, M.DEFAULTS.placements, .5);
});
test('every citation exists', () => [...TASKS, ...GATES, ...CLAUSES, ...NOISE].forEach(x => (x.src || []).forEach(s => assert.ok(SRC[s], s))));
test('the operations lead covers one go-live and never more than their hours', () => {
  const on = run({ signs: [0] }), off = run({ signs: [0], ops: false }), p = M.perHospital(TASKS, M.DEFAULTS);
  near(off.k.contractor.reduce((s, x) => s + x, 0) - on.k.contractor.reduce((s, x) => s + x, 0), p.own, 1e-6);
  run().w.total.ops.forEach(h => assert.ok(h <= 90 + 1e-9)); assert.ok(p.training > 0 && p.training < p.own);
});

test('asking facilities: the number asked really gives a 9 in 10 chance, and one fewer does not', () => {
  for (const p of [.15, .24, .32, .5, .65, .8]) {
    const n = M.ask(p), hit = k => 1 - (1 - p) ** k;
    assert.ok(hit(n) >= .9 - 1e-9, `${p}: ${n}`);
    if (n > 1) assert.ok(hit(n - 1) < .9);
  }
  assert.equal(M.ask(.32), 6);
});
