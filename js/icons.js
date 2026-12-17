// 9x9 pixel icons for the HTML interface, drawn once into data URLs.
import { PAL } from './art.js';

const EXTRA = { p: '#8f78c0', P: '#d9cbf0' };
const ICONS = {
  coin: ['..kkkkk..', '.kOOOOOk.', 'kOOOoOOOk', 'kOOoOoOOk', 'kOOoOoOOk', 'kOOoOoOOk', 'kOOOoOOOk', '.kOOOOOk.', '..kkkkk..'],
  sigil: ['....k....', '...kPk...', '..kPPpk..', '.kPpkppk.', 'kPpk.kppk', '.kpkkkpk.', '..kpppk..', '...kpk...', '....k....'],
  ember: ['....k....', '...kek...', '...kRek..', '..kRReek.', '.kRRReek.', '.kRrRRek.', '.krRRRRk.', '..krrrk..', '...kkk...'],
  blade: ['.......kk', '......kMk', '.....kMk.', '....kMk..', '.k.kMk...', '.kkMk....', '..kok....', '.kokk....', 'kok......'],
  eye: ['.........', '..kkkkk..', '.kbbbbbk.', 'kbbkRkbbk', 'kbkRRRkbk', 'kbbkRkbbk', '.kbbbbbk.', '..kkkkk..', '.........'],
  hood: ['...kkk...', '..kCCCk..', '.kCCCCCk.', '.kCkkkCk.', '.kCkekCk.', '.kCCkCCk.', 'kCCCCCCCk', 'kCCCCCCCk', 'kkkkkkkkk'],
  scroll: ['.kkkkkkk.', 'kbbbbbbbk', '.kbbbbbk.', '.kbllbbk.', '.kbbbbbk.', '.kbllbbk.', '.kbbbbbk.', 'kbbbbbbbk', '.kkkkkkk.'],
  cog: ['...k.k...', '..kkkkk..', '.kklllkk.', '.klkkklk.', 'kklk.klkk', '.klkkklk.', '.kklllkk.', '..kkkkk..', '...k.k...'],
};

export function iconURL(name) {
  const rows = ICONS[name]; if (!rows) return '';
  const c = document.createElement('canvas'); c.width = 9; c.height = 9;
  const x = c.getContext('2d');
  rows.forEach((r, y) => [...r].forEach((ch, i) => { const col = EXTRA[ch] || PAL[ch]; if (ch !== '.' && col) { x.fillStyle = col; x.fillRect(i, y, 1, 1); } }));
  return c.toDataURL();
}
export function paintIcons(root = document) {
  root.querySelectorAll('.ico[data-ico]').forEach(el => { el.style.backgroundImage = `url(${iconURL(el.dataset.ico)})`; });
}
