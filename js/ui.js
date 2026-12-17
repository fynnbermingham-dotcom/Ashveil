// HTML interface: HUD, stage bar, skill buttons, tab panels, story and away sheets.
// DOM is built once per tab; update() only changes text and classes, so taps never get lost.
import * as L from './logic.js';
import { UPGRADES, SKILLS, SIGIL_USES, DEEDS, STORY, TUNE as T, TIPS } from './data.js';
import { fmt, fmtTime } from './format.js';
import { paintIcons } from './icons.js';
import { exportCode, importCode, save, wipe } from './save.js';
import * as A from './audio.js';

const $ = id => document.getElementById(id);
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
function setText(el, v) { v = String(v); if (el._t !== v) { el._t = v; el.textContent = v; } }
function setCls(el, c, on) { if (el.classList.contains(c) !== !!on) el.classList.toggle(c, !!on); }
function setDis(el, d) { if (el.disabled !== !!d) el.disabled = !!d; }

// Hold-to-confirm for actions that can't be undone.
function holdButton(btn, ms, action) {
  const bar = btn.querySelector('.hold'); let start = 0, raf = 0;
  const stop = () => { cancelAnimationFrame(raf); start = 0; if (bar) bar.style.width = '0'; };
  const step = () => {
    const k = Math.min(1, (performance.now() - start) / ms);
    if (bar) bar.style.width = (k * 100) + '%';
    if (k >= 1) { stop(); action(); return; }
    raf = requestAnimationFrame(step);
  };
  btn.addEventListener('pointerdown', e => { if (btn.disabled) return; e.preventDefault(); start = performance.now(); raf = requestAnimationFrame(step); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => btn.addEventListener(t, stop));
}

export class UI {
  constructor(game) {
    this.g = game; // { s, setState, renderer, pause }
    this.tab = 'upgrades'; this.buyN = 1; this.views = {};
    this.tipI = 0;
    paintIcons();
    document.querySelectorAll('#tabs button').forEach(b => b.addEventListener('click', () => { A.play('ui'); this.show(b.dataset.tab); }));
    $('prevStage').addEventListener('click', () => { const s = this.s; if (L.goToStage(s, s.stage - 1)) { s.autoAdvance = false; s.lastFallBoss = false; } });
    $('nextStage').addEventListener('click', () => { const s = this.s; L.goToStage(s, s.stage + 1); });
    $('pushToggle').addEventListener('click', () => {
      const s = this.s; A.play('ui');
      if (s.autoAdvance) s.autoAdvance = false; else { s.lastFallBoss = false; L.challengeBoss(s); }
    });
    $('goalBtn').addEventListener('click', () => { L.challengeBoss(this.s); this.s.lastFallBoss = false; A.play('ui'); });
    $('goal').addEventListener('click', e => { if (e.target.id !== 'goalBtn' && this.goalTab) this.show(this.goalTab); });
    this.buildSkillbar();
    this.show('upgrades');
  }
  get s() { return this.g.s; }

  show(tab) {
    this.tab = tab;
    document.querySelectorAll('#tabs button').forEach(b => setCls(b, 'on', b.dataset.tab === tab));
    const panel = $('panel');
    panel.textContent = '';
    this.views[tab] = this['build_' + tab]();
    panel.appendChild(this.views[tab].el);
    panel.scrollTop = 0;
    this.update(true);
  }

  // ---------- skill bar ----------
  buildSkillbar() {
    const bar = $('skillbar'); bar.textContent = '';
    this.skillBtns = SKILLS.filter(d => d.active).map(d => {
      const b = h(`<button class="sk"><div class="cdfill"></div><span class="nm">${d.name}</span><span class="au">AUTO</span></button>`);
      b.addEventListener('click', () => {
        const ev = [];
        if (L.castSkill(this.s, d.id, ev)) { this.g.feed(ev); }
        else if (this.s.skills[d.id] === 0) this.show('skills');
      });
      bar.appendChild(b);
      return { d, b, fill: b.querySelector('.cdfill'), au: b.querySelector('.au') };
    });
  }
  updateSkillbar() {
    const s = this.s;
    setCls($('skillbar'), 'hidden', !this.skillBtns.some(k => s.skills[k.d.id] > 0 && (!k.d.needs || s.perks[k.d.needs])));
    for (const k of this.skillBtns) {
      const { d, b, fill, au } = k;
      const hidden = (d.needs && !s.perks[d.needs]) || s.skills[d.id] === 0;
      setCls(b, 'hidden', hidden);
      const learned = s.skills[d.id] > 0;
      setCls(b, 'locked', !learned);
      const cd = s.cd[d.id] || 0;
      const f = learned ? cd / d.cd : 1;
      const pct = Math.round(f * 100) + '%';
      if (fill._h !== pct) { fill._h = pct; fill.style.height = pct; }
      setCls(b, 'ready', learned && cd <= 0);
      setText(au, !learned ? 'NOT LEARNED' : cd > 0 ? Math.ceil(cd) + 's' + (s.auto[d.id] ? ' · AUTO' : '') : (s.auto[d.id] ? 'AUTO' : 'READY'));
      setCls(au, 'on', learned && s.auto[d.id]);
    }
  }

  // ---------- per-frame-ish update (5 Hz) ----------
  update(force) {
    const s = this.s;
    setText($('gold'), fmt(Math.floor(s.gold)));
    setText($('sigils'), s.sigils);
    setText($('embers'), fmt(s.embers));
    setCls($('sigils').parentElement, 'hidden', s.sigils === 0 && !Object.keys(s.perks).length);
    setCls($('embers').parentElement, 'hidden', !s.embers && !L.vowUnlocked(s));
    setText($('level'), s.level);
    const xpw = Math.round(100 * s.xp / L.xpNeed(s.level)) + '%';
    if ($('xpfill')._w !== xpw) { $('xpfill')._w = xpw; $('xpfill').style.width = xpw; }

    // stage bar
    setText($('stageNum'), 'Stage ' + s.stage);
    setText($('place'), L.placeOf(s.stage));
    setDis($('prevStage'), s.stage <= 1);
    setDis($('nextStage'), s.stage >= s.maxStage);
    const pips = $('pips'), boss = L.isBoss(s.stage), key = boss ? 'b' : 'n' + T.killsPerStage;
    if (pips._k !== key) { pips._k = key; pips.innerHTML = boss ? '<i class="boss"></i>' : '<i></i>'.repeat(T.killsPerStage); }
    const kills = boss ? 0 : Math.min(s.kills, T.killsPerStage);
    if (pips._n !== kills) { pips._n = kills; [...pips.children].forEach((p, i) => setCls(p, 'on', i < kills)); }

    // foe label
    const foe = $('foe');
    if (s.enemy) { setText($('foeName'), s.enemy.name); setText($('foeHp'), s.enemy.boss ? fmt(Math.max(0, s.enemy.hp)) + ' / ' + fmt(s.enemy.maxHp) : ''); }
    else { setText($('foeName'), ''); setText($('foeHp'), ''); }
    setCls(foe, 'boss', s.enemy && s.enemy.boss);

    const pt = $('pushToggle');
    setText(pt, s.autoAdvance ? 'Pushing ›' : 'Farming ↺');
    setCls(pt, 'farm', !s.autoAdvance);

    // goal line
    const goal = L.nextGoal(s);
    let text = goal.text;
    if (goal.kind === 'likely' && !goal.boss) text = TIPS[this.tipI % TIPS.length];
    setText($('goalText'), text);
    const g = $('goal');
    for (const c of ['likely', 'close', 'notyet', 'act', 'info']) setCls(g, c, goal.kind === c);
    this.goalTab = goal.tab || null;
    setCls($('goalBtn'), 'hidden', !( !s.autoAdvance && s.kills >= T.killsPerStage && s.stage + 1 <= s.maxStage));

    // tab badges
    const badge = (tab, on) => setCls(document.querySelector(`#tabs [data-tab="${tab}"] .badge`), 'hidden', !on);
    badge('skills', s.skillPoints > 0 && SKILLS.some(d => L.canLearn(s, d.id)));
    badge('party', SIGIL_USES.some(u => L.canSpendSigil(s, u.id)));
    badge('vow', L.vowUnlocked(s) && L.embersFor(s) >= Math.max(3, s.embers * 0.5));

    this.updateSkillbar();
    const v = this.views[this.tab]; if (v && v.update) v.update(force);
  }

  // ---------- tabs ----------
  build_upgrades() {
    const el = h(`<div><div class="ph"><h2>Arms &amp; Armour</h2><div class="seg"><button data-n="1">×1</button><button data-n="10">×10</button><button data-n="0">Max</button></div></div><div class="list"></div>
      <p class="note">Gold makes you stronger. Every ${25} levels an upgrade triples in power.</p></div>`);
    el.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => { this.buyN = +b.dataset.n; A.play('ui'); this.update(true); }));
    const list = el.querySelector('.list');
    const rows = UPGRADES.map(u => {
      const r = h(`<div class="row"><div class="who ${u.who}"></div><div class="mid"><div class="t"><span>${u.name}</span><em></em></div><div class="d"></div></div><button class="buy"><small></small><span></span></button></div>`);
      const btn = r.querySelector('.buy');
      btn.addEventListener('click', () => {
        const s = this.s; const n = this.buyN === 0 ? L.maxAffordable(s, u.id) : this.buyN;
        if (n > 0 && L.buy(s, u.id, n)) { A.play('buy'); this.update(true); }
      });
      list.appendChild(r);
      return { u, r, lv: r.querySelector('.t em'), d: r.querySelector('.d'), btn, small: btn.querySelector('small'), span: btn.querySelector('span') };
    });
    const update = () => {
      const s = this.s;
      el.querySelectorAll('.seg button').forEach(b => setCls(b, 'on', +b.dataset.n === this.buyN));
      for (const x of rows) {
        const { u } = x, lvl = s.up[u.id], usable = L.canUseUpgrade(s, u.id);
        setCls(x.r, 'locked', !usable);
        setText(x.lv, 'Lv ' + lvl + (u.max ? ' / ' + u.max : ''));
        if (!usable) { setText(x.d, 'Needs Brother Orrin. Free him with a Sigil in the Party tab.'); setText(x.small, 'LOCKED'); setText(x.span, '-'); setDis(x.btn, true); continue; }
        let n = this.buyN === 0 ? Math.max(1, L.maxAffordable(s, u.id)) : this.buyN;
        if (u.max) n = Math.min(n, u.max - lvl);
        const maxed = u.max && lvl >= u.max;
        const cost = maxed ? 0 : L.bulkCost(u.id, lvl, n);
        setText(x.d, maxed ? describe(s, u.id, lvl) : describe(s, u.id, lvl, lvl + n));
        setText(x.small, maxed ? 'MAX' : '+' + n);
        setText(x.span, maxed ? '-' : fmt(cost));
        setDis(x.btn, maxed || cost > s.gold);
      }
    };
    return { el, update };
  }

  build_skills() {
    const el = h(`<div><div class="ph"><h2>Skills</h2><small class="pts"></small></div><div class="list"></div>
      <p class="note">Each level gives one skill point. Active skills can cast themselves: switch AUTO on and forget about them.</p></div>`);
    const list = el.querySelector('.list');
    const rows = SKILLS.map(d => {
      const r = h(`<div class="row"><div class="who ${d.who}"></div><div class="mid"><div class="t"></div><div class="d"></div>${d.active ? '<div class="toggle" style="border:0;padding:6px 0 0;font-size:13px"><span>Auto-cast</span><button class="sw"></button></div>' : ''}</div><button class="buy pt"><small>LEARN</small><span>1 pt</span></button></div>`);
      const btn = r.querySelector('.buy'), sw = r.querySelector('.sw');
      btn.addEventListener('click', () => { if (L.learn(this.s, d.id)) { A.play('level'); this.update(true); } });
      if (sw) sw.addEventListener('click', () => { this.s.auto[d.id] = !this.s.auto[d.id]; A.play('ui'); this.update(true); });
      list.appendChild(r);
      return { d, r, t: r.querySelector('.t'), dd: r.querySelector('.d'), btn, sw };
    });
    const update = () => {
      const s = this.s;
      setText(el.querySelector('.pts'), s.skillPoints + ' point' + (s.skillPoints === 1 ? '' : 's'));
      for (const x of rows) {
        const { d } = x, r = s.skills[d.id], hide = d.needs && !s.perks[d.needs];
        setCls(x.r, 'locked', hide);
        setText(x.t, d.name + `  ${r}/${d.max}`);
        const desc = r === 0 ? d.desc(1) : r < d.max ? d.desc(r) + ' Next: ' + d.desc(r + 1).replace(/^[^0-9+]*/, '') : d.desc(r);
        setText(x.dd, hide ? 'Brother Orrin\'s skill. Free him first.' : desc + (d.active ? ` Cooldown ${d.cd}s.` : ''));
        setDis(x.btn, !L.canLearn(s, d.id));
        if (x.sw) { setCls(x.sw, 'on', s.auto[d.id]); setCls(x.sw.parentElement, 'hidden', hide || r === 0); }
      }
    };
    return { el, update };
  }

  build_party() {
    const el = h(`<div>
      <div class="card"><h3>Sable</h3><p>The last blade of the Quiet Hand. Quick, quiet, out of patience.</p><div class="stats sable"></div></div>
      <div class="card orrincard"><h3>Brother Orrin</h3><p class="op"></p><div class="stats orrin"></div></div>
      <div class="ph"><h2>Sigils</h2><small class="sg"></small></div><div class="list"></div>
      <p class="note">A Sigil drops the first time you beat each boss: five in Chapter One. Spend them here. They are never lost, not even by the Vow.</p></div>`);
    const list = el.querySelector('.list');
    const rows = SIGIL_USES.map(u => {
      const r = h(`<div class="row"><div class="who"></div><div class="mid"><div class="t">${u.name}</div><div class="d">${u.desc}</div></div><button class="buy pt"><small>SPEND</small><span>${u.cost} sigil</span></button></div>`);
      const btn = r.querySelector('.buy');
      btn.addEventListener('click', () => { if (L.spendSigil(this.s, u.id)) { A.play('deed'); this.update(true); } });
      list.appendChild(r);
      return { u, r, btn, small: btn.querySelector('small'), d: r.querySelector('.d') };
    });
    const update = () => {
      const s = this.s;
      el.querySelector('.stats.sable').innerHTML = statHtml([
        ['Damage', fmt(L.sableDps(s)) + '/s'], ['Tap', fmt(L.tapDmg(s))], ['Crit chance', Math.round(L.critChance(s) * 100) + '%'], ['Party health', fmt(L.maxHp(s))]]);
      const freed = !!s.perks.orrin;
      setText(el.querySelector('.op'), freed ? 'Defrocked bone-surgeon. Heals the party and swings a mallet. Sings, sadly.' : 'Locked in the stocks past stage 5 for "unlicensed mercy". Spend 1 Sigil below to free him.');
      el.querySelector('.stats.orrin').innerHTML = freed ? statHtml([['Damage', fmt(L.orrinDps(s)) + '/s'], ['Healing', fmt(L.regenPerSec(s)) + '/s']]) : '';
      setText(el.querySelector('.sg'), s.sigils + ' unspent');
      for (const x of rows) {
        const owned = !!s.perks[x.u.id];
        setText(x.small, owned ? 'DONE' : 'SPEND');
        setDis(x.btn, !L.canSpendSigil(s, x.u.id));
        setCls(x.r, 'locked', owned);
        if (x.u.needStage) setText(x.d, x.u.desc + (s.maxStageEver < x.u.needStage && !owned ? ` Reach stage ${x.u.needStage} first.` : ''));
      }
    };
    return { el, update };
  }

  build_vow() {
    const el = h(`<div>
      <div class="card locked-card"><h3>The Vow of Ash</h3><p>Defeat <b>the Ash-Warden</b> at stage ${T.vowUnlockBoss} to learn the Vow.</p>
        <p>Taking the Vow sends you back to stage 1 in exchange for Embers. Each Ember gives <b>+${T.emberDmg * 100}% damage</b> and <b>+${T.emberGold * 100}% gold</b>, forever.</p></div>
      <div class="card open-card"><h3>The Vow of Ash</h3>
        <div class="stats vs"></div>
        <p><b>You lose:</b> stage, gold and Arms upgrades.</p>
        <p><b>You keep:</b> level, skills, Sigils and their gifts, Orrin, deeds and all Embers.</p>
        <p class="when"></p>
        <button class="big" id="vowBtn"><div class="hold"></div><span>Hold to take the Vow</span></button>
      </div></div>`);
    holdButton(el.querySelector('#vowBtn'), 1400, () => {
      const g = L.takeVow(this.s); if (g > 0) { A.play('boss'); this.g.toast(`You took the Vow. +${g} Embers.`); this.g.renderer.addShake(0.5); this.update(true); }
    });
    const update = () => {
      const s = this.s, open = L.vowUnlocked(s);
      setCls(el.querySelector('.locked-card'), 'hidden', open);
      setCls(el.querySelector('.open-card'), 'hidden', !open);
      if (!open) return;
      const gain = L.embersFor(s);
      el.querySelector('.vs').innerHTML = statHtml([['Embers now', fmt(s.embers)], ['You would gain', '+' + fmt(gain)], ['Damage bonus', '+' + Math.round(s.embers * T.emberDmg * 100) + '% → +' + Math.round((s.embers + gain) * T.emberDmg * 100) + '%'], ['Best stage this run', s.maxStage]]);
      setText(el.querySelector('.when'), gain <= 0 ? 'Reach past stage 12 this run to earn Embers.' : gain >= Math.max(3, s.embers * 0.5) ? 'A good moment: this Vow would make you much stronger.' : 'You can, but going a few stages further first earns more Embers.');
      setDis(el.querySelector('#vowBtn'), gain <= 0);
    };
    return { el, update };
  }

  build_deeds() {
    const el = h(`<div><div class="ph"><h2>Deeds</h2><small class="cnt"></small></div><div class="list"></div><p class="note">Every deed gives a permanent bonus. None of them are hidden.</p></div>`);
    const list = el.querySelector('.list');
    const rows = DEEDS.map(d => {
      const r = h(`<div class="row deed"><div class="mid"><div class="t">${d.name}</div><div class="d"></div><div class="bar"><i></i></div></div></div>`);
      list.appendChild(r);
      return { d, r, dd: r.querySelector('.d'), bar: r.querySelector('.bar i') };
    });
    const update = () => {
      const s = this.s; let done = 0;
      for (const x of rows) {
        const p = L.deedProgress(s, x.d), ok = !!s.deeds[x.d.id]; if (ok) done++;
        setCls(x.r, 'done', ok);
        setText(x.dd, deedGoalText(x.d) + ' · ' + x.d.text + (ok ? ' · done' : ''));
        const w = Math.round(p * 100) + '%'; if (x.bar._w !== w) { x.bar._w = w; x.bar.style.width = w; }
      }
      setText(el.querySelector('.cnt'), `${done} / ${DEEDS.length}`);
    };
    return { el, update };
  }

  build_settings() {
    const s = this.s;
    const el = h(`<div>
      <div class="ph"><h2>Camp</h2><small class="saved"></small></div>
      <div class="toggle" data-k="sound"><div>Sound</div><button class="sw"></button></div>
      <div class="toggle" data-k="shake"><div>Screen shake</div><button class="sw"></button></div>
      <div class="toggle" data-k="holdTap"><div>Hold to keep striking<small>Keep your thumb on the fight to strike ${T.holdTapRate} times a second.</small></div><button class="sw"></button></div>
      <div class="toggle" data-k="autoChallenge"><div>Auto-challenge bosses<small>After a fall, walk back to the boss once the fight looks winnable.</small></div><button class="sw"></button></div>
      <div class="card"><h3>Your save</h3>
        <p>Saved on this phone every few seconds, with three rolling backups. iPhone can wipe web app data that goes unused for weeks, so copy a backup code into Notes now and then.</p>
        <div class="btnrow"><button class="plain" id="copyCode">Copy backup code</button><button class="plain" id="dlCode">Save as file</button></div>
        <textarea id="codeBox" placeholder="Paste a backup code here to load it"></textarea>
        <button class="big" id="loadCode" style="margin-top:8px"><div class="hold"></div><span>Hold to load this code</span></button>
        <p class="msg"></p>
      </div>
      <div class="card"><h3>Start over</h3><p>Erases everything, backups too. Copy your code first if you might want it back.</p>
        <button class="big" id="wipe"><div class="hold"></div><span>Hold 3 seconds to erase</span></button></div>
      <p class="note">Ashveil · test build 0.1 · an original game made for henk.</p>
    </div>`);
    el.querySelectorAll('.toggle').forEach(t => t.querySelector('.sw').addEventListener('click', () => {
      const k = t.dataset.k, st = this.s;
      if (k === 'autoChallenge') st.autoChallenge = !st.autoChallenge; else st.settings[k] = !st.settings[k];
      this.g.applySettings(); A.play('ui'); this.update(true);
    }));
    const msg = el.querySelector('.msg'), box = el.querySelector('#codeBox');
    el.querySelector('#copyCode').addEventListener('click', async () => {
      const code = exportCode(this.s); box.value = code;
      try { await navigator.clipboard.writeText(code); msg.textContent = 'Copied. Paste it into Notes or a message to yourself.'; }
      catch (e) { box.select(); msg.textContent = 'Code shown above: select it and copy.'; }
    });
    el.querySelector('#dlCode').addEventListener('click', async () => {
      const code = exportCode(this.s), name = `ashveil-save-${new Date().toISOString().slice(0, 10)}.txt`;
      const file = new File([code], name, { type: 'text/plain' });
      try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Ashveil save' }); return; } } catch (e) { /* cancelled */ }
      const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    });
    holdButton(el.querySelector('#loadCode'), 1200, () => {
      const r = importCode(box.value);
      if (r.error) { msg.textContent = r.error; return; }
      this.g.setState(r.state); msg.textContent = 'Save loaded.'; box.value = '';
    });
    holdButton(el.querySelector('#wipe'), 3000, () => { wipe(); this.g.setState(L.newState()); this.g.toast('A new oath begins.'); });
    const update = () => {
      const st = this.s;
      el.querySelectorAll('.toggle').forEach(t => { const k = t.dataset.k; setCls(t.querySelector('.sw'), 'on', k === 'autoChallenge' ? st.autoChallenge : st.settings[k]); });
      setText(el.querySelector('.saved'), 'saved ' + fmtTime(Math.max(0, (Date.now() - st.savedAt) / 1000)) + ' ago');
    };
    return { el, update };
  }

  // ---------- sheets ----------
  showStory(key) {
    const st = STORY[key]; if (!st) return false;
    const body = $('modalBody');
    body.innerHTML = `<div class="kicker">${key === 'ending' ? 'Chapter One · End' : 'Chapter One'}</div><h2>${st.title}</h2>` +
      st.lines.map(([who, text]) => who ? `<div class="line"><span class="sp ${spClass(who)}">${who}</span>${esc(text)}</div>` : `<div class="line narr">${esc(text)}</div>`).join('');
    setText($('modalNext'), 'Continue');
    $('modal').classList.remove('hidden');
    return true;
  }
  showAway(r) {
    const body = $('modalBody');
    body.innerHTML = `<div class="kicker">While you were away</div><h2>${fmtTime(r.seconds)} passed in Lowgate</h2>
      <dl class="away"><dt>Gold</dt><dd>+${fmt(r.gold)}</dd><dt>Foes slain</dt><dd>${fmt(r.kills)}</dd><dt>Levels</dt><dd>+${r.levels}</dd>
      <dt>Stage</dt><dd>${r.stageFrom} → ${r.stageTo}</dd>${r.sigils ? `<dt>Sigils</dt><dd>+${r.sigils}</dd>` : ''}${r.falls ? `<dt>Falls</dt><dd>${r.falls}</dd>` : ''}</dl>
      <p class="note">Worked out with the same rules as live play. Nothing was lost.</p>`;
    setText($('modalNext'), 'Back to the fight');
    $('modal').classList.remove('hidden');
  }
  hideModal() { $('modal').classList.add('hidden'); }
  get modalOpen() { return !$('modal').classList.contains('hidden'); }

  toast(text, red) {
    const t = h(`<div class="toast${red ? ' red' : ''}"></div>`); t.textContent = text;
    const box = $('toasts'); box.appendChild(t);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => t.remove(), 3300);
  }
  nextTip() { this.tipI++; }
}

