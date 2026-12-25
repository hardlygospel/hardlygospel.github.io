/* Three Wise Monkys: puzzle generation and solving. No DOM in here, so it can be tested in Node. */
(function (root) {
  'use strict';

  function hash(str) {
    let h = 2166136261;
    for (const c of String(str)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    let a = hash(seed);
    const next = () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
    const pick = a => a[int(0, a.length - 1)];
    const shuffle = a => {
      a = a.slice();
      for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    };
    return { next, int, pick, shuffle };
  }

  const LEVELS = {
    easy: { n: 5, mins: 30, strikes: 3, slack: 2, smudges: 0, minMoves: 4 },
    mid:  { n: 6, mins: 25, strikes: 3, slack: 1, smudges: 1, minMoves: 5 },
    hard: { n: 7, mins: 20, strikes: 2, slack: 0, smudges: 2, minMoves: 6 }
  };
  const MONKEYS = ['ta', 'hu', 'pak'];

  /* ---------- Stage 1: order of ingredients ---------- */
  const INGREDIENTS = ['garlic', 'chilli', 'pork', 'basil', 'egg', 'fish', 'onion'];

  function permutations(n) {
    const out = [], cur = [], used = Array(n).fill(false);
    (function go() {
      if (cur.length === n) { out.push(cur.slice()); return; }
      for (let i = 0; i < n; i++) if (!used[i]) {
        used[i] = true; cur.push(i); go(); cur.pop(); used[i] = false;
      }
    })();
    return out; // each entry maps ingredient -> position (0-based)
  }
  const ORDER_TEST = {
    before:  (p, c) => p[c.a] < p[c.b],
    next:    (p, c) => p[c.b] - p[c.a] === 1,
    apart:   (p, c) => Math.abs(p[c.a] - p[c.b]) !== 1,
    gap:     (p, c) => Math.abs(p[c.a] - p[c.b]) === c.k + 1,
    notpos:  (p, c) => p[c.a] !== c.k,
    between: (p, c) => (p[c.b] < p[c.a] && p[c.a] < p[c.c]) || (p[c.c] < p[c.a] && p[c.a] < p[c.b])
  };
  const ORDER_WHO = { before: 'ta', next: 'ta', apart: 'hu', gap: 'hu', notpos: 'pak', between: 'pak' };

  function genOrder(R, lv) {
    const n = lv.n, perms = permutations(n);
    for (let attempt = 0; ; attempt++) {
      const pos = R.pick(perms), all = [];
      for (let a = 0; a < n; a++) {
        for (let k = 0; k < n; k++) all.push({ t: 'notpos', a, k });
        for (let b = 0; b < n; b++) if (a !== b) {
          all.push({ t: 'before', a, b });
          if (a < b) {
            all.push({ t: 'apart', a, b });
            for (let k = 1; k <= n - 3; k++) all.push({ t: 'gap', a, b, k });
          }
          all.push({ t: 'next', a, b });
          for (let c = b + 1; c < n; c++) if (c !== a) all.push({ t: 'between', a, b, c });
        }
      }
      const truths = {};
      for (const c of all) if (ORDER_TEST[c.t](pos, c)) (truths[c.t] = truths[c.t] || []).push(c);
      for (const t in truths) truths[t] = R.shuffle(truths[t]);
      const cap = { next: 1, gap: 2, before: 3, between: 2, apart: 3, notpos: 3 };
      const queue = R.shuffle(Object.keys(cap).flatMap(t => (truths[t] || []).slice(0, cap[t])));
      let left = perms, used = [];
      for (const c of queue) {
        const l2 = left.filter(p => ORDER_TEST[c.t](p, c));
        if (l2.length < left.length) { used.push(c); left = l2; }
        if (left.length === 1) break;
      }
      if (left.length !== 1) continue;
      for (const c of used.slice()) {
        const rest = used.filter(x => x !== c);
        if (perms.filter(p => rest.every(x => ORDER_TEST[x.t](p, x))).length === 1) used = rest;
      }
      // every monkey has to earn their banana
      if (attempt < 300 && !MONKEYS.every(m => used.some(c => ORDER_WHO[c.t] === m))) continue;
      const order = []; pos.forEach((p, i) => { order[p] = i; });
      return { n, order, clues: used.map(c => ({ ...c, who: ORDER_WHO[c.t] })) };
    }
  }

  /* ---------- Stage 2: eighteen lunch boxes, one liar ---------- */
  const PROTEINS = ['pork', 'chicken', 'squid'];
  const BOXES = [];
  for (const heat of [1, 2, 3]) for (const egg of [true, false]) for (const protein of PROTEINS)
    BOXES.push({ protein, egg, heat });

  const SAY = {
    is:     (w, s) => w.box.protein === s.p,
    isnt:   (w, s) => w.box.protein !== s.p,
    egg:    (w, s) => w.box.egg === s.v,
    heat:   (w, s) => w.box.heat === s.k,
    noheat: (w, s) => w.box.heat !== s.k,
    ifegg:  (w, s) => w.box.protein !== s.p || w.box.egg === s.v,
    xor:    (w, s) => (w.box.protein === s.p) !== (w.box.heat === s.k),
    or:     (w, s) => w.box.egg === s.v || w.box.heat === s.k,
    liar:   (w, s) => w.liar === s.m,
    honest: (w, s) => w.liar !== s.m
  };
  const WORLDS = [];
  BOXES.forEach((box, i) => MONKEYS.forEach(liar => WORLDS.push({ box, i, liar })));
  const spoken = (w, s) => SAY[s.t](w, s) === (w.liar !== s.who);

  function genLiar(R) {
    const pool = [];
    for (const p of PROTEINS) {
      pool.push({ t: 'is', p }, { t: 'isnt', p });
      for (const v of [true, false]) pool.push({ t: 'ifegg', p, v });
      for (const k of [1, 2, 3]) pool.push({ t: 'xor', p, k });
    }
    for (const v of [true, false]) { pool.push({ t: 'egg', v }); for (const k of [1, 2, 3]) pool.push({ t: 'or', v, k }); }
    for (const k of [1, 2, 3]) pool.push({ t: 'heat', k }, { t: 'noheat', k });
    for (const m of MONKEYS) pool.push({ t: 'liar', m }, { t: 'honest', m });
    const fits = l => WORLDS.filter(w => l.every(s => spoken(w, s)));
    let fallback = null;
    for (let i = 0; i < 20000; i++) {
      const w = R.pick(WORLDS), list = [];
      for (const who of MONKEYS) {
        const ok = R.shuffle(pool).filter(s => s.m !== who && SAY[s.t](w, s) === (w.liar !== who));
        const first = ok[0], second = ok.find(s => s.t !== first.t && !(s.m && first.m));
        list.push({ ...first, who }, { ...second, who });
      }
      if (new Set(list.map(s => s.t)).size < 4 || fits(list).length !== 1) continue;
      const res = { box: w.i, liar: w.liar, says: list };
      fallback = fallback || res;
      if (list.every(s => fits(list.filter(x => x !== s)).length > 1)) return res;
    }
    return fallback;
  }

  /* ---------- Stage 3: the bill ---------- */
  const MENU = ['krapow', 'egg', 'rice', 'tea'];
  const dot = (q, p) => q.reduce((s, v, i) => s + v * p[i], 0);
  const matches = (total, shown) => {
    const t = String(total);
    return t.length === shown.length && [...shown].every((c, i) => c === '?' || c === t[i]);
  };
  function solveBill(receipts) {
    const out = [];
    for (let k = 40; k <= 95; k += 5) for (let e = 5; e <= 30; e += 5) for (let r = 5; r <= 30; r += 5) for (let t = 20; t <= 60; t += 5) {
      const p = [k, e, r, t];
      if (new Set(p).size === 4 && receipts.every(x => matches(dot(x.q, p), x.shown))) out.push(p);
    }
    return out;
  }
  function genBill(R, lv) {
    for (;;) {
      const p = [R.int(8, 19) * 5, R.int(1, 6) * 5, R.int(1, 6) * 5, R.int(4, 12) * 5];
      if (new Set(p).size < 4) continue;
      const receipts = [];
      for (let i = 0; i < 4; i++) {
        let q; do { q = [0, 0, 0, 0].map(() => R.int(0, 3)); } while (q.filter(Boolean).length < 2 || q.filter(Boolean).length > 3);
        receipts.push({ q, shown: String(dot(q, p)) });
      }
      const order = [R.int(1, 4), R.int(1, 4), R.int(1, 4), R.int(1, 4)], total = dot(order, p);
      if (total > 999 || total < 100 || receipts.some(r => r.shown.length < 3)) continue;
      for (const r of R.shuffle(receipts).slice(0, lv.smudges)) {
        const i = R.int(0, 1);
        r.shown = r.shown.slice(0, i) + '?' + r.shown.slice(i + 1);
      }
      if (solveBill(receipts).length !== 1) continue;
      return { prices: p, receipts, order, total };
    }
  }

  /* ---------- Stage 4: the four flavours, dials wrap 0..4 ---------- */
  const FLAVOURS = ['sweet', 'sour', 'salty', 'spicy'];
  const SEASONINGS = ['sugar', 'lime', 'fishsauce', 'prik', 'msg'];
  const press = (s, eff) => s.map((v, i) => (v + eff[i] + 5) % 5);
  function bfs(start, target, effects) {
    const goal = target.join(), seen = new Map([[start.join(), []]]);
    let q = [start];
    while (q.length) {
      const nq = [];
      for (const s of q) {
        const path = seen.get(s.join());
        if (s.join() === goal) return path;
        effects.forEach((e, i) => { const t = press(s, e), k = t.join(); if (!seen.has(k)) { seen.set(k, path.concat(i)); nq.push(t); } });
      }
      q = nq;
    }
    return null;
  }
  function genFlavour(R, lv) {
    for (;;) {
      const effects = SEASONINGS.map((_, i) => {
        const e = [0, 0, 0, 0], main = i < 4 ? i : R.int(0, 3);
        e[main] = R.int(1, 2);
        const side = R.shuffle([0, 1, 2, 3].filter(x => x !== main));
        e[side[0]] = R.pick([-1, 1, -2]);
        if (i === 4) e[side[1]] = R.pick([-1, 1]);
        return e;
      });
      const start = [0, 0, 0, 0].map(() => R.int(0, 4)), target = [0, 0, 0, 0].map(() => R.int(0, 4));
      const path = bfs(start, target, effects);
      if (!path || path.length < lv.minMoves || path.length > lv.minMoves + 1 || new Set(path).size < 3) continue;
      return { effects, start, target, path, limit: path.length + lv.slack };
    }
  }

  /* ---------- Stage 5: the flag wires, built from the other four answers ---------- */
  const FLAG = ['red', 'white', 'blue', 'white', 'red'];
  function genFinal(R, s1, s2, s3, s4) {
    const ops = R.shuffle(['heat', 'double', 'ten']);
    const rule = {
      byLiar: { ta: ops[0], hu: ops[1], pak: ops[2] },
      protein: R.pick(PROTEINS),
      digit: R.int(0, 1)
    };
    const box = BOXES[s2.box], steps = [];
    let n = s1.order.indexOf(INGREDIENTS.indexOf('egg')) + 1; steps.push(n);
    const op = rule.byLiar[s2.liar];
    n = op === 'heat' ? n + box.heat : op === 'double' ? n * 2 : 10 - n; steps.push(n);
    n += box.protein === rule.protein ? 4 : 2; steps.push(n);
    n += +String(s3.total)[rule.digit]; steps.push(n);
    n += s4.start[3] > s4.start[0] ? -1 : 3; steps.push(n);
    let wire = (n - 1) % 5; steps.push(wire + 1);
    if (wire === 1) wire = 3; else if (wire === 3) wire = 1;
    return { rule, steps, wire };
  }

  function makeBomb(seed, level) {
    const lv = LEVELS[level], R = rng(level + ':' + seed);
    const s1 = genOrder(R, lv), s2 = genLiar(R), s3 = genBill(R, lv), s4 = genFlavour(R, lv);
    return { seed, level, lv, s1, s2, s3, s4, s5: genFinal(R, s1, s2, s3, s4) };
  }

  const api = { makeBomb, rng, LEVELS, MONKEYS, INGREDIENTS, PROTEINS, BOXES, WORLDS, MENU, FLAVOURS, SEASONINGS, FLAG,
    ORDER_TEST, permutations, spoken, solveBill, press, bfs, dot };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Engine = api;
})(this);
