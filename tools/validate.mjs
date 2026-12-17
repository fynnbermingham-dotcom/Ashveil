// Checks that the world data is complete: run `node tools/validate.mjs` after editing js/world.js.
import { BANDS, BOSSES, STORY, CHAPTERS, SKILLS, TUNE as T } from '../js/data.js';
import { TINTS, SPRITE_KINDS, ACCESSORIES } from '../js/art.js';
import { THEMES } from '../js/scenery.js';
const kinds = SPRITE_KINDS(), accs = ACCESSORIES(), errs = [];
const look = (where, kind, tint) => {
  if (!kinds.includes(kind)) errs.push(`${where}: unknown sprite kind ${kind}`);
  if (!TINTS[tint]) errs.push(`${where}: unknown tint ${tint}`);
};
for (let st = 1; st <= T.chapterEnd; st++) {
  const b = BANDS[Math.floor((st - 1) / T.bossEvery)];
  if (!b || st < b.from || st > b.from + 4) errs.push(`stage ${st}: no zone`);
  if (st % T.bossEvery === 0) {
    const boss = BOSSES[st];
    if (!boss) { errs.push(`stage ${st}: no boss`); continue; }
    look(`boss ${st}`, boss.kind, boss.tint);
    if (boss.acc && !accs.includes(boss.acc)) errs.push(`boss ${st}: unknown accessory ${boss.acc}`);
    if (!boss.lore || boss.lore.length < 60) errs.push(`boss ${st}: backstory missing or short`);
    if (!STORY['boss' + st]) errs.push(`boss ${st}: no story scene`);
  }
}
for (const b of BANDS) {
  if (!THEMES[b.theme]) errs.push(`${b.place}: unknown theme ${b.theme}`);
  for (const f of b.foes) look(`${b.place} / ${f.name}`, f.kind, f.tint);
}
for (const c of CHAPTERS) {
  const key = c.n === 1 ? 'ending' : c.n === CHAPTERS.length ? 'finale' : `ch${c.n}end`;
  if (!STORY[key]) errs.push(`chapter ${c.n}: no end scene ${key}`);
  if (c.n > 1 && !STORY['ch' + c.n]) errs.push(`chapter ${c.n}: no opening scene`);
}
for (const k of ['orrin', 'orrinJoined', 'wrenJoined', 'intro', 'vow']) if (!STORY[k]) errs.push(`story ${k} missing`);
for (const h of ['sable', 'orrin', 'wren']) {
  const n = SKILLS.filter(d => d.who === h).length;
  if (n !== 10) errs.push(`${h}: ${n} skills, want 10`);
}
if (CHAPTERS[CHAPTERS.length - 1].to !== T.chapterEnd) errs.push('last chapter does not end at chapterEnd');
console.log(errs.length ? errs.join('\n') : `ok: ${BANDS.length} zones, ${Object.keys(BOSSES).length} bosses, ${Object.keys(THEMES).length} themes, ${CHAPTERS.length} chapters`);
process.exit(errs.length ? 1 : 0);
