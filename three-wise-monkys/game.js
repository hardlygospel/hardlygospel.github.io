(function () {
  'use strict';
  const E = window.Engine, J = window.JOKES;
  const $ = s => document.querySelector(s), main = $('#main');
  const any = a => a[Math.floor(Math.random() * a.length)];

  const ING = {
    garlic: ['🧄', 'garlic'], chilli: ['🌶️', 'chilli'], pork: ['🥩', 'minced pork'], basil: ['🌿', 'holy basil'],
    egg: ['🍳', 'fried egg'], fish: ['🐟', 'fish sauce'], onion: ['🧅', 'onion (don\'t tell Pa Daeng)']
  };
  const ing = i => ING[E.INGREDIENTS[i]];
  const the = i => 'the ' + ing(i)[1].split(' (')[0];
  const MK = {
    ta:  { name: 'Pit Ta',  th: 'ปิดตา',  how: 'Eyes shut. Reports what he heard.' },
    hu:  { name: 'Pit Hu',  th: 'ปิดหู',  how: 'Ears shut. Reports what she saw.' },
    pak: { name: 'Pit Pak', th: 'ปิดปาก', how: 'Mouth shut. Signs only.' }
  };
  const PRO = { pork: '🥩', chicken: '🍗', squid: '🦑' };
  const FOOD = { krapow: 'Krapow', egg: 'Fried egg', rice: 'Rice', tea: 'Thai iced tea' };
  const SAUCE = { sugar: ['Palm sugar', 'for sadness'], lime: ['Lime', 'for revenge'], fishsauce: ['Fish sauce', 'for everything'], prik: ['Chilli', '"nit noi"'], msg: ['MSG', 'for truth'] };
  const TITLES = ['The order of the wok', 'Somebody is being kreng jai', 'Check bin, khrap', 'Sweet, sour, salty, doomed', 'Same same but different'];
  const thai = n => String(n).replace(/\d/g, d => '๐๑๒๓๔๕๖๗๘๙'[d]);
  const ord = n => n + (['th', 'st', 'nd', 'rd'][n] || 'th');
  const cap = s => s[0].toUpperCase() + s.slice(1);

  let G = null, tick = null, sound = true, ac = null, lastBeep = -1, hush = null;

  /* ---------- sound ---------- */
  function tone(f, d, type, v) {
    if (!sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type || 'square'; o.frequency.value = f;
      g.gain.setValueAtTime(v || 0.04, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d);
      o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d);
    } catch (e) { /* no audio, no problem */ }
  }
  function boom() {
    if (!sound || !ac) return;
    const b = ac.createBuffer(1, ac.sampleRate * 1.4, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = 0.5; s.buffer = b;
    s.connect(f).connect(g).connect(ac.destination); s.start();
  }

  /* ---------- drawings ---------- */
  function monkey(type) {
    const shirt = { ta: '#c8202f', hu: '#ffd12e', pak: '#ff8fb1' }[type];
    const hand = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="9.5" fill="#8a5630" stroke="#4d2c16" stroke-width="2"/>`;
    const arm = (x, hx, hy) => `<path d="M${x} 116Q${x < 60 ? x - 14 : x + 14} 88 ${hx} ${hy}" fill="none" stroke="#6f4224" stroke-width="12" stroke-linecap="round"/>`;
    const eyes = type === 'ta' ? '' : '<circle cx="48" cy="50" r="8" fill="#fff"/><circle cx="72" cy="50" r="8" fill="#fff"/><circle cx="49" cy="51" r="4"/><circle cx="71" cy="51" r="4"/>';
    const mouth = type === 'pak' ? '' : type === 'ta' ? '<path d="M48 76q12 9 24 0" fill="none" stroke="#4d2c16" stroke-width="3" stroke-linecap="round"/>' : '<ellipse cx="60" cy="78" rx="8" ry="5" fill="#4d2c16"/>';
    const p = { ta: [[46, 50], [74, 50]], hu: [[21, 53], [99, 53]], pak: [[52, 78], [69, 78]] }[type];
    return `<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M26 120q4-28 34-28t34 28z" fill="${shirt}"/><circle cx="22" cy="54" r="13" fill="#6f4224"/><circle cx="98" cy="54" r="13" fill="#6f4224"/><circle cx="22" cy="54" r="7" fill="#e9bd8d"/><circle cx="98" cy="54" r="7" fill="#e9bd8d"/><circle cx="60" cy="52" r="38" fill="#6f4224"/><path d="M60 34c-9-10-28-4-28 14 0 10 5 14 5 22 0 11 10 18 23 18s23-7 23-18c0-8 5-12 5-22 0-18-19-24-28-14z" fill="#e9bd8d"/>${eyes}<path d="M56 64h2M62 64h2" stroke="#4d2c16" stroke-width="3" stroke-linecap="round"/>${mouth}${arm(30, p[0][0], p[0][1])}${arm(90, p[1][0], p[1][1])}${hand(...p[0])}${hand(...p[1])}</svg>`;
  }
  function wok(state) {
    const leaf = (x, y, r) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0q14-15 30 0q-16 13-30 0zM2 0h24" fill="#2f7d3b" stroke="#1c5527" stroke-width="2"/>`;
    const chil = (x, y, r) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0q16-10 32 4q-18 6-32 4z" fill="#e0303f"/>`;
    const mince = [[120, 196], [150, 210], [185, 192], [215, 212], [248, 198], [282, 208], [300, 192], [170, 222], [235, 224]].map(a => `<ellipse cx="${a[0]}" cy="${a[1]}" rx="17" ry="10" fill="#8f5630"/>`).join('');
    const bomb = state === 'win' ? '' : `<g transform="translate(150 92) rotate(-7)"><rect x="0" y="22" width="112" height="22" rx="4" fill="#c8202f"/><rect x="0" y="46" width="112" height="22" rx="4" fill="#e0303f"/><rect x="0" y="70" width="112" height="22" rx="4" fill="#c8202f"/><path d="M18 20v74M94 20v74" stroke="#223c8f" stroke-width="7"/><rect x="29" y="34" width="54" height="42" rx="5" fill="#1d2426"/><text x="56" y="63" text-anchor="middle" font-family="monospace" font-weight="700" font-size="22" fill="#ff4b3e">5:55</text><path d="M112 34q34-6 30-34t24-30" fill="none" stroke="#ffd12e" stroke-width="4"/><path d="M112 56q46 0 52-40" fill="none" stroke="#f4f4f4" stroke-width="4"/><circle cx="166" cy="-31" r="7" fill="#ff8a1e"/></g>`;
    const kra = state === 'lose' ? '<path d="M210 12l24 46 48-28-8 52 60 2-46 34 40 40-58-4-8 48-40-38-40 38-8-48-58 4 40-40-46-34 60-2-8-52 40 28z" fill="#ffd12e" stroke="#c8202f" stroke-width="8" stroke-linejoin="round"/><text x="221" y="122" text-anchor="middle" transform="rotate(-6 221 122)" font-family="Chonburi,serif" font-size="23" fill="#c8202f">KRA-POW!</text>' : bomb;
    return `<svg class="scene" viewBox="0 0 420 342" role="img" aria-label="${state === 'win' ? 'A wok of pad krapow with a fried egg, no bomb in sight' : state === 'lose' ? 'The wok exploding' : 'A bomb sitting in a wok of pad krapow'}"><g class="steam" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".28"><path d="M92 140q-16-22 0-44t0-44"/><path d="M345 120q-16-20 0-40t0-40"/></g><ellipse cx="210" cy="196" rx="158" ry="42" fill="#3b4145"/><ellipse cx="210" cy="198" rx="146" ry="35" fill="#5b2f14"/>${mince}${leaf(96, 200, 10)}${leaf(196, 206, -18)}${leaf(262, 216, 14)}${leaf(298, 206, -30)}${chil(134, 206, 8)}${chil(222, 190, -14)}${chil(276, 190, 22)}${kra}<g transform="translate(${state === 'win' ? '200 176' : '118 184'})"><path d="M-46 4c-8-18 18-24 30-22 14-10 42-4 44 8 20 6 12 24-8 22-14 10-38 8-46 0-14 2-22-2-20-8z" fill="#fffdf4" stroke="#d8a24a" stroke-width="3"/><ellipse cx="-4" cy="0" rx="15" ry="11" fill="#ffb21e"/><ellipse cx="-9" cy="-4" rx="4" ry="2.5" fill="#ffe08a"/></g><path d="M52 198a158 42 0 0 0 316 0c-6 66-70 106-158 106S58 264 52 198z" fill="#23282b"/><path d="M80 226c16 36 60 60 112 66" fill="none" stroke="#515a5f" stroke-width="6" stroke-linecap="round"/><path d="M366 190l46-20" stroke="#8a5630" stroke-width="16" stroke-linecap="round"/><path d="M130 326q14-20 28 0t28 0 28 0 28 0 28 0" fill="none" stroke="#3aa0ff" stroke-width="7" stroke-linecap="round"/></svg>`;
  }
  function dial(v, target) {
    const at = i => { const a = (-120 + i * 60) * Math.PI / 180; return [50 + 34 * Math.sin(a), 52 - 34 * Math.cos(a)]; };
    let s = '<svg viewBox="0 0 100 96" aria-hidden="true"><circle cx="50" cy="52" r="44" fill="#fff" stroke="#1d2426" stroke-width="3"/>';
    for (let i = 0; i < 5; i++) { const [x, y] = at(i); s += (i === target ? `<circle cx="${x}" cy="${y}" r="11" fill="#ffd12e" stroke="#c8202f" stroke-width="2.5"/>` : '') + `<text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="700" font-family="Bai,sans-serif">${i}</text>`; }
    return s + `<g transform="rotate(${-120 + v * 60} 50 52)"><path d="M46 52l4-22 4 22z" fill="#c8202f"/></g><circle cx="50" cy="52" r="6" fill="#1d2426"/></svg>`;
  }

  /* ---------- testimony ---------- */
  function orderClue(c) {
    const e = i => ing(i)[0];
    switch (c.t) {
      case 'before': return `I heard ${the(c.a)} hit the wok some time before ${the(c.b)}.`;
      case 'next': return `${cap(the(c.a))}, then straight after it ${the(c.b)}. Two sizzles, nothing between.`;
      case 'apart': return `${cap(the(c.a))} and ${the(c.b)} did not go in back to back.`;
      case 'gap': return `I saw exactly ${['', 'one thing', 'two things', 'three things', 'four things'][c.k]} go in between ${the(c.a)} and ${the(c.b)}. Didn't catch which came first.`;
      case 'notpos': return `<span class="sg" role="img" aria-label="${ing(c.a)[1]} was not ${ord(c.k + 1)}">${e(c.a)} ✋ ${c.k + 1}</span>`;
      case 'between': return `<span class="sg" role="img" aria-label="${ing(c.a)[1]} was somewhere between ${ing(c.b)[1]} and ${ing(c.c)[1]}, either way round">${e(c.b)} … ${e(c.a)} … ${e(c.c)} 🔄</span>`;
    }
  }
  const chil = k => k === 1 ? 'one chilli' : ['', '', 'two', 'three'][k] + ' chillies';
  function claim(s) {
    switch (s.t) {
      case 'is': return `The box is ${s.p}.`;
      case 'isnt': return `The box is not ${s.p}.`;
      case 'egg': return s.v ? 'The box has an egg.' : 'The box has no egg.';
      case 'heat': return `The box has exactly ${chil(s.k)}.`;
      case 'noheat': return `The box does not have ${chil(s.k)}.`;
      case 'ifegg': return `If the box is ${s.p}, then it has ${s.v ? 'an' : 'no'} egg.`;
      case 'xor': return `It is ${s.p}, or it has ${chil(s.k)}, but not both.`;
      case 'or': return `It has ${s.v ? 'an' : 'no'} egg, or it has ${chil(s.k)}, or both.`;
      case 'liar': return `${MK[s.m].name} is the liar.`;
      case 'honest': return `${MK[s.m].name} is telling the truth.`;
    }
  }
  function witnesses(list, text, how) {
    return E.MONKEYS.map(m => {
      const mine = list.filter(c => c.who === m);
      if (!mine.length) return '';
      return `<div class="mk">${monkey(m)}<div><b>${MK[m].name}</b> <span lang="th">${MK[m].th}</span><br><small>${how ? how[m] : MK[m].how}</small><ul>${mine.map(c => {
        const id = G.i + '-' + list.indexOf(c);
        return `<li><button data-strike="${id}" aria-pressed="${!!G.ticked[id]}">${text(c)}</button></li>`;
      }).join('')}</ul></div></div>`;
    }).join('') + '<small>Click a statement to cross it off.</small>';
  }

  /* ---------- stages ---------- */
  const head = (i, t) => `<div class="head"><h2 tabindex="-1">${i + 1}. ${TITLES[i]}</h2><p>${t}</p></div>`;
  const done = () => G.solved > G.i;
  const foot = label => done()
    ? `<div class="verdict">Solved. This stays here for reference.</div><div class="row"><button class="btn" data-act="next">Go to stage ${G.solved + 1}</button></div>`
    : `<div class="row"><button class="btn" data-act="submit">${label}</button><button class="btn alt" data-act="hint" ${G.hinted[G.i] ? 'disabled' : ''}>${G.hinted[G.i] ? 'Hint used' : 'Ask Pa Daeng for a hint' + (G.timed ? ' (costs 90 s)' : '')}</button></div>${G.hinted[G.i] ? `<div class="verdict">Pa Daeng says: ${G.hinted[G.i]}</div>` : ''}`;

  const VIEW = [
    () => {
      const s = G.b.s1, st = G.st[0], d = done(), list = d ? s.order : st.list;
      return head(0, `The detonator only opens if the ${s.n} ingredients go into the wok in the order the bomber cooked them. Three monkeys were there. None of them was paying full attention.`) +
        `<div class="stage"><section class="card"><h3>Into the wok</h3><div class="slots">${Array.from({ length: s.n }, (_, i) => list[i] == null
          ? `<div class="slot"><span class="n">${i + 1}</span></div>`
          : `<button class="slot full" data-un="${i}" ${d ? 'disabled' : ''} aria-label="${ord(i + 1)}: ${ing(list[i])[1]}${d ? '' : ', remove'}"><span class="n">${i + 1}</span><span class="e">${ing(list[i])[0]}</span></button>`).join('')}</div>` +
        (d ? '' : `<h3>On the bench</h3><div class="bits">${Array.from({ length: s.n }, (_, i) => `<button class="bit" data-add="${i}" ${list.includes(i) ? 'disabled' : ''}><span class="e">${ing(i)[0]}</span>${ing(i)[1]}</button>`).join('')}</div>`) +
        foot('Fire the wok') + `</section><section class="card"><h3>What the monkeys say</h3>${witnesses(s.clues, orderClue)}<p style="margin:10px 0 0"><small>Pit Pak's signs: ✋ 3 means "not third". A … B … C 🔄 means B went in somewhere between A and C, either way round.</small></p></section></div>`;
    },
    () => {
      const s = G.b.s2, st = G.st[1], d = done(), sel = d ? s.box : st.box, li = d ? s.liar : st.liar;
      return head(1, 'The detonator key is in one of 18 lunch boxes. Two monkeys tell only the truth. The third is being kreng jai: too polite to give you bad news, so everything he or she says is false.') +
        `<div class="stage"><section class="card"><h3>Which box?</h3><div class="boxes">${E.BOXES.map((b, i) => `<button class="box ${st.out[i] ? 'out' : ''}" data-box="${i}" aria-pressed="${sel === i}" ${d ? 'disabled' : ''} aria-label="${b.protein}, ${b.egg ? 'egg' : 'no egg'}, ${chil(b.heat)}">${PRO[b.protein]}${b.egg ? '🍳' : ''}<br>${'🌶️'.repeat(b.heat)}<small>${b.protein}${b.egg ? '' : ', no egg'}</small></button>`).join('')}</div>` +
        (d ? '' : '<p style="margin:10px 0 0"><small>Click to choose. Right-click or long-press to rule a box out.</small></p>') +
        `<h3 style="margin-top:18px">Who is the liar?</h3><div class="seg">${E.MONKEYS.map(m => `<button data-liar="${m}" aria-pressed="${li === m}" ${d ? 'disabled' : ''}>${MK[m].name}</button>`).join('')}</div>` +
        foot('Open the box') + `</section><section class="card"><h3>What the monkeys claim</h3>${witnesses(s.says, claim, { ta: 'Did not see the box.', hu: 'Did not hear the question.', pak: 'Wrote it on a napkin.' })}</section></div>`;
    },
    () => {
      const s = G.b.s3, st = G.st[2], d = done();
      const bill = (q, shown, t) => `<div class="bill ${t ? 'ask' : ''}">${t ? '<b>Your table</b>' : ''}${q.map((n, i) => n ? `<div><span>${FOOD[E.MENU[i]]}</span><span>× ${thai(n)}</span></div>` : '').join('')}<div class="tot"><span>฿</span><span>${shown}</span></div></div>`;
      const fmt = x => [...x].map(c => c === '?' ? '<span class="smudge" role="img" aria-label="smudged digit"></span>' : thai(c)).join('');
      return head(2, 'The bomb unlocks with the exact total for your table. Pa Daeng does not have a price list. She has four old receipts, in Thai numerals' + (G.b.lv.smudges ? ', and chilli jam on some of the digits.' : '.')) +
        `<div class="stage"><section class="card"><h3>Old receipts</h3><div class="bills">${s.receipts.map(r => bill(r.q, fmt(r.shown))).join('')}</div>
        <p style="margin:16px 0 0"><small>Every price is a multiple of 5 baht and no two are the same. Krapow is 40 to 95. Iced tea is 20 to 60. Egg and rice are each 5 to 30. ${G.b.lv.smudges ? 'A brown blob hides one digit. ' : ''}Numerals are in the manual.</small></p></section>
        <section class="card"><h3>What do you owe?</h3>${bill(s.order, d ? thai(s.total) : '?', true)}<div class="lcd" style="margin-top:14px" aria-label="Entered code">${thai(d ? s.total : st.code) || '&nbsp;'}</div>` +
        (d ? '' : `<div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<button data-key="${k}" aria-label="Thai numeral ${thai(k)}">${thai(k)}</button>`).join('')}<button class="sm" data-key="C">Clear</button><button data-key="0" aria-label="Thai numeral ๐">๐</button><button class="sm" data-key="B">Back</button></div>`) + foot('Check bin') + '</section></div>';
    },
    () => {
      const s = G.b.s4, st = G.st[3], d = done(), used = st.hist.length;
      const fx = e => e.map((v, i) => v ? `<span class="${v > 0 ? 'up' : 'dn'}">${E.FLAVOURS[i]} ${v > 0 ? '+' : '−'}${Math.abs(v)}</span>` : '').filter(Boolean).join(', ');
      return head(3, 'Good Thai food balances four flavours. So does this trigger. Get every needle onto its yellow number. The dials wrap, so one past 4 is 0, and one below 0 is 4.') +
        `<div class="stage"><section class="card"><h3>The dials</h3><div class="dials">${E.FLAVOURS.map((f, i) => `<div class="dial ${st.v[i] === s.target[i] ? 'ok' : ''}">${dial(st.v[i], s.target[i])}<b>${cap(f)}</b><small>at ${st.v[i]}, needs ${s.target[i]}</small></div>`).join('')}</div>
        <p style="margin:18px 0 0"><b>${s.limit - used} of ${s.limit} spoonfuls left.</b> ${st.hist.length ? 'So far: ' + st.hist.map(i => SAUCE[E.SEASONINGS[i]][0].toLowerCase()).join(', ') + '.' : 'The wok started at sweet ' + s.start[0] + ', sour ' + s.start[1] + ', salty ' + s.start[2] + ', spicy ' + s.start[3] + '.'}</p>` +
        (d ? '' : `<div class="row"><button class="btn alt" data-act="rinse" ${used ? '' : 'disabled'}>Start the sauce again${G.timed ? ' (costs 15 s)' : ''}</button></div>`) + foot('Serve it') +
        `</section><section class="card"><h3>Add one spoonful</h3><div class="sauces">${E.SEASONINGS.map((x, i) => `<button class="sauce" data-sauce="${i}" ${d || used >= s.limit ? 'disabled' : ''}><span><b>${SAUCE[x][0]}</b> <small>${SAUCE[x][1]}</small></span><span class="fx">${fx(s.effects[i])}</span></button>`).join('')}</div></section></div>`;
    },
    () => {
      const r = G.b.s5.rule, op = { heat: 'add the number of chillies on the box that held the key', double: 'double your number', ten: 'take your number away from 10' };
      return head(4, 'Five wires, in the colours of the Thai flag. Work the number out from everything you have solved so far, then cut one. Click the green stage numbers above to look back.') +
        `<div class="stage"><section class="card"><h3>Bomb-maker's instructions</h3><ol class="rules">
        <li>Start with the egg's position in the wok (stage 1).</li>
        <li>Liar (stage 2) was: ${E.MONKEYS.map(m => `<br><b>${MK[m].name}</b>: ${op[r.byLiar[m]]}.`).join('')}</li>
        <li>If the box that held the key was ${r.protein}, add 4. If not, add 2.</li>
        <li>Add the ${['first', 'second'][r.digit]} digit of your bill (stage 3).</li>
        <li>If spicy <em>started</em> higher than sweet (stage 4), subtract 1. If not, add 3.</li>
        <li>While the number is above 5, subtract 5. That is your wire, counted from the top.</li>
        <li>Same same but different: if that wire is white, cut the <em>other</em> white one.</li>
        <li>Only cut when the last digit on the clock is a 5. The bomb has to laugh first.</li></ol>` +
        foot5() + `</section><section class="card"><h3>The wires</h3><div class="wires">${E.FLAG.map((c, i) => `<button class="wire ${c} ${G.st[4].cut === i ? 'cut' : ''}" data-wire="${i}" aria-label="Cut wire ${i + 1}, ${c}"><b>${i + 1}</b><i></i></button>`).join('')}</div><p style="margin:14px 0 0"><small>One click cuts. There is no "are you sure".</small></p></section></div>`;
    }
  ];
  const foot5 = () => `<div class="row"><button class="btn alt" data-act="hint" ${G.hinted[4] ? 'disabled' : ''}>${G.hinted[4] ? 'Hint used' : 'Ask Pa Daeng for a hint' + (G.timed ? ' (costs 90 s)' : '')}</button></div>${G.hinted[4] ? `<div class="verdict">Pa Daeng says: ${G.hinted[4]}</div>` : ''}`;

  const HINT = [
    () => { const s = G.b.s1, p = Math.floor(s.n / 2); return `${ing(s.order[p])[0]} ${the(s.order[p])} went in ${ord(p + 1)}.`; },
    () => `${MK[E.MONKEYS.find(m => m !== G.b.s2.liar)].name} is honest. I raised that one myself.`,
    () => `the krapow is ${G.b.s3.prices[0]} baht. For you, special price: also ${G.b.s3.prices[0]} baht.`,
    () => { const s = G.b.s4, c = E.SEASONINGS.map((_, i) => s.path.filter(x => x === i).length), i = c.indexOf(Math.max(...c)); return `from the starting sauce, I would use ${c[i]} of ${SAUCE[E.SEASONINGS[i]][0].toLowerCase()}, and ${s.path.length} spoonfuls in total.`; },
    () => `after step 4 you should have ${G.b.s5.steps[3]}. If you don't, you have cooked something wrong earlier.`
  ];

  /* ---------- flow ---------- */
  function start(level, timed, seed) {
    seed = seed || Math.random().toString(36).slice(2, 8);
    const b = E.makeBomb(seed, level);
    G = { b, timed, i: 0, solved: 0, strikes: 0, hints: 0, hinted: {}, ticked: {}, over: false, t0: Date.now(), penalty: 0, jokeAt: Date.now(),
      jokes: J.idle.slice().sort(() => Math.random() - .5),
      st: [{ list: [] }, { box: null, liar: null, out: {} }, { code: '' }, { v: b.s4.start.slice(), hist: [] }, { cut: null }] };
    $('#bar').hidden = false; $('#pad').value = '';
    clearInterval(tick); tick = setInterval(beat, 100); lastBeep = -1;
    tone(440, .1); render(true); say(any(G.jokes));
  }
  const elapsed = () => (Date.now() - G.t0) / 1000 + G.penalty;
  const seconds = () => G.timed ? Math.max(0, Math.ceil(G.b.lv.mins * 60 - elapsed())) : Math.floor(elapsed());
  const mmss = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  function beat() {
    if (!G || G.over) return;
    const s = seconds();
    if (s === lastBeep) return;
    lastBeep = s;
    $('#clock').textContent = mmss(s);
    $('.clock').classList.toggle('ha', s % 10 === 5);
    if (G.timed && s <= 60) tone(s <= 10 ? 1200 : 900, .06);
    if (G.timed && s <= 0) return end(false, 'The clock ran out.');
    if (Date.now() - G.jokeAt > 40000) { const j = G.jokes.shift(); G.jokes.push(j); say(j); }
  }
  function say(t) { const h = $('#heckle'); h.hidden = false; h.innerHTML = '<b>Pa Daeng</b>'; h.append(t); if (G) G.jokeAt = Date.now(); clearTimeout(hush); hush = setTimeout(() => { h.hidden = true; }, 3500 + t.length * 45); }

  function bar() {
    const n = G.b.lv.strikes;
    $('#strikes').innerHTML = Array.from({ length: n }, (_, i) => `<span class="${i < G.strikes ? 'gone' : ''}">🌶️</span>`).join('');
    $('#strikes').setAttribute('role', 'img');
    $('#strikes').setAttribute('aria-label', `${n - G.strikes} of ${n} lives left`);
    $('#tabs').innerHTML = TITLES.map((t, i) => `<button data-tab="${i}" class="${i < G.solved ? 'done' : ''}" ${i > G.solved ? 'disabled' : ''} ${i === G.i ? 'aria-current="step"' : ''} aria-label="Stage ${i + 1}: ${t}${i < G.solved ? ', solved' : ''}">${i + 1}</button>`).join('');
  }
  function render(fresh) {
    const a = document.activeElement, key = a && a.dataset && Object.entries(a.dataset)[0];
    bar(); main.innerHTML = VIEW[G.i]();
    if (fresh) { window.scrollTo(0, 0); main.querySelector('h2').focus({ preventScroll: true }); }
    else if (key) { const el = [...document.querySelectorAll(`[data-${key[0]}]`)].find(x => x.dataset[key[0]] === key[1] && !x.disabled); if (el) el.focus({ preventScroll: true }); }
  }
  function strike(msg) {
    G.strikes++; tone(110, .5, 'sawtooth', .1);
    if (G.strikes >= G.b.lv.strikes) return end(false, 'You ran out of chillies.');
    render(); main.classList.remove('shake'); void main.offsetWidth; main.classList.add('shake');
    say((msg ? msg + ' ' : '') + any(J.wrong));
  }
  function solve() {
    G.solved++; tone(660, .12); setTimeout(() => tone(880, .2), 120);
    G.i = G.solved; render(true); say(any(J.right));
  }
  function submit() {
    const b = G.b;
    if (G.i === 0) {
      const l = G.st[0].list;
      if (l.length < b.s1.n) return say('The wok is not full. You would serve this? To people?');
      l.every((x, k) => x === b.s1.order[k]) ? solve() : strike('Wrong order.');
    } else if (G.i === 1) {
      const s = G.st[1];
      if (s.box === null || !s.liar) return say('Pick a box and name the liar. Both. I need to know who gets no bananas.');
      s.box === b.s2.box && s.liar === b.s2.liar ? solve() : strike(s.box === b.s2.box || s.liar === b.s2.liar ? 'Half right, which is all wrong.' : 'Wrong box, wrong monkey.');
    } else if (G.i === 2) {
      const c = G.st[2].code;
      if (!c) return say('An empty bill? In this economy?');
      if (+c === b.s3.total) solve(); else { G.st[2].code = ''; strike(c === '555' ? 'Five five five. Very funny. Also wrong.' : 'That is not the total.'); }
    } else if (G.i === 3) {
      G.st[3].v.join() === b.s4.target.join() ? solve() : strike('Not balanced.');
    }
  }
  function cut(i) {
    const d = seconds() % 10;
    if (d !== 5) return strike(`You cut on a ${d}. The bomb was not laughing.`);
    if (i !== G.b.s5.wire) return strike('Wrong wire. It was a decoy.');
    G.st[4].cut = i; G.solved = 5; end(true);
  }
  function solution() {
    const b = G.b, s5 = b.s5;
    return [
      'The order was ' + b.s1.order.map(i => ing(i)[0]).join(' → ') + '.',
      `The key was in the ${b.s2 && E.BOXES[b.s2.box].protein} box with ${E.BOXES[b.s2.box].egg ? 'an' : 'no'} egg and ${chil(E.BOXES[b.s2.box].heat)}. ${MK[b.s2.liar].name} was lying.`,
      `Prices: ${E.MENU.map((m, i) => FOOD[m].toLowerCase() + ' ' + b.s3.prices[i]).join(', ')}. The total was ${b.s3.total}.`,
      'One balanced sauce was ' + b.s4.path.map(i => SAUCE[E.SEASONINGS[i]][0].toLowerCase()).join(', ') + '.',
      `The numbers ran ${s5.steps.join(', ')}, so the wire to cut was number ${s5.wire + 1}.`
    ][Math.min(G.i, 4)];
  }
  function end(won, why) {
    const t = Math.round(elapsed()); if (G.over) return; G.over = true; clearInterval(tick);
    G.i = Math.min(G.solved, 4);
    if ($('#manual').open) $('#manual').close();
    $('#bar').hidden = true; $('#notes').hidden = true; $('#bNotes').setAttribute('aria-expanded', 'false'); $('#heckle').hidden = true;
    if (won) [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, .25, 'triangle', .1), i * 130)); else boom();
    const w = any(J.win), slips = G.strikes + G.hints;
    const rank = slips === 0 ? 'Fourth Wise Monky' : slips <= 2 ? 'Head of the soi' : slips <= 4 ? 'Apprentice wok handler' : 'Lucky farang';
    main.innerHTML = `<div class="end ${won ? 'win' : 'lose'}"><div><h2 tabindex="-1">${won ? w[0] : 'KRA-POW!'}</h2><p style="font-size:19px;margin-top:16px">${won ? w[1] : why + ' ' + any(J.lose)}</p>
      <dl>${won ? `<dt>Rank</dt><dd>${rank}</dd>` : `<dt>Got to</dt><dd>Stage ${G.i + 1} of 5</dd>`}<dt>Time, with penalties</dt><dd>${mmss(t)}</dd><dt>Chillies lost</dt><dd>${G.strikes}</dd><dt>Hints</dt><dd>${G.hints}</dd></dl>
      ${won ? '' : `<p class="sol">${solution()}</p>`}
      <div class="row"><button class="btn" data-act="again">${won ? 'Defuse another' : 'Try a new bomb'}</button><button class="btn alt" data-act="same">Replay this one</button><button class="btn alt" data-act="share">Copy a link to this bomb</button></div></div>${wok(won ? 'win' : 'lose')}</div>`;
    window.scrollTo(0, 0); main.querySelector('h2').focus({ preventScroll: true });
  }

  /* ---------- start screen and manual ---------- */
  const qs = new URLSearchParams(location.search);
  let seed = (qs.get('bomb') || '').replace(/[^a-z0-9]/gi, '').slice(0, 16), linkLevel = E.LEVELS[qs.get('heat')] ? qs.get('heat') : 'mid';
  function home() {
    G = null; clearInterval(tick); $('#bar').hidden = true; $('#heckle').hidden = true;
    const lv = [['easy', 'Mai phet', 'Not spicy. 5 ingredients, 30 minutes, 3 lives.'], ['mid', 'Phet nit noi', '"A little" spicy. 6 ingredients, smudged bill, 25 minutes, 3 lives.'], ['hard', 'Phet Thai', 'Thai spicy. 7 ingredients, no spare spoonfuls, 20 minutes, 2 lives.']];
    main.innerHTML = `<div class="start"><div><div class="sign"><h1>Three Wise Monkys</h1><p class="th" lang="th">ผัดกะเพราระเบิด</p></div>
      <p class="lede">There is a bomb in the pad krapow. Your witnesses are three monkeys: one won't look, one won't listen, one won't talk. And one of them is lying.<small>The sign says "exploding pad krapow". The sign painter charged by the letter, so we lost an "e".</small></p></div>
      <div class="art">${wok()}</div>
      <form class="setup"><fieldset><legend>How spicy?</legend><div class="levels">${lv.map(l => `<label><input type="radio" name="lv" value="${l[0]}" ${l[0] === linkLevel ? 'checked' : ''}><b>${l[1]}</b><span>${l[2]}</span></label>`).join('')}</div></fieldset>
      <label class="check"><input type="checkbox" name="calm"> Mai pen rai mode: no time limit, the clock counts up</label>
      ${seed ? '<p style="margin:14px 0 0">A friend sent you this exact bomb. Same puzzles, same answers. Beat their time.</p>' : ''}
      <div class="row"><button class="btn" type="submit">Sit down and order</button><button class="btn alt" type="button" data-act="manual">Read the manual</button></div></form></div>`;
  }
  $('#manual').innerHTML = `<button class="btn alt close" data-act="close">Close</button><h2 id="mTitle">The manual</h2>
    <p>Five locks, solved in order. Everything can be worked out. You never need to guess, and every bomb has one answer per lock (stage 4 may have more than one recipe). A wrong answer costs one chilli. Run out and it goes KRA-POW.</p>
    <h3>The monkeys</h3><p><b>Pit Ta</b> (eyes shut), <b>Pit Hu</b> (ears shut), <b>Pit Pak</b> (mouth shut). In Thai, "pit hu pit ta" also means turning a blind eye. In stage 1 all three are truthful. In stage 2 exactly one lies, about everything.</p>
    <h3>Pit Pak's signs, stage 1</h3><table><tr><td class="sg">🧄 ✋ 2</td><td>Garlic was not second.</td></tr><tr><td class="sg">🧄 … 🍳 … 🌿 🔄</td><td>Egg went in somewhere between garlic and basil. Either of those two could be first.</td></tr></table>
    <h3>Thai numerals, stage 3</h3><div class="nums">${[...'0123456789'].map(d => `<span>${thai(d)} = ${d}</span>`).join('')}</div>
    <h3>Useful Thai</h3><table>
    <tr><td><b>krapow</b></td><td>Holy basil. Also, today, a sound effect.</td></tr>
    <tr><td><b>mai pen rai</b></td><td>Never mind. Suitable for spilled tea, missed flights and detonations.</td></tr>
    <tr><td><b>kreng jai</b></td><td>Not wanting to trouble anyone. The reason nobody told you about the bomb sooner.</td></tr>
    <tr><td><b>check bin</b></td><td>The bill, please.</td></tr>
    <tr><td><b>555</b></td><td>Hahaha. Five is pronounced "ha".</td></tr>
    <tr><td><b>phet nit noi</b></td><td>A little spicy. This phrase has never once worked.</td></tr></table>
    <h3>Things that cost time</h3><p>A hint costs 90 seconds, one per stage. Restarting the sauce in stage 4 costs 15.</p>`;

  /* ---------- input ---------- */
  let held = false, holdT = null;
  const ruleOut = el => { const o = G.st[1].out, i = el.dataset.box; o[i] = !o[i]; if (o[i] && G.st[1].box === +i) G.st[1].box = null; render(); };
  main.addEventListener('contextmenu', e => { const b = e.target.closest('[data-box]'); if (b) { e.preventDefault(); if (!held && !done()) ruleOut(b); } });
  main.addEventListener('pointerdown', e => { held = false; const b = e.target.closest('[data-box]'); if (b && e.pointerType === 'touch' && !done()) holdT = setTimeout(() => { held = true; ruleOut(b); }, 450); });
  for (const ev of ['pointerup', 'pointercancel', 'pointermove']) main.addEventListener(ev, e => { if (ev !== 'pointermove' || Math.abs(e.movementX) + Math.abs(e.movementY) > 4) clearTimeout(holdT); });

  function key(k) {
    const s = G.st[2];
    s.code = k === 'C' ? '' : k === 'B' ? s.code.slice(0, -1) : (s.code + k).slice(0, 4);
    tone(700, .04); render();
  }
  document.addEventListener('keydown', e => {
    if (!G || G.over || G.i !== 2 || done() || e.target.id === 'pad' || $('#manual').open || e.ctrlKey || e.metaKey) return;
    if (/^\d$/.test(e.key)) key(e.key); else if (e.key === 'Backspace') key('B');
  });
  document.addEventListener('submit', e => { e.preventDefault(); const f = new FormData(e.target); start(f.get('lv'), !f.get('calm'), seed && f.get('lv') === linkLevel ? seed : ''); });
  document.addEventListener('click', e => {
    const el = e.target.closest('button'); if (!el || el.disabled) return;
    if (el.id === 'bSound') { sound = !sound; el.textContent = sound ? 'Sound on' : 'Sound off'; el.setAttribute('aria-pressed', sound); return; }
    if (el.id === 'bNotes') { const n = $('#notes'); n.hidden = !n.hidden; el.setAttribute('aria-expanded', !n.hidden); if (!n.hidden) $('#pad').focus(); return; }
    if (el.id === 'bManual' || el.dataset.act === 'manual') return $('#manual').showModal();
    const d = el.dataset;
    if (d.act === 'close') return $('#manual').close();
    if (!G) return;
    if (G.over) {
      if (d.act === 'again') { linkLevel = G.b.level; seed = ''; history.replaceState(null, '', location.pathname); home(); window.scrollTo(0, 0); }
      if (d.act === 'same') start(G.b.level, G.timed, G.b.seed);
      if (d.act === 'share') {
        const u = location.origin + location.pathname + `?heat=${G.b.level}&bomb=${G.b.seed}`;
        (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => { el.textContent = 'Link copied'; }, () => prompt('Copy this link:', u));
      }
      return;
    }
    const st = G.st[G.i];
    if (d.tab) { G.i = +d.tab; render(true); }
    else if (d.strike) { G.ticked[d.strike] = !G.ticked[d.strike]; render(); }
    else if (d.act === 'next') { G.i = G.solved; render(true); }
    else if (d.act === 'submit') submit();
    else if (d.act === 'hint') { G.hinted[G.i] = HINT[G.i](); G.hints++; if (G.timed) G.penalty += 90; render(); say(any(J.hint)); }
    else if (d.act === 'rinse') { st.v = G.b.s4.start.slice(); st.hist = []; if (G.timed) G.penalty += 15; render(); }
    else if (d.add) { st.list.push(+d.add); tone(520, .05); render(); }
    else if (d.un) { st.list.splice(+d.un, 1); render(); }
    else if (d.box) { if (held) { held = false; return; } st.box = +d.box; st.out[d.box] = false; tone(520, .05); render(); }
    else if (d.liar) { st.liar = d.liar; tone(520, .05); render(); }
    else if (d.key) key(d.key);
    else if (d.sauce) { st.hist.push(+d.sauce); st.v = E.press(st.v, G.b.s4.effects[+d.sauce]); tone(400 + 60 * +d.sauce, .06); render(); }
    else if (d.wire) cut(+d.wire);
  });
  home();
})();
