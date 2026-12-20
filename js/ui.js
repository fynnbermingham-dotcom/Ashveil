// HTML interface: HUD, stage bar, skill buttons, tab panels, story and away sheets.
// DOM is built once per tab; update() only changes text and classes, so taps never get lost.
import * as L from './logic.js';
import { UPGRADES, SKILLS, SIGIL_USES, SIGIL_MAX_RANK, SKINS, HEROES, DEEDS, STORY, TUNE as T, TIPS, BOSSES, CHAPTERS } from './data.js';
import { fmt, fmtTime } from './format.js';
import { paintIcons } from './icons.js';
import { exportCode, importCode, wipe } from './save.js';
import { sprite } from './art.js';
import * as A from './audio.js';
import { CREDITS, SOUNDTRACK } from './music.js';

const $ = id => document.getElementById(id);
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
function setText(el, v) { v = String(v); if (el._t !== v) { el._t = v; el.textContent = v; } }
function setCls(el, c, on) { if (el.classList.contains(c) !== !!on) el.classList.toggle(c, !!on); }
function setDis(el, d) { if (el.disabled !== !!d) el.disabled = !!d; }
const HNAME = { sable: 'Sable', orrin: 'Orrin', wren: 'Wren' };
const JOIN = { orrin: 'Defeat Sister Mire at stage 10 to free Brother Orrin.', wren: 'Defeat Mother Brine at stage 30 to meet Wren.' };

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

// Small portrait of a hero in a skin, drawn into a data URL once.
const portraitCache = new Map();
function portrait(hero, map) {
  const key = hero + JSON.stringify(map);
  if (portraitCache.has(key)) return portraitCache.get(key);
  // heroes: crop the 30x28-unit pose box to the figure (22x27 units = 132x162 px)
  const sp = sprite(hero, null, null, map);
  const c = document.createElement('canvas'); c.width = 132; c.height = 162;
  c.getContext('2d').drawImage(sp.img, 0, -6);
  const url = c.toDataURL(); portraitCache.set(key, url); return url;
}
function bossPortrait(b) {
  const key = 'boss|' + b.name;
  if (portraitCache.has(key)) return portraitCache.get(key);
  const sp = sprite(b.kind, b.tint, b);
  const c = document.createElement('canvas'); c.width = sp.img.width; c.height = sp.img.height;
  c.getContext('2d').drawImage(sp.img, 0, 0);
  const url = c.toDataURL(); portraitCache.set(key, url); return url;
}

// Segmented Sable | Orrin switch shared by several tabs.
function heroSwitch(ui, onChange) {
  const el = h(`<div class="seg"><button data-h="sable">Sable</button><button data-h="orrin">Orrin</button><button data-h="wren">Wren</button></div>`);
  el.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { ui.hero = b.dataset.h; A.play('ui'); onChange(); ui.update(true); }));
  const update = s => el.querySelectorAll('button').forEach(b => { setCls(b, 'on', b.dataset.h === ui.hero); setDis(b, !L.heroActive(s, b.dataset.h)); });
  return { el, update };
}

export class UI {
  constructor(game) {
    this.g = game;
    this.tab = 'upgrades'; this.buyN = 1; this.hero = 'sable'; this.views = {};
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
    if (!L.heroActive(this.s, this.hero)) this.hero = 'sable';
    document.querySelectorAll('#tabs button').forEach(b => setCls(b, 'on', b.dataset.tab === tab));
    const panel = $('panel');
    panel.textContent = '';
    this.views[tab] = this['build_' + tab]();
    panel.appendChild(this.views[tab].el);
    panel.scrollTop = 0;
    this.update(true);
  }

  // ---------- skill bar: every learned active skill ----------
  buildSkillbar() {
    const bar = $('skillbar'); bar.textContent = '';
    this.skillBtns = SKILLS.filter(d => d.active).map(d => {
      const b = h(`<button class="sk ${d.who}"><div class="cdfill"></div><span class="nm">${d.name}</span><span class="au"></span></button>`);
      b.addEventListener('click', () => { const ev = []; if (L.castSkill(this.s, d.id, ev)) this.g.feed(ev); });
      bar.appendChild(b);
      return { d, b, fill: b.querySelector('.cdfill'), au: b.querySelector('.au') };
    });
  }
  updateSkillbar() {
    const s = this.s;
    let any = false;
    for (const k of this.skillBtns) {
      const { d, b, fill, au } = k;
      const shown = s.skills[d.id] > 0 && L.skillUnlocked(s, d.id);
      setCls(b, 'hidden', !shown);
      if (!shown) continue;
      any = true;
      const cd = s.cd[d.id] || 0;
      const pct = Math.round(cd / d.cd * 100) + '%';
      if (fill._h !== pct) { fill._h = pct; fill.style.height = pct; }
      const cost = L.manaCost(s, d.id), autoOn = s.autoOwned[d.id] && s.auto[d.id];
      setCls(b, 'ready', cd <= 0 && s.mana >= cost);
      setCls(b, 'nomana', cd <= 0 && s.mana < cost);
      setText(au, (cd > 0 ? Math.ceil(cd) + 's' : cost + ' mp') + (autoOn ? ' ●' : ''));
      setCls(au, 'on', autoOn);
    }
    setCls($('skillbar'), 'hidden', !any);
    setCls($('manabar'), 'hidden', !any);
    const mm = L.maxMana(s), mw = Math.round(100 * s.mana / mm) + '%';
    if ($('manafill')._w !== mw) { $('manafill')._w = mw; $('manafill').style.width = mw; }
    setText($('manatext'), `Mana ${Math.floor(s.mana)} / ${mm}`);
  }