function describe(s, id, lvl, next) {
  const v = (l) => {
    switch (id) {
      case 'blade': return fmt(L.upgradeValue('blade', l) * L.dmgMult(s)) + '/s';
      case 'strike': return fmt(L.upgradeValue('strike', l) * L.dmgMult(s)) + ' per tap';
      case 'vit': return fmt(L.upgradeValue('vit', l) * L.hpMult(s)) + ' health';
      case 'cudgel': return fmt(L.upgradeValue('cudgel', l) * L.dmgMult(s)) + '/s';
      case 'salve': return ((T.baseRegenPct + L.upgradeValue('salve', l)) * 100).toFixed(1) + '% health/s';
    }
  };
  return next === undefined ? v(lvl) : `${v(lvl)} → ${v(next)}`;
}
function statHtml(pairs) { return pairs.map(([k, v]) => `<div>${k} <b>${v}</b></div>`).join(''); }
function deedGoalText(d) {
  const n = fmt(d.goal);
  return { kills: `Slay ${n} foes`, taps: `Strike ${n} times by hand`, bossKills: d.goal === 1 ? 'Defeat a boss' : `Defeat ${n} bosses`, falls: 'Fall in battle once',
    bladeLvl: `Blade to level ${n}`, healed: `Orrin heals ${n} health`, awayReturns: 'Come back after time away', vows: 'Take the Vow of Ash', chapters: 'Finish Chapter One' }[d.stat] || '';
}
function spClass(who) { return who === 'Orrin' ? 'orrin' : who === 'Sable' ? '' : 'foe'; }
function esc(t) { return t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }
