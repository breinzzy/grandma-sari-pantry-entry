// GRANDMA SARI'S PANTRY — main loop and the clue chain that answers
// itself: the recipe card (314) opens the jam cupboard, flour dust reads
// the recipe book ("the year, then the empty shelf" — 620) opens the tin,
// the fuse wakes the keypad, and 3140 — her house, then the empty shelf —
// plus the brass key opens the back door. Four courses, one room, 3 locks.
import * as THREE from 'three';
import { buildRoom } from './room-pantry-3d.js';
import { HINTS, TOOLS } from './recipe-grandchildren-jars.js';
import { hidePanel, panelOpen, renderHud, showPanel, toast } from './hud-journal-inventory.js';
import { openDebrief, openDrawer, openEnding, openKeypad, openLedger, openPadlock, openSafeDial } from './locks-and-recipes.js';
import * as sfx from './morning-kitchen-audio.js';

const state = {
  loop: 1, shiftMinutes: 167, locks: [false, false, false], clues: 2,
  inventory: [], selected: null, hasPolaroid: false, uvRead: false,
  keypadPowered: false, hints: 0, stallSeconds: 0, toolsCarried: [],
  clueIds: new Set(), escaped: false, shotCode: '',
};
const view = buildRoom(document.getElementById('scene'));
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

function refresh() {
  view.setLoop(state.loop);
  view.setPadlockOpen(state.locks[0]);
  view.setSafeOpen(state.locks[1]);
  view.setKeypadLit(state.keypadPowered);
  view.setDoorOpen(state.locks[2]);
  renderHud(state, (id) => {
    state.selected = state.selected === id ? null : id;
    sfx.pickupPaper(); refresh();
    if (state.selected) toast(`Holding the ${id.replace(/-/g, ' ')} — click where to use it.`);
  });
}
function gain(id, msg) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  if (msg) toast(msg);
}
function clue(id, msg, n = 1) {
  if (!state.clueIds.has(id)) { state.clueIds.add(id); state.clues = Math.min(12, state.clues + n); }
  if (msg) toast(msg);
  state.stallSeconds = 0; refresh();
}
function advanceLoop(to, msg) {
  state.loop = Math.max(state.loop, to);
  sfx.loopBell();
  toast(msg);
  refresh();
}

function openSuitcase() {
  state.locks[0] = true; state.clues = Math.min(12, state.clues + 2);
  gain('uv-torch'); gain('torn-page');
  advanceLoop(2, 'LOCK 1 OPEN — flour torch + torn recipe inside. The supper bell rings itself: course 2, and the portrait has a new name.');
}
function openSafe() {
  state.locks[1] = true; state.clues = Math.min(12, state.clues + 2);
  gain('brass-key'); gain('fuse');
  advanceLoop(3, 'LOCK 2 OPEN — brass back-door key, and a fuse. Course 3: the clocks run backwards.');
}
function openDoor() {
  state.locks[2] = true; state.escaped = true; state.clues = 12;
  refresh();
  setTimeout(() => openDebrief(state, (ending) => openEnding(state, ending)), 900);
  toast('LOCK 3 OPEN — morning through the doorway. The pantry lets go.');
}

const EXAMINE = {
  window: 'Morning sun, herb garden, and a street that smells of toast. Breakfast 06:00.',
  keyboard: '13 jars, 12 shelves. The thirteenth jar sits on the floor, labelled 0.',
  clocks: 'Three clocks stopped at three suppers: 3:14, 0:00, 6:20. She serves at all of them.',
  plaque: 'SARI\'S PANTRY — EST. 1962. The year the pantry, and shelf 0, were built.',
  mirror: 'Chalk, fresh: "she counts every jar." Someone has counted you, too.',
  portrait: 'The grandchildren. Same supper every course; the name plate keeps changing. House 314, always.',
  note: 'Pantry rules: count the jars. Never move shelf 0. Do not sign for them.',
  coat: 'Mochi the cat, asleep on the rug exactly where shelf 0 should be. One ear up.',
  picture: 'A painting of house 314, crooked. Grandma straightens it every morning; it leans back by supper.',
};