  // ---------- 5 Hz update ----------
  update(force) {
    if (this.bossSceneStage && this.s.stage !== this.bossSceneStage) this.hideBossScene(); // the fight is over (won, fallen back or left)
    const s = this.s;
    setText($('gold'), fmt(Math.floor(s.gold)));
    setText($('sigils'), s.sigils);
    setText($('embers'), fmt(s.embers));
    setCls($('sigils').parentElement, 'hidden', s.sigils === 0 && !s.vows);
    setCls($('embers').parentElement, 'hidden', !s.embers && !L.vowUnlocked(s));
    setText($('level'), s.level);
    const xpw = Math.round(100 * s.xp / L.xpNeed(s.level)) + '%';
    if ($('xpfill')._w !== xpw) { $('xpfill')._w = xpw; $('xpfill').style.width = xpw; }

    setText($('stageNum'), 'Stage ' + s.stage);
    setText($('place'), L.placeOf(s.stage));
    setDis($('prevStage'), s.stage <= 1);
    setDis($('nextStage'), s.stage >= s.maxStage);
    const pips = $('pips'), boss = L.isBoss(s.stage), key = boss ? 'b' : 'n' + T.killsPerStage;
    if (pips._k !== key) { pips._k = key; pips._n = -1; pips.innerHTML = boss ? '<i class="boss"></i>' : '<i></i>'.repeat(T.killsPerStage); }
    const kills = boss ? 0 : Math.min(s.kills, T.killsPerStage);
    if (pips._n !== kills) { pips._n = kills; [...pips.children].forEach((p, i) => setCls(p, 'on', i < kills)); }

    const foe = $('foe');
    if (s.enemy) { setText($('foeName'), s.enemy.name); setText($('foeHp'), s.enemy.boss ? fmt(Math.max(0, s.enemy.hp)) + ' / ' + fmt(s.enemy.maxHp) : ''); }
    else { setText($('foeName'), ''); setText($('foeHp'), ''); }
    setCls(foe, 'boss', s.enemy && s.enemy.boss);

    const pt = $('pushToggle');
    setText(pt, s.autoAdvance ? 'Pushing ›' : 'Farming ↺');
    setCls(pt, 'farm', !s.autoAdvance);

    const goal = L.nextGoal(s);
    let text = goal.text;
    if (goal.kind === 'info' && goal.boss && this.tipI % 3 === 2) text = TIPS[Math.floor(this.tipI / 3) % TIPS.length];
    setText($('goalText'), text);
    const g = $('goal');
    for (const c of ['likely', 'close', 'notyet', 'act', 'info']) setCls(g, c, goal.kind === c);
    this.goalTab = goal.tab || null;
    setCls($('goalBtn'), 'hidden', !(!s.autoAdvance && s.kills >= T.killsPerStage && s.stage + 1 <= s.maxStage));

    const badge = (tab, on) => setCls(document.querySelector(`#tabs [data-tab="${tab}"] .badge`), 'hidden', !on);
    badge('skills', SKILLS.some(d => L.canLearn(s, d.id)));
    badge('party', SIGIL_USES.some(u => L.canSpendSigil(s, u.id)));
    badge('vow', L.vowUnlocked(s) && L.embersFor(s) >= Math.max(3, s.embers * 0.5));

    this.updateSkillbar();
    const v = this.views[this.tab]; if (v && v.update) v.update(force);
  }

  // ---------- Arms: five upgrades per hero ----------
  build_upgrades() {
    const el = h(`<div><div class="ph"><h2>Arms</h2><div class="seg amt"><button data-n="1">×1</button><button data-n="10">×10</button><button data-n="50">×50</button><button data-n="100">×100</button><button data-n="0">Max</button></div></div>
      <div class="herobar"></div><div class="list"></div>
      <p class="note">Gold buys Arms. Levels from experience make every hero stronger too: +${Math.round((T.levelBonus - 1) * 100)}% damage and health per level. Tap an upgrade's name for all its details.</p></div>`);
    el.querySelectorAll('.amt button').forEach(b => b.addEventListener('click', () => { this.buyN = +b.dataset.n; A.play('ui'); this.update(true); }));
    const hs = heroSwitch(this, () => {}); el.querySelector('.herobar').appendChild(hs.el);
    const lock = h(`<div class="card hidden"><h3></h3><p></p></div>`);
    el.querySelector('.herobar').after(lock);
    const list = el.querySelector('.list');
    const rows = UPGRADES.map(u => {
      const r = h(`<div class="row"><div class="who"></div><div class="mid"><div class="t"><span>${u.name}</span><em></em></div><div class="d"></div></div><button class="buy"><small></small><span></span></button></div>`);
      const btn = r.querySelector('.buy');
      btn.addEventListener('click', () => {
        const s = this.s, hh = this.hero; const n = this.buyN === 0 ? L.maxAffordable(s, hh, u.id) : this.buyN;
        if (n > 0 && L.buy(s, hh, u.id, n)) { A.play('buy'); this.update(true); }
      });
      r.querySelector('.t').addEventListener('click', () => { A.play('ui'); this.showUpgradeInfo(this.hero, u.id); });
      r.querySelector('.d').addEventListener('click', () => { A.play('ui'); this.showUpgradeInfo(this.hero, u.id); });
      list.appendChild(r);
      return { u, r, who: r.querySelector('.who'), lv: r.querySelector('.t em'), d: r.querySelector('.d'), btn, small: btn.querySelector('small'), span: btn.querySelector('span') };
    });
    const update = () => {
      const s = this.s, hh = this.hero, active = L.heroActive(s, hh);
      hs.update(s);
      el.querySelectorAll('.amt button').forEach(b => setCls(b, 'on', +b.dataset.n === this.buyN));
      setCls(lock, 'hidden', active); setCls(list, 'hidden', !active);
      if (!active) { setText(lock.querySelector('h3'), HNAME[hh] + ' has not joined yet'); setText(lock.querySelector('p'), JOIN[hh]); }
      if (!active) return;
      for (const x of rows) {
        const { u } = x, lvl = s.up[hh][u.id];
        x.who.className = 'who ' + hh;
        setText(x.lv, 'Lv ' + lvl + (u.max ? ' / ' + u.max : ''));
        let n = this.buyN === 0 ? Math.max(1, L.maxAffordable(s, hh, u.id)) : this.buyN;
        if (u.max) n = Math.min(n, u.max - lvl);
        const maxed = u.max && lvl >= u.max, locked = L.upgradeLocked(s, hh, u.id);
        // follow-up upgrades stay hidden until the upgrade before them is maxed;
        // stage-gated ones show what opens them
        const byStage = L.stageLocked(s, u.id) && (!u.needs || (!L.upgradeLocked(s, hh, u.needs) && s.up[hh][u.needs] >= L.upgDef(u.needs).max));
        setCls(x.r, 'hidden', locked && !byStage);
        setCls(x.r, 'locked', byStage);
        if (byStage) { setText(x.d, `Opens at stage ${u.fromStage}. ${u.desc}`); setText(x.small, 'LOCKED'); setText(x.span, '-'); setDis(x.btn, true); }
        if (locked) continue;
        const cost = maxed ? 0 : L.bulkCost(hh, u.id, lvl, n);
        setText(x.d, maxed ? describe(s, hh, u.id, lvl) : describe(s, hh, u.id, lvl, lvl + n));
        setText(x.small, maxed ? 'MAX' : '+' + n);
        setText(x.span, maxed ? '-' : fmt(cost));
        setDis(x.btn, maxed || cost > s.gold);
      }
    };
    return { el, update };
  }

