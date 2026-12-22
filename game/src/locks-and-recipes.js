// The three locks of the pantry as playable panels over the room: the jam
// cupboard padlock's three tumblers, the recipe tin's rotary dial, the
// back-door keypad — plus the drawer decision (pick 3 of 6 tools), the
// recipe book close-up and the breakfast debrief where you sign, or don't.
import { CODES, ENDINGS, GUESTS, TOOLS } from './recipe-grandchildren-jars.js';
import { hidePanel, showPanel } from './hud-journal-inventory.js';
import * as sfx from './morning-kitchen-audio.js';

function closeBtn(panel, label = 'STEP BACK') {
  const row = document.createElement('div'); row.className = 'rowbtns';
  const b = document.createElement('button'); b.className = 'act'; b.textContent = label;
  b.onclick = () => { sfx.pickupPaper(); hidePanel(); };
  row.appendChild(b); panel.appendChild(row);
  return row;
}

export function openDrawer(state, onDone) {
  const picked = new Set(state.inventory.filter((id) => TOOLS.some((t) => t.id === id)));
  const panel = showPanel(`<h2>THE KITCHEN DRAWER</h2>
    <p class="sub">Course ${state.loop}. The drawer holds six tools; your apron holds <b>three</b>.
    Choose what you carry — every tool opens a different shortcut, none is required.</p>
    <div class="choices"></div><p class="sub" id="pickcount"></p>`);
  const grid = panel.querySelector('.choices');
  const count = panel.querySelector('#pickcount');
  const render = () => {
    grid.innerHTML = '';
    TOOLS.forEach((t) => {
      const b = document.createElement('button');
      b.className = 'choice' + (picked.has(t.id) ? ' sel' : '');
      b.innerHTML = `<b>${t.name}${picked.has(t.id) ? ' ✓' : ''}</b><span>${t.use}</span>`;
      b.onclick = () => {
        sfx.clickTumbler();
        if (picked.has(t.id)) picked.delete(t.id);
        else if (picked.size < 3) picked.add(t.id);
        else { sfx.deniedBuzz(); return; }
        render();
      };
      grid.appendChild(b);
    });
    count.textContent = `${picked.size} / 3 tools in the apron`;
    go.disabled = picked.size !== 3;
  };
  const row = document.createElement('div'); row.className = 'rowbtns';
  const go = document.createElement('button'); go.className = 'act';
  go.textContent = 'CLOSE DRAWER · BEGIN COURSE ' + state.loop;
  go.onclick = () => { hidePanel(); onDone([...picked]); };
  row.appendChild(go); panel.appendChild(row);
  render();
}

export function openPadlock(state, onOpen) {
  const digits = [0, 0, 0];
  const panel = showPanel(`<h2>LOCK 1 · JAM CUPBOARD PADLOCK</h2>
    <p class="sub">Three tumblers on Grandma's jam cupboard. ${state.hasPolaroid ? 'Her recipe card: <b>3 eggs, 1 lemon, 4 spoons</b> of sugar.' : 'A code is written in plain sight somewhere in this pantry.'}</p>
    <div class="tumblers"></div><p class="sub" id="padmsg">Turn the tumblers, then pull the shackle.</p>`);
  const wrap = panel.querySelector('.tumblers');
  digits.forEach((_, i) => {
    const t = document.createElement('div'); t.className = 'tumbler';
    t.innerHTML = `<button>▲</button><div class="digit">0</div><button>▼</button>`;
    const [up, , down] = t.children;
    const show = () => { t.querySelector('.digit').textContent = digits[i]; };
    up.onclick = () => { digits[i] = (digits[i] + 1) % 10; sfx.clickTumbler(); show(); };
    down.onclick = () => { digits[i] = (digits[i] + 9) % 10; sfx.clickTumbler(); show(); };
    wrap.appendChild(t);
  });
  const row = closeBtn(panel);
  const pull = document.createElement('button'); pull.className = 'act'; pull.textContent = 'PULL SHACKLE';
  pull.onclick = () => {
    if (digits.join('') === CODES.suitcase) { sfx.unlockThunk(); hidePanel(); onOpen(); }
    else { sfx.deniedBuzz(); panel.querySelector('#padmsg').textContent = 'The shackle holds. Grandma measures everything — even locks. Find her recipe card.'; }
  };
  row.prepend(pull);
}

export function openSafeDial(state, onOpen) {
  const entered = [];
  const panel = showPanel(`<h2>LOCK 2 · RECIPE TIN DIAL</h2>
    <p class="sub">Turn the dial to three numbers, in order.
    ${state.uvRead ? 'Flour dust on the recipe book: <b>"the year, then the empty shelf."</b> The sign says EST. 1962.' : 'Something in the cupboard dusts writing the eye cannot see.'}
    ${state.inventory.includes('stethoscope') ? 'Your stethoscope hears each tumbler settle.' : ''}</p>
    <div id="dial"><div class="needle" style="transform:rotate(180deg)"></div><div class="hub"></div></div>
    <p class="sub" id="dialmsg">Dial: — · — · —</p>`);
  const dial = panel.querySelector('#dial');
  const needle = panel.querySelector('.needle');
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2 - Math.PI / 2;
    const n = document.createElement('span'); n.className = 'num'; n.textContent = i;
    n.style.left = `${50 + Math.cos(a) * 40}%`; n.style.top = `${50 + Math.sin(a) * 40}%`;
    dial.appendChild(n);
  }
  dial.onclick = (ev) => {
    const r = dial.getBoundingClientRect();
    const ang = Math.atan2(ev.clientY - (r.top + r.height / 2), ev.clientX - (r.left + r.width / 2)) + Math.PI / 2;
    const num = ((Math.round(ang / (Math.PI * 2) * 10) % 10) + 10) % 10;
    entered.push(String(num)); sfx.dialTick();
    needle.style.transform = `rotate(${num * 36 + 180}deg)`;
    panel.querySelector('#dialmsg').textContent =
      'Dial: ' + [0, 1, 2].map((i) => entered[i] ?? '—').join(' · ');
    if (entered.length === 3) {
      if (entered.join('') === CODES.safe) { sfx.unlockThunk(); hidePanel(); onOpen(); }
      else {
        sfx.deniedBuzz(); entered.length = 0;
        panel.querySelector('#dialmsg').textContent = 'The dial spins free and resets. The year, then the empty shelf.';
      }
    }
  };
  closeBtn(panel);
}