function interact(id) {
  if (panelOpen()) return;
  sfx.startRain();
  if (id === 'drawer') {
    openDrawer(state, (tools) => {
      state.inventory = state.inventory.filter((x) => !TOOLS.some((t) => t.id === x));
      tools.forEach((t) => gain(t));
      state.toolsCarried = tools;
      toast(`Apron packed: ${tools.join(', ')}. Click the room to search it.`);
      refresh();
    });
  } else if (id === 'polaroid') {
    state.hasPolaroid = true; gain('polaroid');
    clue('polaroid', 'Recipe card taken: 3 eggs, 1 lemon, 4 spoons of sugar. A code, in plain sight.', 2);
  } else if (id === 'ledger') {
    if (state.inventory.includes('uv-torch') && !state.uvRead) {
      state.uvRead = true;
      clue('uv', 'Flour dust in the recipe margin: "the year, then the empty shelf."', 2);
    }
    openLedger(state);
  } else if (id === 'suitcase') {
    if (state.locks[0]) toast('The jam cupboard gapes: flour torch and torn recipe taken. It smells of strawberries.');
    else openPadlock(state, openSuitcase);
  } else if (id === 'safe') {
    if (state.locks[1]) toast('The recipe tin stands open. Brass key and fuse taken.');
    else openSafeDial(state, openSafe);
  } else if (id === 'fusebox') {
    if (state.keypadPowered) toast('The fuse hums. The keypad by the door glows green.');
    else if (!state.inventory.includes('fuse') && !state.inventory.includes('spare-fuse')) {
      toast('Empty fuse slot, labelled KEYPAD CIRCUIT. A fuse must be locked away somewhere — a tin, perhaps.');
    } else if (!state.inventory.includes('screwdriver') && !state.inventory.includes('coin')) {
      toast('Four screws. A screwdriver — or an old coin — would turn them. Check the kitchen drawer.');
    } else {
      state.keypadPowered = true;
      state.inventory = state.inventory.filter((x) => x !== 'fuse' && x !== 'spare-fuse');
      state.clues = Math.min(12, state.clues + 1);
      advanceLoop(4, 'Fuse seated — the back-door keypad wakes green. Course 4: breakfast is coming, and the portrait\'s name is blank.');
    }
  } else if (id === 'keypad' || id === 'door') {
    if (state.locks[2]) openDebrief(state, (ending) => openEnding(state, ending));
    else openKeypad(state, openDoor);
  } else if (id === 'bell') {
    sfx.deskBell();
    clue('bell', 'You ring the supper bell. From the garden, politely, Grandma rings back.');
  } else if (EXAMINE[id]) {
    sfx.pickupPaper();
    clue(id, EXAMINE[id]);
  }
  refresh();
}

// projected brass tags so every lock and clue reads in one frame
const TAGS = [
  ['JAM CUPBOARD PADLOCK', -4.35, 2.72, 0.5], ['RECIPE BOOK', -3.45, 2.0, 0.1],
  ['RECIPE CARD', -2.25, 2.14, 0.4], ['13 JARS · 12 SHELVES', -1.85, 4.32, -3],
  ['BACK DOOR · SHELF 0', 1.25, 3.86, -3], ['KEYPAD', 2.32, 2.78, -3],
  ['FUSE BOX', 3.12, 2.62, -3], ['RECIPE TIN DIAL', 4.55, 2.92, -1.9],
];
const tagEls = TAGS.map(([text, x, y, z]) => {
  const el = document.createElement('div'); el.className = 'tag'; el.textContent = text;
  document.body.appendChild(el);
  return { el, pos: new THREE.Vector3(x, y, z) };
});
function placeTags() {
  const v = new THREE.Vector3();
  tagEls.forEach(({ el, pos }) => {
    v.copy(pos).project(view.camera);
    el.style.left = `${(v.x * 0.5 + 0.5) * innerWidth}px`;
    el.style.top = `${(-v.y * 0.5 + 0.5) * innerHeight}px`;
    el.style.display = panelOpen() ? 'none' : 'block';
  });
}

const ray = new THREE.Raycaster();
const pointer = new THREE.Vector2();
function pick(ev) {
  pointer.set((ev.clientX / innerWidth) * 2 - 1, -(ev.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(pointer, view.camera);
  const hit = ray.intersectObjects(view.hotspots, false)[0];
  return hit ? hit.object.userData : null;
}
addEventListener('click', (ev) => {
  if (ev.target.closest('#panel, .bar, #journal, #locks, #objective')) return;
  const hit = pick(ev);
  if (hit) interact(hit.id);
});
addEventListener('mousemove', (ev) => {
  const hover = document.getElementById('hover');
  if (panelOpen() || ev.target.closest('.bar, #panel')) { hover.style.display = 'none'; return; }
  const hit = pick(ev);
  if (hit) {
    hover.textContent = hit.label; hover.style.display = 'block';
    hover.style.left = `${ev.clientX + 14}px`; hover.style.top = `${ev.clientY + 12}px`;
    document.body.style.cursor = 'pointer';
  } else { hover.style.display = 'none'; document.body.style.cursor = 'default'; }
});
addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') hidePanel();
  if (ev.key.toLowerCase() === 'l') interact('ledger');
  if (ev.key.toLowerCase() === 'h') document.getElementById('hint').click();
});
document.getElementById('ledger-btn').onclick = () => interact('ledger');
document.getElementById('hint').onclick = () => {
  if (state.stallSeconds < 40) return;
  state.hints++; state.shiftMinutes += 5; state.stallSeconds = 0;
  showPanel(`<h2>GRANDMA REMEMBERS</h2><p class="sub">${HINTS[Math.min(state.loop, 4) - 1]}</p>
    <p class="sub">The pantry charges five supper minutes for remembering.</p>
    <div class="rowbtns"><button class="act" onclick="document.getElementById('panelwrap').style.display='none'">BACK TO THE ROOM</button></div>`);
  refresh();
};
addEventListener('resize', () => {
  view.camera.aspect = innerWidth / innerHeight;
  view.camera.updateProjectionMatrix();
  view.renderer.setSize(innerWidth, innerHeight);
});

// staged screenshot states: real game states, reached the honest way
function stageShot() {
  if (shot === 'cover') {
    Object.assign(state, { loop: 4, shiftMinutes: 312, locks: [true, true, false], clues: 11,
      hasPolaroid: true, uvRead: true, keypadPowered: true, stallSeconds: 40, selected: 'brass-key',
      inventory: ['screwdriver', 'matches', 'ribbon', 'polaroid', 'uv-torch', 'torn-page', 'brass-key'],
      toolsCarried: ['screwdriver', 'matches', 'ribbon'] });
  } else if (shot === 'dial') {
    Object.assign(state, { loop: 2, shiftMinutes: 214, locks: [true, false, false], clues: 7,
      hasPolaroid: true, uvRead: true, stallSeconds: 40,
      inventory: ['screwdriver', 'stethoscope', 'ribbon', 'polaroid', 'uv-torch', 'torn-page'],
      toolsCarried: ['screwdriver', 'stethoscope', 'ribbon'] });
    refresh(); openSafeDial(state, openSafe); return;
  } else if (shot === 'drawer') {
    Object.assign(state, { loop: 1, shiftMinutes: 167, clues: 3, stallSeconds: 0,
      inventory: ['screwdriver', 'matches'], toolsCarried: [] });
    refresh(); openDrawer(state, () => {}); return;
  } else if (shot === 'debrief') {
    Object.assign(state, { loop: 4, shiftMinutes: 352, locks: [true, true, true], clues: 12,
      hasPolaroid: true, uvRead: true, keypadPowered: true, hints: 1, stallSeconds: 40,
      inventory: ['screwdriver', 'matches', 'ribbon', 'polaroid', 'uv-torch', 'brass-key'],
      toolsCarried: ['screwdriver', 'matches', 'ribbon'] });
    refresh(); openDebrief(state, () => {}); return;
  } else {
    refresh();
    openDrawer(state, (tools) => {
      tools.forEach((t) => gain(t)); state.toolsCarried = tools;
      toast('02:47. The pantry door clicks locked — from outside. Grandma calls it thinking time. Search the pantry.');
      refresh();
    });
    return;
  }
  refresh();
}
stageShot();

let last = performance.now(), secondAcc = 0, frames = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = now / 1000;
  // rain falls, lamp breathes, loops make the light less trustworthy
  const pos = view.rain.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let y = pos.getY(i) - dt * (2.6 + state.loop * 0.5);
    if (y < 0.2) y = 4.6;
    pos.setY(i, y);
  }
  pos.needsUpdate = true;
  view.lampLight.intensity = 58 + Math.sin(t * 7.3) * 3 - (state.loop >= 3 && Math.sin(t * 23) > 0.93 ? 26 : 0);
  view.ceil.intensity = 25 + Math.sin(t * 2.1) * 2;
  view.hang.rotation.z = Math.sin(t * 0.9) * 0.035;
  view.clockHands.forEach((hand, i) => { hand.rotation.z -= dt * (state.loop >= 3 ? -0.12 : 0.05) * (i + 1); });
  secondAcc += dt;
  if (secondAcc >= 1 && !shot) {
    secondAcc = 0; state.stallSeconds++;
    if (state.stallSeconds % 5 === 0) {
      state.shiftMinutes++;
      if (state.shiftMinutes >= 360) {
        state.shiftMinutes = 167; sfx.loopBell();
        toast('06:00 — the bell. Supper resets to 02:47. The pantry keeps what you opened.');
      }
    }
    refresh();
  }
  placeTags();
  view.renderer.render(view.scene, view.camera);
  if (++frames === 12) window.__shotReady = true;
}
requestAnimationFrame(frame);

window.render_game_to_text = () => JSON.stringify({
  game: 'GRANDMA SARI\'S PANTRY', loop: state.loop, shiftMinutes: state.shiftMinutes,
  locks: state.locks, clues: state.clues, inventory: state.inventory,
  keypadPowered: state.keypadPowered, uvRead: state.uvRead, escaped: state.escaped,
  note: 'one room, single frame; click hotspots; codes 314 / 620 / 3140 deduced from clues',
});
window.advanceTime = (ms) => { state.stallSeconds += Math.round(ms / 1000); refresh(); };