  // ---------- Skills: ten per hero ----------
  build_skills() {
    const el = h(`<div><div class="ph"><h2>Skills</h2><small class="pts"></small></div><div class="herobar"></div><div class="list"></div>
      <p class="note">Every level gives a skill point. Rank 1 of a skill costs 1 point, rank 2 costs 2, and so on up to rank 5. New skills unlock as you reach new stages. Active skills cost mana. Buy auto-cast for a skill once and it casts itself, even after a Vow (shown by a green dot on its button). Tap a skill's name for every rank and its details.</p></div>`);
    const hs = heroSwitch(this, () => {}); el.querySelector('.herobar').appendChild(hs.el);
    const list = el.querySelector('.list');
    const rows = SKILLS.map(d => {
      const r = h(`<div class="row skill" data-who="${d.who}"><div class="who ${d.who}"></div><div class="mid"><div class="t"><span>${d.name}</span><em></em></div><div class="d"></div>${d.active ? '<div class="toggle mini"><span class="al">Auto-cast</span><button class="sw"></button><button class="plain buyauto"></button></div>' : ''}</div><button class="buy pt"><small>LEARN</small><span></span></button></div>`);
      const btn = r.querySelector('.buy'), sw = r.querySelector('.sw'), ba = r.querySelector('.buyauto');
      btn.addEventListener('click', () => { if (L.learn(this.s, d.id)) { A.play('level'); this.update(true); } });
      if (ba) ba.addEventListener('click', () => { if (L.buyAuto(this.s, d.id)) { A.play('buy'); this.update(true); } });
      if (sw) sw.addEventListener('click', () => { this.s.auto[d.id] = !this.s.auto[d.id]; A.play('ui'); this.update(true); });
      r.querySelector('.t').addEventListener('click', () => { A.play('ui'); this.showSkillInfo(d.id); });
      r.querySelector('.d').addEventListener('click', () => { A.play('ui'); this.showSkillInfo(d.id); });
      list.appendChild(r);
      return { d, r, lv: r.querySelector('.t em'), dd: r.querySelector('.d'), btn, sw, ba };
    });
    const update = () => {
      const s = this.s;
      hs.update(s);
      setText(el.querySelector('.pts'), s.skillPoints + ' point' + (s.skillPoints === 1 ? '' : 's'));
      for (const x of rows) {
        const { d } = x, r = s.skills[d.id], open = L.skillUnlocked(s, d.id);
        setCls(x.r, 'hidden', d.who !== this.hero);
        if (d.who !== this.hero) continue;
        setCls(x.r, 'locked', !open);
        setText(x.lv, (d.active ? 'active · ' : 'passive · ') + `${r}/${d.max}`);
        let desc;
        if (!open) desc = !L.heroActive(s, d.who) ? `${JOIN[d.who]} Then reach stage ${d.unlock}.` : `Unlocks at stage ${d.unlock}.`;
        else if (r === 0) desc = d.desc(1);
        else if (r < d.max) desc = d.desc(r) + ' Next rank: ' + d.desc(r + 1);
        else desc = d.desc(r);
        if (open && d.active) desc += ` Costs ${d.mana}% of your mana. Cooldown ${d.cd}s.` + (CAST_NEEDS[d.id] !== 'nothing extra' ? ` Needs ${CAST_NEEDS[d.id]}.` : '') + ` Auto-cast: ${AUTO_WHEN[d.id]}.`;
        setText(x.dd, desc);
        setText(x.btn.querySelector('small'), !open ? 'LOCKED' : r >= d.max ? 'MAX' : 'LEARN');
        { const c = L.nextSkillCost(s, d.id); setText(x.btn.querySelector('span'), r >= d.max ? '' : c + (c === 1 ? ' pt' : ' pts')); }
        setDis(x.btn, !L.canLearn(s, d.id));
        if (x.sw) {
          const owned = !!s.autoOwned[d.id];
          setCls(x.sw.parentElement, 'hidden', r === 0);
          setCls(x.sw, 'hidden', !owned); setCls(x.ba, 'hidden', owned);
          setCls(x.sw, 'on', s.auto[d.id]);
          if (!owned) { setText(x.ba, 'Buy auto-cast · ' + fmt(L.autoCost(d.id)) + ' gold'); setDis(x.ba, !L.canBuyAuto(s, d.id)); }
        }
      }
    };
    return { el, update };
  }

