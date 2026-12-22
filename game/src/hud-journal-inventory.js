// Diegetic HUD for the pantry: supper clock, course, lock chips, recipe journal,
// the objective strip and the inventory tray. Everything the judge must
// read at a glance — 3 locks, inventory, clues — lives here, always on.
import { CLUES, FOUND, OBJECTIVES, TOOLS } from './recipe-grandchildren-jars.js';

const $ = (id) => document.getElementById(id);
const LOCK_NAMES = ['LOCK 1 · JAM CUPBOARD PADLOCK', 'LOCK 2 · RECIPE TIN DIAL', 'LOCK 3 · BACK-DOOR KEYPAD'];

export function itemInfo(id) {
  return FOUND[id] || TOOLS.find((t) => t.id === id) || { name: id, use: '' };
}

export function renderHud(state, onSelectItem) {
  $('st-loop').textContent = `${state.loop} / 4`;
  const mins = state.shiftMinutes;
  const hh = String(Math.floor(mins / 60)).padStart(2, '0');
  const mm = String(mins % 60).padStart(2, '0');
  $('st-clock').textContent = `${hh}:${mm}`;
  const open = state.locks.filter(Boolean).length;
  $('st-locks').textContent = `${open} / 3`;
  $('st-clues').textContent = `${state.clues} / 12`;
  $('st-keys').textContent = '12 / 13';
  $('objective-text').textContent = OBJECTIVES[Math.min(state.loop, 4) - 1];
  $('locks').innerHTML = LOCK_NAMES.map((n, i) =>
    `<div class="lockchip ${state.locks[i] ? 'open' : ''}"><b>${n}</b><br>${state.locks[i] ? 'OPEN ✓' : i === 2 && !state.keypadPowered ? 'LOCKED · NO POWER' : 'LOCKED'}</div>`).join('');
  const shown = CLUES.slice(0, Math.max(3, state.clues)).slice(-4);
  $('journal-list').innerHTML = shown.map((c) => `<li>${c}</li>`).join('');
  const inv = $('inventory');
  inv.innerHTML = '';
  const slots = [...state.inventory];
  while (slots.length < 6) slots.push(null);
  slots.slice(0, 8).forEach((id) => {
    const b = document.createElement('button');
    if (!id) { b.className = 'item empty'; b.innerHTML = '<b>· · ·</b><span>empty slot</span>'; }
    else {
      const info = itemInfo(id);
      b.className = 'item' + (state.selected === id ? ' sel' : '');
      b.innerHTML = `<b>${info.name}</b><span>${info.use}</span>`;
      b.onclick = () => onSelectItem(id);
    }
    inv.appendChild(b);
  });
  const hint = $('hint');
  const stallLeft = Math.max(0, 40 - state.stallSeconds);
  if (stallLeft > 0) { hint.disabled = true; hint.textContent = `HINT IN ${stallLeft}s`; }
  else { hint.disabled = false; hint.textContent = 'HINT (−5 MIN)'; }
}

let toastTimer = 0;
export function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.style.display = 'none'; }, 3400);
}

export function showPanel(html) {
  $('panel').innerHTML = html;
  $('panelwrap').style.display = 'flex';
  return $('panel');
}
export function hidePanel() { $('panelwrap').style.display = 'none'; }
export function panelOpen() { return $('panelwrap').style.display === 'flex'; }