export function openKeypad(state, onOpen) {
  let code = state.shotCode || '';
  const panel = showPanel(`<h2>LOCK 3 · BACK-DOOR KEYPAD</h2>
    <p class="sub">${state.keypadPowered
      ? 'The keypad glows green. Four digits: <b>the house she cooks for, then the empty shelf.</b> The brass key waits in your other hand.'
      : 'Dead glass. The keypad circuit needs a fuse — the fuse box is right of the back door.'}</p>
    <div id="codeview">${(code + '____').slice(0, 4)}</div>
    <div class="pad"></div><p class="sub" id="padmsg2"></p>`);
  const view = panel.querySelector('#codeview');
  const pad = panel.querySelector('.pad');
  '123456789C0⌫'.split('').forEach((k) => {
    const b = document.createElement('button'); b.textContent = k;
    b.onclick = () => {
      if (!state.keypadPowered) { sfx.deniedBuzz(); panel.querySelector('#padmsg2').textContent = 'No power. Find the fuse first.'; return; }
      sfx.keypadBeep();
      if (k === 'C') code = '';
      else if (k === '⌫') code = code.slice(0, -1);
      else if (code.length < 4) code += k;
      view.textContent = (code + '____').slice(0, 4);
      if (code.length === 4) {
        if (code === CODES.door && state.inventory.includes('brass-key')) { sfx.unlockThunk(); hidePanel(); onOpen(); }
        else if (code === CODES.door) { sfx.deniedBuzz(); panel.querySelector('#padmsg2').textContent = 'Right code — but the brass key is still in the recipe tin.'; code = ''; }
        else { sfx.deniedBuzz(); panel.querySelector('#padmsg2').textContent = 'Red. Her house is 314 every supper. Yours is the empty shelf.'; code = ''; }
        view.textContent = '____';
      }
    };
    pad.appendChild(b);
  });
  closeBtn(panel);
}

export function openLedger(state) {
  const rows = GUESTS.map((g) =>
    `<tr><td>${g.loop ? 'Course ' + g.loop : '—'}</td><td><b>${g.name}</b></td><td>house ${g.room}</td><td>${g.note}</td></tr>`).join('');
  const panel = showPanel(`<h2>RECIPE BOOK — 6 GRANDCHILDREN</h2>
    <p class="sub">Same handwriting every course. Same house. ${state.uvRead
      ? 'In flour dust, in the margin: <b>"the year, then the empty shelf."</b>'
      : 'A faint dusting in the margin, like writing meant for flour.'}</p>
    <table class="ledger"><tr><th>When</th><th>Grandchild</th><th>House</th><th>Note</th></tr>${rows}</table>`);
  closeBtn(panel, 'CLOSE RECIPE BOOK');
}

export function openDebrief(state, onEnding) {
  const panel = showPanel(`<h2>BREAKFAST · RECIPE BOOK DEBRIEF</h2>
    <p class="sub">The back door stands open. 3 locks, ${state.loop} courses, ${state.clues}/12 clues,
    ${state.hints} hints, dawn at ${String(Math.floor(state.shiftMinutes/60)).padStart(2,'0')}:${String(state.shiftMinutes%60).padStart(2,'0')}.
    One line in the recipe book is still blank. How do you sign?</p>
    <div class="choices"></div>`);
  const grid = panel.querySelector('.choices');
  ENDINGS.forEach((e) => {
    const b = document.createElement('button'); b.className = 'choice';
    b.innerHTML = `<b>${e.name}</b><span>${e.text}</span>`;
    b.onclick = () => { sfx.loopBell(); hidePanel(); onEnding(e); };
    grid.appendChild(b);
  });
}

export function openEnding(state, ending) {
  const panel = showPanel(`<h2>YOU ESCAPED THE PANTRY</h2>
    <p class="sub">${ending.text}</p>
    <p class="sub"><b>GRANDMA SARI'S PANTRY</b> — 1 room · 3 locks · ${state.loop} courses · 6 grandchildren · 13 jars<br>
    Clues ${state.clues}/12 · hints ${state.hints} · tools carried: ${state.toolsCarried.join(', ') || 'none'}</p>`);
  const row = document.createElement('div'); row.className = 'rowbtns';
  const again = document.createElement('button'); again.className = 'act'; again.textContent = 'GET LOCKED IN AGAIN (NEW SUPPER)';
  again.onclick = () => location.reload();
  row.appendChild(again); panel.appendChild(row);
}