  // ---------- Party: heroes, Sigil gifts, skins ----------
  build_party() {
    const el = h(`<div>
      <div class="card"><h3>Sable</h3><p>The last blade of the Quiet Hand. Quick, quiet, out of patience.</p><div class="stats sable"></div></div>
      <div class="card"><h3>Brother Orrin</h3><p class="op"></p><div class="stats orrin"></div></div>
      <div class="card"><h3>Wren</h3><p class="wp"></p><div class="stats wren"></div></div>
      <div class="ph"><h2>Sigil gifts</h2><small class="sg"></small></div><div class="list gifts"></div>
      <p class="note">Sigils come only from taking the Vow of Ash: one for every ${T.sigilEvery} stages you reached. Each rank of a gift costs one Sigil more than the last.</p>
      <div class="ph"><h2>Skins</h2><small class="sk2"></small></div><div class="skins"></div>
      <p class="note">Skins are unlocked by taking the Vow, and one set by the hardest deed of all. They change only how the heroes look.</p></div>`);
    const list = el.querySelector('.gifts');
    const rows = SIGIL_USES.map(u => {
      const r = h(`<div class="row"><div class="who"></div><div class="mid"><div class="t"><span>${u.name}</span><em></em></div><div class="d"></div></div><button class="buy pt"><small>RANK UP</small><span></span></button></div>`);
      const btn = r.querySelector('.buy');
      btn.addEventListener('click', () => { if (L.spendSigil(this.s, u.id)) { A.play('deed'); this.update(true); } });
      list.appendChild(r);
      return { u, r, btn, lv: r.querySelector('.t em'), d: r.querySelector('.d'), small: btn.querySelector('small'), span: btn.querySelector('span') };
    });
    const skinBox = el.querySelector('.skins');
    const skins = SKINS.map(k => {
      const b = h(`<button class="skin"><img alt=""><span class="nm">${k.name}</span><span class="req"></span></button>`);
      b.querySelector('img').src = portrait(k.who, k.map);
      b.addEventListener('click', () => { if (L.setSkin(this.s, k.id)) { A.play('ui'); this.update(true); } });
      skinBox.appendChild(b);
      return { k, b, req: b.querySelector('.req') };
    });
    const update = () => {
      const s = this.s;
      const stat = (hh) => statHtml([['Damage', fmt(L.heroDps(s, hh)) + '/s'], ['Health', fmt(L.maxHp(s, hh))], ['Regen', fmt(L.regenPerSec(s, hh)) + '/s'],
        ['Crit', Math.round(L.critChance(s, hh) * 100) + '% · ' + Math.round(L.critMult(s, hh) * 100) + '%'], ['Resilience', Math.round(L.resist(s, hh) * 100) + '%'], ['Block', Math.round(L.blockChance(s, hh) * 100) + '%']]);
      el.querySelector('.stats.sable').innerHTML = stat('sable') + (L.tapAllowed(s) ? statHtml([['Tap', fmt(L.tapDmg(s))]]) : '');
      setText(el.querySelector('.op'), s.orrin ? 'Defrocked bone-surgeon. Heals, revives and swings a mallet. Sings, sadly.' : 'Locked in the stocks for "unlicensed mercy". ' + JOIN.orrin);
      el.querySelector('.stats.orrin').innerHTML = s.orrin ? stat('orrin') : '';
      setText(el.querySelector('.wp'), s.wren ? 'Canal scavenger and crossbow thief. Light hits, heavy pockets: her skills bring in gold and experience.' : 'Somewhere on the Tallow Wharf. ' + JOIN.wren);
      el.querySelector('.stats.wren').innerHTML = s.wren ? stat('wren') + statHtml([['Gold bonus', '+' + Math.round((L.goldMult(s) - 1) * 100) + '%'], ['Exp bonus', '+' + Math.round((L.xpMult(s) - 1) * 100) + '%']]) : '';
      setText(el.querySelector('.sg'), s.sigils + ' Sigil' + (s.sigils === 1 ? '' : 's'));
      for (const x of rows) {
        const r = s.perks[x.u.id] || 0, maxed = r >= SIGIL_MAX_RANK;
        setText(x.lv, `${r}/${SIGIL_MAX_RANK}`);
        setText(x.d, r === 0 ? x.u.desc(1) : maxed ? x.u.desc(r) : x.u.desc(r) + ' Next: ' + x.u.desc(r + 1));
        setText(x.small, maxed ? 'MAX' : 'RANK UP');
        setText(x.span, maxed ? '-' : L.sigilCost(s, x.u.id) + ' sigil' + (L.sigilCost(s, x.u.id) > 1 ? 's' : ''));
        setDis(x.btn, !L.canSpendSigil(s, x.u.id));
      }
      let open = 0;
      for (const x of skins) {
        const ok = L.skinUnlocked(s, x.k.id); if (ok) open++;
        setCls(x.b, 'locked', !ok);
        setCls(x.b, 'on', s.skin[x.k.who] === x.k.id);
        setCls(x.b, 'hidden', !L.heroActive(s, x.k.who));
        setText(x.req, ok ? (s.skin[x.k.who] === x.k.id ? 'wearing' : HNAME[x.k.who]) : x.k.deed ? 'deed: ' + DEEDS.find(d => d.id === x.k.deed).name : `after ${x.k.vows} vow${x.k.vows > 1 ? 's' : ''}`);
      }
      setText(el.querySelector('.sk2'), `${open} / ${SKINS.length}`);
    };
    return { el, update };
  }

  build_vow() {
    const el = h(`<div>
      <div class="card locked-card"><h3>The Vow of Ash</h3><p>Defeat <b>${L.bossOf(T.vowUnlockBoss).name}</b> at stage ${T.vowUnlockBoss} to learn the Vow.</p>
        <p>Taking the Vow sends you back to stage 1 in exchange for Embers and Sigils. Each Ember gives <b>+${T.emberDmg * 100}% damage</b> and <b>+${T.emberGold * 100}% gold</b>, forever. Sigils buy gifts in the Party tab. Your first Vow also unlocks skins.</p></div>
      <div class="card open-card"><h3>The Vow of Ash</h3>
        <div class="stats vs"></div>
        <p><b>You lose:</b> stage, gold and all Arms upgrades.</p>
        <p><b>You keep:</b> level, skills, Sigil gifts, skins, your companions, deeds, the Bestiary and all Embers.</p>
        <p class="when"></p>
        <button class="big" id="vowBtn"><div class="hold"></div><span>Hold to take the Vow</span></button>
      </div></div>`);
    holdButton(el.querySelector('#vowBtn'), 1400, () => {
      const g = L.takeVow(this.s);
      if (g) { A.play('boss'); this.g.toast(`You took the Vow. +${g.embers} Embers, +${g.sigils} Sigil${g.sigils > 1 ? 's' : ''}.`); if (this.s.vows === 1) this.g.toast('Skins unlocked (Party tab).'); this.g.renderer.addShake(0.5); this.update(true); }
    });
    const update = () => {
      const s = this.s, open = L.vowUnlocked(s);
      setCls(el.querySelector('.locked-card'), 'hidden', open);
      setCls(el.querySelector('.open-card'), 'hidden', !open);
      if (!open) return;
      const gain = L.embersFor(s), sig = L.sigilsFor(s);
      el.querySelector('.vs').innerHTML = statHtml([['Embers now', fmt(s.embers)], ['Embers gained', '+' + fmt(gain)], ['Sigils gained', '+' + sig],
        ['Damage bonus', '+' + Math.round(s.embers * T.emberDmg * 100) + '% → +' + Math.round((s.embers + gain) * T.emberDmg * 100) + '%'], ['Best stage this run', s.maxStage], ['Vows taken', s.vows]]);
      setText(el.querySelector('.when'), gain <= 0 ? 'Reach past stage 12 this run to earn Embers.' : gain >= Math.max(3, s.embers * 0.5) ? 'A good moment: this Vow would make you much stronger.' : 'You can, but going a few stages further first earns more.');
      setDis(el.querySelector('#vowBtn'), gain <= 0);
    };
    return { el, update };
  }

  build_deeds() {
    const el = h(`<div><div class="ph"><h2>Deeds</h2><small class="cnt"></small></div><div class="list"></div><p class="note">Every deed gives a permanent bonus. None of them are hidden.</p>
      <div class="ph"><h2>Bestiary</h2><small class="bc"></small></div><div class="beasts"></div><p class="note">Every boss you face is written down here, with the story of how they came to serve the Synod.</p></div>`);
    const beastBox = el.querySelector('.beasts');
    const beasts = Object.entries(BOSSES).map(([st, b]) => {
      const r = h(`<div class="beast"><div class="pic"><img alt=""></div><div class="mid"><div class="t"></div><div class="where"></div><p class="lore"></p></div></div>`);
      beastBox.appendChild(r);
      return { st: +st, b, r, open: false };
    });
    const list = el.querySelector('.list');
    const rows = DEEDS.map(d => {
      const r = h(`<div class="row deed${d.ultimate ? ' ultimate' : ''}"><div class="mid"><div class="t">${d.name}</div><div class="d"></div><div class="bar"><i></i></div></div></div>`);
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
      let met = 0, shownLocked = 0;
      for (const x of beasts) {
        const seen = !!s.seen['boss' + x.st]; if (seen) met++;
        const show = seen || shownLocked++ < 1;
        setCls(x.r, 'hidden', !show);
        setCls(x.r, 'locked', !seen);
        if (seen && !x.open) {
          x.open = true;
          x.r.querySelector('img').src = bossPortrait(x.b);
          x.r.querySelector('.t').textContent = x.b.name;
          x.r.querySelector('.where').textContent = `Stage ${x.st} · ${L.placeOf(x.st)}` + (s.bossesBeaten[x.st] ? ' · defeated' : '');
          x.r.querySelector('.lore').textContent = x.b.lore;
        } else if (seen) setText(x.r.querySelector('.where'), `Stage ${x.st} · ${L.placeOf(x.st)}` + (s.bossesBeaten[x.st] ? ' · defeated' : ''));
        else { setText(x.r.querySelector('.t'), 'Unknown'); setText(x.r.querySelector('.where'), `Waits at stage ${x.st} · ${L.placeOf(x.st)}`); setText(x.r.querySelector('.lore'), 'Reach this boss to learn its story.'); }
      }
      setText(el.querySelector('.bc'), `${met} / ${beasts.length}`);
    };
    return { el, update };
  }

  build_settings() {
    const el = h(`<div>
      <div class="ph"><h2>Camp</h2><small class="saved"></small></div>
      <div class="toggle" data-k="sound"><div>Sound<small>Switch off to silence all sound.</small></div><button class="sw"></button></div>
      ${SOUNDTRACK ? '<label class="slider"><span>Music</span><input type="range" min="0" max="100" step="5" data-k="music"><b></b></label>' : ''}
      <label class="slider"><span>Effects</span><input type="range" min="0" max="100" step="5" data-k="sfx"><b></b></label>
      <div class="toggle" data-k="shake"><div>Screen shake</div><button class="sw"></button></div>
      <div class="toggle" data-k="tapping"><div>Tapping<small>Tap the fight to help strike, on stages 1 to ${T.tapUntilStage} only. Switch off to hide it.</small></div><button class="sw"></button></div>
      <div class="toggle" data-k="holdTap"><div>Hold to keep striking<small>Keep your thumb on the fight to strike ${T.holdTapRate} times a second.</small></div><button class="sw"></button></div>
      <div class="toggle" data-k="autoChallenge"><div>Auto-challenge bosses<small>After a fall, walk back to the boss once the fight looks winnable.</small></div><button class="sw"></button></div>
      <div class="card"><h3>Play time</h3><div class="stats ptime"></div></div>
      <div class="card"><h3>Your save</h3>
        <p>Saved on this phone every few seconds, with three rolling backups. iPhone can wipe web app data that goes unused for weeks, so copy a backup code into Notes now and then.</p>
        <div class="btnrow"><button class="plain" id="copyCode">Copy backup code</button><button class="plain" id="dlCode">Save as file</button></div>
        <textarea id="codeBox" placeholder="Paste a backup code here to load it"></textarea>
        <button class="big" id="loadCode" style="margin-top:8px"><div class="hold"></div><span>Hold to load this code</span></button>
        <p class="msg"></p>
      </div>
      <div class="card"><h3>Start over</h3><p>Erases everything, backups too. Copy your code first if you might want it back.</p>
        <button class="big" id="wipe"><div class="hold"></div><span>Hold 3 seconds to erase</span></button></div>
      ${SOUNDTRACK ? `<div class="card credits"><h3>Music</h3><p>Music the game doesn't make itself as it plays:</p>${CREDITS.map(c => `<p class="credit">${c}</p>`).join('')}</div>` : ''}
      <p class="note">Ashveil 1.17 · an original game made for henk.</p>
    </div>`);
    el.querySelectorAll('.toggle').forEach(t => t.querySelector('.sw').addEventListener('click', () => {
      const k = t.dataset.k, st = this.s;
      if (k === 'autoChallenge') st.autoChallenge = !st.autoChallenge; else st.settings[k] = !st.settings[k];
      this.g.applySettings(); A.play('ui'); this.update(true);
    }));
    el.querySelectorAll('.slider input').forEach(r => r.addEventListener('input', () => {
      this.s.settings[r.dataset.k] = +r.value; this.g.applySettings(); r.nextElementSibling.textContent = r.value;
    }));
    el.querySelectorAll('.slider input').forEach(r => r.addEventListener('change', () => A.play('ui')));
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
      el.querySelectorAll('.slider input').forEach(r => { if (document.activeElement !== r && +r.value !== st.settings[r.dataset.k]) { r.value = st.settings[r.dataset.k]; r.nextElementSibling.textContent = r.value; } });
      const ps = st.stats, since = (Date.now() - (st.created || Date.now())) / 1000;
      el.querySelector('.ptime').innerHTML = statHtml([['Played', fmtTime(ps.activeTime)], ['Idle away', fmtTime(ps.awayTime)],
        ['Total', fmtTime(ps.activeTime + ps.awayTime)], ['This oath', fmtTime(ps.runTime)], ['Began', fmtTime(since) + ' ago']]);
      setText(el.querySelector('.saved'), 'saved ' + fmtTime(Math.max(0, (Date.now() - st.savedAt) / 1000)) + ' ago');
    };
    return { el, update };
  }

  // ---------- sheets ----------
  showStory(key) {
    const st = STORY[key]; if (!st) return false;
    const body = $('modalBody');
    body.innerHTML = `<div class="kicker">${storyKicker(key, this.s)}</div><h2>${st.title}</h2>` +
      st.lines.map(([who, text]) => who ? `<div class="line"><span class="sp ${spClass(who)}">${who}</span>${esc(text)}</div>` : `<div class="line narr">${esc(text)}</div>`).join('');
    setText($('modalNext'), 'Continue');
    $('modal').classList.remove('hidden');
    return true;
  }
  // Boss scenes play over the top of the panel while the fight starts (henk, 1.17)
  showBossScene(key) {
    const st = STORY[key]; if (!st) return false;
    const el = $('bossScene');
    el.querySelector('.bsBody').innerHTML = `<div class="kicker">${storyKicker(key, this.s)}</div><h2>${st.title}</h2>` +
      st.lines.map(([who, text]) => who ? `<div class="line"><span class="sp ${spClass(who)}">${who}</span>${esc(text)}</div>` : `<div class="line narr">${esc(text)}</div>`).join('');
    el.scrollTop = 0; el.classList.remove('hidden');
    this.bossSceneStage = +key.slice(4);
    if (!el._wired) { el._wired = true; el.querySelector('.x').addEventListener('click', () => { A.play('ui'); this.hideBossScene(); }); }
    return true;
  }
  hideBossScene() { $('bossScene').classList.add('hidden'); this.bossSceneStage = 0; }
  showAway(r) {
    const body = $('modalBody');
    body.innerHTML = `<div class="kicker">While you were away</div><h2>${fmtTime(r.seconds)} passed in ${esc(L.placeOf(r.stageTo))}</h2>
      <dl class="away"><dt>Gold</dt><dd>+${fmt(r.gold)}</dd><dt>Foes slain</dt><dd>${fmt(r.kills)}</dd><dt>Levels</dt><dd>+${r.levels}</dd>
      <dt>Stage</dt><dd>${r.stageFrom} → ${r.stageTo}</dd>${r.falls ? `<dt>Falls</dt><dd>${r.falls}</dd>` : ''}</dl>
      <p class="note">Worked out with the same rules as live play. Nothing was lost.</p>`;
    setText($('modalNext'), 'Back to the fight');
    $('modal').classList.remove('hidden');
  }
  showInfo(kicker, title, intro, pairs, notes = []) {
    const body = $('modalBody');
    body.innerHTML = `<div class="kicker">${esc(kicker)}</div><h2>${esc(title)}</h2><p class="info-intro">${esc(intro)}</p>
      <dl class="away info">${pairs.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(String(v))}</dd>`).join('')}</dl>` +
      notes.map(n => `<p class="note">${esc(n)}</p>`).join('');
    setText($('modalNext'), 'Close');
    $('modal').classList.remove('hidden');
  }
  showUpgradeInfo(hh, id) {
    const s = this.s, u = UPGRADES.find(x => x.id === id), lvl = s.up[hh][id], maxed = u.max && lvl >= u.max;
    const H = HEROES[hh], pct = g => '+' + Math.round((g - 1) * 1000) / 10 + '%';
    const pairs = [['Hero', HNAME[hh]], ['Level', lvl + (u.max ? ' of ' + u.max : ' (no limit)')], ['Now', describe(s, hh, id, lvl)]];
    if (!maxed) pairs.push(['Next level', describe(s, hh, id, lvl + 1)], ['Next level costs', fmt(L.costOf(hh, id, lvl + 1)) + ' gold'], ['Each level costs', pct(u.growth) + ' more than the last']);
    if (u.max && !maxed) pairs.push(['At max level', describe(s, hh, id, u.max)], ['Cost to max', fmt(L.bulkCost(hh, id, lvl, u.max - lvl)) + ' gold']);
    if (u.fromStage) pairs.push(['Opens at', 'stage ' + u.fromStage]);
    if (u.needs) pairs.push(['Appears when', UPGRADES.find(x => x.id === u.needs).name + ' is maxed']);
    const lv = T.levelBonus, hl = Math.round((lv - 1) * 100);
    const notes = {
      dmg: [`Each level adds ${H.dmg} base damage per second for ${HNAME[hh]}. Every ${25} levels the total jumps ×${T.milestoneMult} (next jump at level ${Math.floor(lvl / 25) * 25 + 25}).`, `Also raised by hero level (+${hl}% per level), Embers, deeds, Sigil gifts and some skills.`],
      hp: [`Each level adds 9% health, compounding. Base health is ${H.hp}.`, `Also raised by hero level (+${hl}% per level), deeds and Sigil gifts. Every enemy blow hits each standing hero, so every hero needs their own health.`],
      rgn: [`A fixed amount of health healed every second, in and out of fights. ${HNAME[hh]} starts at ${H.regen}/s; each level adds ${Math.round((T.regenGrowth - 1) * 100)}%, compounding.`, `Also raised by hero level (+${hl}% per level) and Orrin's Bonesetter (+10% per rank).`],
      cc: [`Crits start at ${Math.round(T.baseCrit * 100)}% chance. Each level adds 1%, up to ${Math.round(T.critChanceCap * 100)}%.`, 'When maxed, Killing Blow appears.'],
      kb: ['Each level gives 1% of crits a chance to become a Killing Blow (shown as !! in red), which deals twice the crit damage. Up to 25%.'],
      cd: [`Crits start at ${Math.round(T.baseCritMult * 100)}% of a normal hit. Each level adds 5%, up to ${Math.round(T.critMultCap * 100)}%.`, 'When maxed, Sunder appears.'],
      sun: [`Every crit by this hero adds one Sunder stack to the enemy, up to ${L.SUNDER_STACKS}. Each stack makes the enemy take more damage from the whole party. Stacks reset with each new enemy.`],
      res: ['Removes a share of every blow. Each level helps a little less than the last, up to 50%.', 'When maxed, Block appears.'],
      blk: ['Each level adds 1% chance to stop a blow completely, up to 30%. Checked before Resilience.'],
    }[id] || [];
    this.showInfo('Arms · ' + HNAME[hh], u.name, u.desc, pairs, notes);
  }
  showSkillInfo(id) {
    const s = this.s, d = SKILLS.find(x => x.id === id), r = s.skills[id], open = L.skillUnlocked(s, id);
    const pairs = [['Hero', HNAME[d.who]], ['Type', d.active ? 'active (tap to cast)' : 'passive (always on)'], ['Unlocks at', 'stage ' + d.unlock], ['Rank', r + ' of ' + d.max]];
    for (let k = 1; k <= d.max; k++) pairs.push([`Rank ${k}${k === r ? ' (now)' : ''}`, d.desc(k)]);
    if (r < d.max) { const c = L.nextSkillCost(s, id); pairs.push(['Next rank costs', c + (c === 1 ? ' skill point' : ' skill points')]); }
    if (d.active) {
      pairs.push(['Mana', d.mana + '% of max mana'], ['Cooldown', d.cd + 's']);
      pairs.push(['Auto-cast', s.autoOwned[id] ? (s.auto[id] ? 'owned, on' : 'owned, off') : 'buy once for ' + fmt(L.autoCost(id)) + ' gold']);
    }
    const reqs = [`reach stage ${d.unlock}`];
    if (d.who !== 'sable') reqs.unshift(`${HNAME[d.who]} in the party`);
    reqs.push('at least rank 1');
    if (d.active) reqs.push(`${d.mana}% of max mana`, 'cooldown finished', `${HNAME[d.who]} standing`, 'party not recovering from a fall', CAST_NEEDS[id] === 'nothing extra' ? '' : CAST_NEEDS[id]);
    pairs.push(['Needs', reqs.filter(Boolean).join(', ')]);
    if (d.active) pairs.push(['Auto-cast fires', 'during a fight, ' + AUTO_WHEN[id]]);
    const notes = [];
    if (SKILL_HOW[id]) notes.push(SKILL_HOW[id]);
    if (d.active) notes.push('Mana refills ' + Math.round(T.manaRegenPct * 100) + '% of max every second.', RESERVE_NOTE);
    if (!open) notes.push(L.heroActive(s, d.who) ? `Unlocks at stage ${d.unlock}.` : `${JOIN[d.who]} Then reach stage ${d.unlock}.`);
    this.showInfo('Skill · ' + HNAME[d.who], d.name, d.desc(Math.max(1, r)), pairs, notes);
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

function describe(s, hh, id, lvl, next) {
  const v = (l) => {
    switch (id) {
      case 'dmg': return fmt(L.upgradeValue(hh, 'dmg', l) * L.partyDmgMult(s)) + '/s';
      case 'hp': return fmt(L.upgradeValue(hh, 'hp', l) * L.hpMult(s)) + ' health';
      case 'rgn': return fmt(L.regenAt(s, hh, l)) + ' health/s';
      case 'cc': return Math.round(L.upgradeValue(hh, 'cc', l) * 100) + '% crit';
      case 'cd': return Math.round(L.upgradeValue(hh, 'cd', l) * 100) + '% crit hits';
      case 'res': return Math.round(L.upgradeValue(hh, 'res', l) * 100) + '% less damage';
      case 'blk': return Math.round(L.upgradeValue(hh, 'blk', l) * 100) + '% block';
      case 'kb': return Math.round(L.upgradeValue(hh, 'kb', l) * 100) + '% of crits';
      case 'sun': return '+' + (L.upgradeValue(hh, 'sun', l) * 100).toFixed(1) + '% per stack (max +' + Math.round(L.upgradeValue(hh, 'sun', l) * L.SUNDER_STACKS * 100) + '%)';
    }
  };
  return next === undefined ? v(lvl) : `${v(lvl)} → ${v(next)}`;
}
// What each skill does in detail, beyond its one-line description.
const SKILL_HOW = {
  shadowstep: "Deals Sable's damage per second times the seconds shown, in one hit.",
  fangs: 'Each of Sable\'s strikes rolls for it. The second hit deals the same damage as the first, crit included.',
  veil: 'Every blow on the party is avoided while it lasts.',
  bleed: "Multiplies Sable's own damage only.",
  mark: 'The marked enemy takes the bonus from every hero.',
  ghost: 'Each blow aimed at Sable has this chance to miss her.',
  flurry: "Sable's swing time is halved while it lasts.",
  assassin: "Raises the whole party's damage against bosses.",
  pickpocket: 'Multiplies all gold from kills.',
  blossom: "Deals Sable's damage per second times the seconds shown, as a guaranteed crit.",
  mend: 'Heals every hero by that share of their own max health.',
  tonic: "Raises the whole party's damage.",
  bonesetter: 'Shortens the time a fallen hero stays down, and raises all healing and regen.',
  salts: 'Only castable when a hero is down.',
  faith: 'Removes that share of every blow on every hero, on top of Resilience.',
  bloodlet: 'Multiplies Orrin\'s damage while it lasts.',
  sermon: 'Multiplies all experience.',
  plague: 'Every enemy, including bosses, hits for that much less.',
  sanctuary: 'Halves every blow on the party while it lasts.',
  miracle: 'Works once per boss fight, the first time a hero would fall.',
  dice: 'Multiplies all gold from kills.',
  keen: 'Multiplies all experience from kills.',
  volley: "Deals Wren's damage per second times the seconds shown, in one hit.",
  robber: 'Raises gold from bosses, including bosses you farm.',
  fence: 'Every kill while it lasts gives double gold.',
  lore: 'Raises experience from bosses, including bosses you farm.',
  count: 'Gives the gold of that many normal kills on your current stage at once.',
  tithe: "Raises the whole party's damage and all gold.",
  scholar: 'Raises the Embers from each Vow (the Vow opens after stage 200).',
  windfall: 'Counts kills, not time: the next kills pay triple gold and experience.',
};
// When an active skill can be cast at all, and when auto-cast fires it.
const CAST_NEEDS = {
  shadowstep: 'an enemy in the fight', blossom: 'an enemy in the fight', mark: 'an enemy in the fight', flurry: 'an enemy in the fight',
  bloodlet: 'an enemy in the fight', volley: 'an enemy in the fight', mend: 'a hero missing health', salts: 'a fallen hero',
  veil: 'nothing extra', sanctuary: 'nothing extra', fence: 'nothing extra', count: 'nothing extra', windfall: 'nothing extra',
};
const AUTO_WHEN = {
  salts: 'as soon as a hero falls',
  mend: 'when the party drops below 55% health',
  veil: 'when no Veil or Sanctuary is up and the party is below 45% health (below 80% in a boss fight)',
  sanctuary: 'when no Veil or Sanctuary is up and the party is below 60% health, or in any boss fight',
  mark: 'against a boss, or an enemy above 60% health',
  flurry: 'against a boss, or an enemy above 60% health',
  bloodlet: 'against a boss, or an enemy above 60% health',
  blossom: 'in boss fights only',
  shadowstep: 'whenever it is ready', volley: 'whenever it is ready', count: 'whenever it is ready',
  fence: 'when Fence the Goods is not already running',
  windfall: 'when no Windfall is still counting down',
};
const RESERVE_NOTE = 'If any healing or defence skill is on auto-cast, attack and gold skills only auto-cast while 30% of max mana stays in reserve for them.';
function statHtml(pairs) { return pairs.map(([k, v]) => `<div>${k} <b>${v}</b></div>`).join(''); }
function deedGoalText(d) {
  if (d.goalText) return d.goalText;
  const n = fmt(d.goal);
  return { kills: `Slay ${n} foes`, bossKills: d.goal === 1 ? 'Defeat a boss' : `Defeat ${n} bosses`, falls: 'Fall in battle once',
    bladeLvl: `Sable's Damage to level ${n}`, healed: `Heal ${n} health`, awayReturns: 'Come back after time away', vows: 'Take the Vow of Ash', chapters: `Finish Chapter ${CH_WORD[d.goal]}: ${(CHAPTERS[d.goal - 1] || {}).name}` }[d.stat] || '';
}
// The small line above a story sheet: which chapter it belongs to (1.17: it always said Chapter One)
const CH_WORD = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];
const STORY_STAGE = { orrin: 6, orrinJoined: 10, ending: 25, wrenJoined: 30, finale: 200, vow: 200 };
function storyKicker(key, s) {
  if (key === 'rework' || key.startsWith('rebalance')) return 'Update';
  let m;
  if ((m = /^ch(\d)(end)?$/.exec(key))) return `Chapter ${CH_WORD[+m[1]]}${m[2] ? ' · End' : ''}`;
  const st = (m = /^boss(\d+)$/.exec(key)) ? +m[1] : STORY_STAGE[key] ?? s.stage;
  const ch = L.chapterOf(st);
  if (!ch) return 'The Endless Night';
  return `Chapter ${CH_WORD[ch.n]}${key === 'ending' || key === 'finale' ? ' · End' : m ? ' · Stage ' + st : ''}`;
}
function spClass(who) { return who === 'Orrin' ? 'orrin' : who === 'Wren' ? 'wren' : who === 'Sable' ? '' : 'foe'; }
function esc(t) { return t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }
