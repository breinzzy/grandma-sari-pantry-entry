// GRANDMA SARI'S PANTRY — the one room, in a single sunlit frame, built in
// Three.js: gingham window, shelves of labelled jars, the jam cupboard with
// its oversized padlock, the recipe table, the back door with its keypad,
// the fuse box, the recipe tin with its dial, three kitchen clocks and a
// cat asleep on the rug. Canvas textures carry the writing: EST. 1962,
// 3 EGGS · 1 LEMON · 4 SPOONS, SHELF 0, and Grandma's rules.
import * as THREE from 'three';

function tex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const M = (color, rough = 0.85) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.04 });
const BRASS = new THREE.MeshStandardMaterial({ color: 0xc9a24d, roughness: 0.35, metalness: 0.8 });
const WOOD = M(0x8a5a34, 0.75);
const CREAM = M(0xf3e3c2, 0.95);

function box(parent, w, h, d, x, y, z, mat, id, label) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); parent.add(m);
  if (id) m.userData = { id, label };
  return m;
}
function plane(parent, w, h, x, y, z, texture, id, label) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.9 }));
  m.position.set(x, y, z); parent.add(m);
  if (id) m.userData = { id, label };
  return m;
}
function jar(parent, x, y, z, color, label) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.42, 18),
    new THREE.MeshStandardMaterial({ color, roughness: 0.25, transparent: true, opacity: 0.88 }));
  body.position.y = 0.21; g.add(body);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.07, 18), M(0xb03a30, 0.6));
  lid.position.y = 0.46; g.add(lid);
  plane(g, 0.26, 0.18, 0, 0.22, 0.175, tex(160, 110, (c, w, h) => {
    c.fillStyle = '#fff6dd'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#5a3a1a'; c.font = 'bold 34px Georgia'; c.textAlign = 'center';
    c.fillText(label, w / 2, 68);
  }));
  return g;
}

export function buildRoom(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  container.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf7e8c8);
  const camera = new THREE.PerspectiveCamera(46, innerWidth / innerHeight, 0.1, 60);
  camera.position.set(0, 2.5, 8.6); camera.lookAt(0, 1.95, -2.5);

  scene.add(new THREE.AmbientLight(0xfff0d0, 1.15));
  const lampLight = new THREE.PointLight(0xffc978, 42, 14, 1.8);
  lampLight.position.set(-3.4, 2.6, 0.6); scene.add(lampLight);
  const sun = new THREE.PointLight(0xffe9a8, 55, 15, 1.7);
  sun.position.set(-4.6, 3.2, -1.6); scene.add(sun);
  const ceil = new THREE.PointLight(0xfff2d8, 30, 15, 1.7);
  ceil.position.set(0.8, 4.4, 0.8); scene.add(ceil);

  const room = new THREE.Group(); scene.add(room);
  const wallTex = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#f3dfba'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(176,58,48,.14)';
    for (let y = 24; y < h; y += 64) for (let x = 24; x < w; x += 64) {
      g.beginPath(); g.arc(x + (y % 128 ? 32 : 0), y, 7, 0, 7); g.fill();
    }
    g.fillStyle = 'rgba(90,58,26,.10)'; g.fillRect(0, h - 90, w, 90);
  });
  wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping; wallTex.repeat.set(3, 1.6);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(12, 6.6),
    new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.95 }));
  back.position.set(0, 3.3, -3.2); room.add(back);
  const floorTex = tex(512, 512, (g, w, h) => {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      g.fillStyle = (x + y) % 2 ? '#c96f4a' : '#f0dcba'; g.fillRect(x * 64, y * 64, 64, 64);
    }
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(3, 2.4);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 9),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.8 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 0.6); room.add(floor);
  box(room, 12, 0.16, 0.1, 0, 1.12, -3.13, WOOD);
  // braided rug: the recipe numbers woven in the border, in plain sight
  const rug = plane(room, 5.4, 2.9, 0.2, 0.02, 0.7, tex(640, 360, (g, w, h) => {
    g.fillStyle = '#a8433a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#f0dcba'; g.lineWidth = 6; g.strokeRect(18, 18, w - 36, h - 36);
    g.fillStyle = '#ffe9b8'; g.font = 'bold 32px Georgia'; g.textAlign = 'center';
    g.fillText('3 · 1 · 4 · 0 · 3 · 1 · 4 · 0 · 3 · 1 · 4 · 0', w / 2, 56);
    g.fillText('0 · 4 · 1 · 3 · 0 · 4 · 1 · 3 · 0 · 4 · 1 · 3', w / 2, h - 32);
    g.fillStyle = 'rgba(255,233,184,.55)';
    for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(100 + i * 90, h / 2, 27, 0, 7); g.fill(); }
  }));
  rug.rotation.x = -Math.PI / 2;
  // cat asleep on the rug, one ear up
  const cat = new THREE.Group(); cat.position.set(1.15, 0.1, 1.35); cat.rotation.y = -0.5; room.add(cat);
  const catBody = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), M(0xe08a3c, 0.95));
  catBody.scale.set(1.25, 0.5, 0.9); cat.add(catBody);
  const catHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), M(0xe89a4c, 0.95));
  catHead.position.set(0.48, 0.1, 0.12); cat.add(catHead);
  [[0.38, 0.3], [0.58, 0.3]].forEach(([x, y]) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 4), M(0xe08a3c, 0.95));
    ear.position.set(x, y, 0.12); cat.add(ear);
  });
  catBody.userData = { id: 'coat', label: 'Mochi the cat — asleep on shelf 0' };

  // --- morning window, gingham curtains (left) ---
  plane(room, 1.9, 2.9, -4.55, 2.9, -3.16, tex(384, 512, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#bfe6f2'); grad.addColorStop(0.65, '#ffe9a8'); grad.addColorStop(1, '#f7c873');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(w * 0.72, h * 0.24, 52, 0, 7); g.fill();
    g.fillStyle = '#7aa85c';
    g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * 0.72); g.quadraticCurveTo(w * 0.4, h * 0.58, w, h * 0.78); g.lineTo(w, h); g.fill();
    g.fillStyle = '#5a3a1a'; g.font = 'bold 30px Georgia'; g.textAlign = 'center';
    g.fillText('BREAKFAST 06:00', w / 2, h - 26);
  }), 'window', 'Morning window — breakfast at 06:00');
  box(room, 2.06, 0.12, 0.1, -4.55, 4.42, -3.1, WOOD);
  box(room, 2.06, 0.12, 0.1, -4.55, 1.38, -3.1, WOOD);
  box(room, 0.1, 3.0, 0.1, -4.55, 2.9, -3.1, WOOD);
  const gingham = tex(128, 128, (g, w, h) => {
    g.fillStyle = '#fff6dd'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(176,58,48,.45)';
    for (let i = 0; i < w; i += 32) { g.fillRect(i, 0, 16, h); g.fillRect(0, i, w, 16); }
  });
  gingham.wrapS = gingham.wrapT = THREE.RepeatWrapping; gingham.repeat.set(2, 6);
  const curtMat = new THREE.MeshStandardMaterial({ map: gingham, roughness: 0.95 });
  box(room, 0.46, 3.15, 0.14, -5.62, 2.85, -2.95, curtMat);
  const curt2 = box(room, 0.46, 3.15, 0.14, -3.48, 2.78, -2.95, curtMat);
  curt2.rotation.z = 0.04;

  // --- shelves of jars: 13 jars, 12 shelves (back-left) ---
  const shelfTex = tex(640, 420, (g, w, h) => {
    g.fillStyle = '#7a4a28'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffe9b8'; g.font = 'bold 34px Georgia'; g.textAlign = 'center';
    g.fillText('13 JARS · 12 SHELVES', w / 2, 46);
    g.font = 'bold 25px Georgia'; g.fillStyle = '#f0dcba';
    g.fillText('one jar has nowhere to sit', w / 2, h - 24);
  });
  plane(room, 2.5, 1.62, -1.85, 3.35, -3.14, shelfTex, 'keyboard', 'Jar shelves — 13 jars, 12 shelves');
  const jarColors = [0xc0392b, 0xe67e22, 0xf1c40f, 0x27ae60, 0x8e44ad, 0xd35400,
    0xc0392b, 0x16a085, 0xf39c12, 0xa8433a, 0x7aa85c, 0xe08a3c];
  const jarLabels = ['JAM', 'HONEY', 'RICE', 'TEA', 'PLUM', 'CHILI', 'JAM', 'HERB', 'CORN', 'FIG', 'PEA', 'OAT'];
  jarLabels.forEach((label, i) => {
    jar(room, -2.95 + (i % 6) * 0.44, 3.62 - Math.floor(i / 6) * 0.78, -2.92, jarColors[i], label);
  });
  box(room, 2.6, 0.09, 0.42, -1.85, 3.6, -2.92, WOOD);
  box(room, 2.6, 0.09, 0.42, -1.85, 2.82, -2.92, WOOD);
  // the 13th jar, on the floor, labelled 0
  jar(room, -0.42, 0.02, -2.55, 0xb03a30, '0');

  // --- three kitchen clocks ---
  const clockHands = [];
  [[-2.7, '3:14'], [-1.85, '0:00'], [-1.0, '6:20']].forEach(([x, label], i) => {
    plane(room, 0.72, 0.72, x, 4.62, -3.12, tex(256, 256, (g) => {
      g.fillStyle = '#fff6dd'; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill();
      g.strokeStyle = '#a8433a'; g.lineWidth = 12; g.stroke();
      g.fillStyle = '#5a3a1a'; g.font = 'bold 34px Georgia'; g.textAlign = 'center';
      g.fillText('12', 128, 54); g.fillText('6', 128, 232); g.fillText('3', 216, 140); g.fillText('9', 40, 140);
      g.font = 'bold 27px Georgia'; g.fillStyle = '#b03a30'; g.fillText(label, 128, 190);
    }), 'clocks', 'Three clocks, three suppers');
    const hand = box(room, 0.035, 0.3, 0.02, x, 4.62, -3.08, M(0x3a2410));
    hand.geometry.translate(0, 0.12, 0);
    hand.rotation.z = [-1.4, 0, 2.1][i]; clockHands.push(hand);
  });

  // --- recipe table: book, card, bell, drawer of tools (foreground left) ---
  const table = new THREE.Group(); table.position.set(-2.9, 0, 0.15); room.add(table);
  box(table, 2.7, 0.13, 1.25, 0, 1.04, 0, WOOD);
  [[-1.2, -0.5], [1.2, -0.5], [-1.2, 0.5], [1.2, 0.5]].forEach(([x, z]) => box(table, 0.11, 1.0, 0.11, x, 0.5, z, WOOD));
  const cloth = box(table, 2.2, 0.05, 1.0, 0, 1.13, 0, curtMat);
  cloth.rotation.y = 0.03;
  box(table, 1.5, 0.36, 0.07, -0.3, 0.76, 0.56, M(0x9a6a3e), 'drawer', 'Kitchen drawer — pick 3 tools');
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), BRASS);
  knob.position.set(-0.3, 0.76, 0.63); table.add(knob);
  const bookTex = tex(512, 340, (g, w, h) => {
    g.fillStyle = '#fff6dd'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#5a3a1a'; g.font = 'bold 34px Georgia'; g.textAlign = 'center';
    g.fillText('RECIPE BOOK', w / 2, 48);
    g.font = 'bold 27px Georgia'; g.textAlign = 'left';
    [['Bima', '314'], ['Rara', '314'], ['Dimas', '314'], ['You', '0']].forEach((r, i) => {
      g.fillText(r[0], 48, 112 + i * 52); g.fillText('house ' + r[1], 310, 112 + i * 52);
    });
    g.strokeStyle = '#c9a24d'; g.beginPath(); g.moveTo(w / 2, 64); g.lineTo(w / 2, h - 24); g.stroke();
  });
  const book = plane(table, 1.25, 0.84, -0.55, 1.42, 0.02, bookTex, 'ledger', 'Recipe book — 6 grandchildren');
  book.rotation.x = -0.58;
  const card = plane(table, 0.56, 0.66, 0.62, 1.44, 0.34, tex(300, 356, (g, w, h) => {
    g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#b03a30'; g.lineWidth = 6; g.strokeRect(12, 12, w - 24, h - 24);
    g.fillStyle = '#5a3a1a'; g.textAlign = 'center';
    g.font = 'bold 30px Georgia'; g.fillText('GRANDMA\'S JAM', w / 2, 62);
    g.font = 'bold 54px Georgia'; g.fillStyle = '#b03a30';
    g.fillText('3 eggs', w / 2, 140); g.fillText('1 lemon', w / 2, 206); g.fillText('4 spoons', w / 2, 272);
    g.font = '22px Georgia'; g.fillStyle = '#5a3a1a'; g.fillText('of sugar — no shortcuts', w / 2, 322);
  }), 'polaroid', 'Recipe card — 3 eggs, 1 lemon, 4 spoons');
  card.rotation.x = -0.5; card.rotation.z = -0.12;
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), BRASS);
  bell.position.set(0.05, 1.16, 0.42); bell.userData = { id: 'bell', label: 'Supper bell — ring for Grandma' }; table.add(bell);
  jar(table, 1.05, 1.16, -0.28, 0xc0392b, 'JAM');
  const note = plane(room, 0.66, 0.86, -3.55, 2.15, -3.12, tex(256, 330, (g, w, h) => {
    g.fillStyle = '#fff6dd'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a3a1a';
    g.font = 'bold 28px Georgia'; g.textAlign = 'center';
    g.fillText('PANTRY RULES', w / 2, 52); g.font = '23px Georgia';
    ['1. Count the jars.', '2. Never move', 'shelf 0.', '3. If a grandchild', 'asks for jam —', 'do not sign', 'for them.'].forEach((s, i) => g.fillText(s, w / 2, 104 + i * 34));
  }), 'note', 'Grandma\'s pantry rules');
  note.rotation.z = -0.04;

  // --- jam cupboard with oversized padlock: Lock 1 (left foreground) ---
  const cup = new THREE.Group(); cup.position.set(-4.35, 0, 0.55); cup.rotation.y = 0.28; room.add(cup);
  box(cup, 1.55, 2.5, 0.75, 0, 1.25, 0, M(0x9a4a3a, 0.8));
  const cupTex = tex(440, 700, (g, w, h) => {
    g.fillStyle = '#b85a44'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#f0dcba'; g.lineWidth = 7; g.strokeRect(34, 120, w - 68, 240); g.strokeRect(34, 410, w - 68, 240);
    g.fillStyle = '#ffe9b8'; g.font = 'bold 52px Georgia'; g.textAlign = 'center';
    g.fillText('JAM', w / 2, 84);
    g.font = 'bold 27px Georgia'; g.fillText('LOCK 1 · PADLOCK', w / 2, 392);
    ['STRAWBERRY', 'PLUM', 'FIG', 'HONEY'].forEach((s, i) => {
      g.fillStyle = ['#c0392b', '#8e44ad', '#7a4a28', '#e67e22'][i];
      g.fillRect(70 + (i % 2) * 170, 150 + Math.floor(i / 2) * 290, 130, 86);
      g.fillStyle = '#fff6dd'; g.font = 'bold 21px Georgia';
      g.fillText(s, 135 + (i % 2) * 170, 202 + Math.floor(i / 2) * 290);
    });
  });
  plane(cup, 1.42, 2.36, 0, 1.25, 0.39, cupTex, 'suitcase', 'LOCK 1 · Jam cupboard padlock');
  const padlock = new THREE.Group(); padlock.position.set(0, 1.28, 0.52); cup.add(padlock);
  box(padlock, 0.52, 0.6, 0.16, 0, -0.12, 0, BRASS, 'suitcase', 'LOCK 1 · Jam cupboard padlock');
  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 10, 22, Math.PI), BRASS);
  shackle.position.set(0, 0.18, 0); padlock.add(shackle);
  [-0.15, 0, 0.15].forEach((x) => {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.07, 14), M(0x2a1c0c, 0.4));
    wheel.rotation.x = Math.PI / 2; wheel.position.set(x, -0.16, 0.1); padlock.add(wheel);
  });

  // --- back door, sign, keypad, fuse box (center-right) ---
  const doorPivot = new THREE.Group(); doorPivot.position.set(0.55, 0, -3.05); room.add(doorPivot);
  const doorTex = tex(384, 768, (g, w, h) => {
    g.fillStyle = '#5e8a5a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 5;
    for (let x = 48; x < w; x += 72) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.strokeStyle = '#f0dcba'; g.lineWidth = 7; g.strokeRect(52, 210, w - 104, 230); g.strokeRect(52, 500, w - 104, 210);
    g.fillStyle = '#ffe9b8'; g.font = 'bold 120px Georgia'; g.textAlign = 'center';
    g.fillText('0', w / 2, 170);
    g.font = 'bold 32px Georgia'; g.fillText('BACK DOOR', w / 2, 66);
  });
  plane(doorPivot, 1.4, 3.4, 0.7, 1.7, 0.02, doorTex, 'door', 'Back door — shelf 0, locked from outside');
  box(doorPivot, 1.5, 3.5, 0.09, 0.7, 1.72, -0.04, M(0x4a6e48));
  const knobD = new THREE.Mesh(new THREE.SphereGeometry(0.09, 18, 14), BRASS);
  knobD.position.set(1.24, 1.55, 0.12); doorPivot.add(knobD);
  box(room, 1.68, 3.68, 0.1, 1.25, 1.82, -3.14, WOOD);
  plane(room, 1.15, 0.56, 0.02, 2.62, -3.12, tex(420, 210, (g, w, h) => {
    g.fillStyle = '#fff6dd'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#b03a30'; g.lineWidth = 7; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#5a3a1a'; g.textAlign = 'center';
    g.font = 'bold 42px Georgia'; g.fillText('SARI\'S PANTRY', w / 2, 76);
    g.font = 'bold 54px Georgia'; g.fillStyle = '#b03a30'; g.fillText('EST. 1962', w / 2, 156);
  }), 'plaque', 'Painted sign — EST. 1962');
  const keypadTex = (lit) => tex(220, 340, (g, w, h) => {
    g.fillStyle = '#2a2118'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c9a24d'; g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = lit ? '#7dffb0' : '#4a5548'; g.fillRect(28, 24, w - 56, 52);
    g.fillStyle = lit ? '#06130a' : '#8a948a'; g.font = 'bold 34px monospace'; g.textAlign = 'center';
    g.fillText(lit ? '314_' : '----', w / 2, 62);
    g.font = 'bold 30px Georgia';
    '123456789*0#'.split('').forEach((n, i) => {
      const x = 48 + (i % 3) * 62, y = 126 + Math.floor(i / 3) * 54;
      g.fillStyle = '#4a3a26'; g.fillRect(x - 24, y - 26, 48, 42);
      g.fillStyle = '#ffe9b8'; g.fillText(n, x, y + 6);
    });
  });
  const keypadMat = new THREE.MeshStandardMaterial({ map: keypadTex(false), roughness: 0.6 });
  const keypad = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.9, 0.11), keypadMat);
  keypad.position.set(2.32, 2.08, -3.06); keypad.userData = { id: 'keypad', label: 'LOCK 3 · Back-door keypad' };
  room.add(keypad);
  plane(room, 0.66, 0.84, 3.12, 1.98, -3.12, tex(256, 320, (g, w, h) => {
    g.fillStyle = '#6e7a72'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#f0dcba'; g.lineWidth = 5; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#ffe9b8'; g.font = 'bold 34px Georgia'; g.textAlign = 'center';
    g.fillText('FUSE BOX', w / 2, 58); g.font = '24px Georgia'; g.fillStyle = '#fff6dd';
    g.fillText('keypad circuit', w / 2, 100);
    g.fillStyle = '#22282a'; g.fillRect(58, 140, 140, 90);
    g.fillStyle = '#ff9d7a'; g.font = 'bold 30px Georgia'; g.fillText('NO FUSE', w / 2, 196);
    g.fillStyle = '#e8e2d0'; [[28, 28], [w - 28, 28], [28, h - 28], [w - 28, h - 28]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); });
  }), 'fusebox', 'Fuse box — keypad circuit');

  // --- chalkboard + Grandma portrait (right wall) ---
  plane(room, 1.15, 1.45, 3.95, 3.6, -3.13, tex(360, 460, (g, w, h) => {
    g.fillStyle = '#2e4a3e'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#8a5a34'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
    g.fillStyle = 'rgba(255,255,255,.94)'; g.textAlign = 'center';
    g.font = 'italic bold 42px Georgia';
    g.fillText('she counts', w / 2, 120); g.fillText('every jar', w / 2, 176);
    g.font = 'bold 34px Georgia'; g.fillText('13 jars', w / 2, 280); g.fillText('12 shelves', w / 2, 332);
    g.font = 'italic 28px Georgia'; g.fillText('— shelf 0 is yours', w / 2, 404);
  }), 'mirror', 'Chalkboard — she counts every jar');
  const portraitTex = (name) => tex(320, 420, (g, w, h) => {
    g.fillStyle = '#f7e3bc'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#b03a30'; g.fillRect(0, h - 150, w, 150);
    g.fillStyle = '#e8b48c'; g.beginPath(); g.ellipse(w / 2, 160, 64, 76, 0, 0, 7); g.fill();
    g.fillStyle = '#e8e2d8'; g.beginPath(); g.ellipse(w / 2, 96, 72, 44, 0, Math.PI, 7); g.fill();
    g.beginPath(); g.arc(w / 2, 62, 30, 0, 7); g.fill();
    g.fillStyle = '#fff6dd'; g.fillRect(w / 2 - 78, 252, 156, 92);
    g.fillStyle = '#2a1c0c'; g.beginPath(); g.arc(w / 2 - 24, 156, 7, 0, 7); g.arc(w / 2 + 24, 156, 7, 0, 7); g.fill();
    g.strokeStyle = '#a85a3a'; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, 188, 30, 0.2, Math.PI - 0.2); g.stroke();
    g.fillStyle = '#ffe9b8'; g.font = 'bold 32px Georgia'; g.textAlign = 'center';
    g.fillText(name, w / 2, h - 58);
    g.font = '22px Georgia'; g.fillText('house 314 · every supper', w / 2, h - 22);
  });
  const portraitMat = new THREE.MeshStandardMaterial({ map: portraitTex('BIMA'), roughness: 0.9 });
  const portrait = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.25), portraitMat);
  portrait.position.set(5.15, 3.55, -3.12);
  portrait.userData = { id: 'portrait', label: 'The grandchildren — same supper every course' };
  room.add(portrait);
  box(room, 1.09, 1.39, 0.06, 5.15, 3.55, -3.16, WOOD);

  // --- recipe tin with dial: Lock 2 (right, big) ---
  const safe = new THREE.Group(); safe.position.set(4.55, 0, -1.95); room.add(safe);
  box(safe, 1.35, 1.1, 0.95, 0, 0.55, 0, WOOD);
  box(safe, 1.5, 1.5, 1.05, 0, 1.88, 0, M(0xb03a30, 0.5));
  const safeDoor = plane(safe, 1.36, 1.36, 0, 1.88, 0.55, tex(460, 460, (g, w, h) => {
    g.fillStyle = '#c94a3a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffe9b8'; g.lineWidth = 7; g.strokeRect(18, 18, w - 36, h - 36);
    g.fillStyle = '#ffe9b8'; g.font = 'bold 38px Georgia'; g.textAlign = 'center';
    g.fillText('RECIPE TIN', w / 2, 66);
    g.font = 'bold 25px Georgia'; g.fillText('LOCK 2 · DIAL', w / 2, 104);
    g.beginPath(); g.arc(w / 2, 262, 112, 0, 7); g.fillStyle = '#fff6dd'; g.fill();
    g.strokeStyle = '#8a5a34'; g.lineWidth = 7; g.stroke();
    g.fillStyle = '#5a3a1a'; g.font = 'bold 32px Georgia';
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2 - Math.PI / 2;
      g.fillText(String(i), w / 2 + Math.cos(a) * 82, 274 + Math.sin(a) * 82);
    }
    g.fillStyle = '#b03a30'; g.beginPath(); g.arc(w / 2, 262, 27, 0, 7); g.fill();
    g.font = 'bold 27px Georgia'; g.fillText('62 → 0 ?', w / 2, 428);
  }), 'safe', 'LOCK 2 · Recipe tin dial');
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 10, 24), BRASS);
  handle.position.set(0.48, 1.88, 0.58); safe.add(handle);
  jar(safe, -0.45, 2.63, 0.1, 0xf1c40f, 'CORN');
  jar(safe, 0.42, 2.63, -0.05, 0x27ae60, 'PEA');

  // hanging pans, herb plant, enamel lamp
  [[2.6, 4.15], [3.15, 4.3], [3.7, 4.12]].forEach(([x, y], i) => {
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.26 - i * 0.03, 0.26 - i * 0.03, 0.06, 22), M(0x3a3f44, 0.4));
    pan.rotation.x = Math.PI / 2; pan.position.set(x, y, -3.02); room.add(pan);
    box(room, 0.07, 0.34, 0.04, x, y + 0.38, -3.02, M(0x2a2e32, 0.4));
  });
  const plant = new THREE.Group(); plant.position.set(5.45, 0, -0.7); room.add(plant);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.55, 16), M(0xc96f4a));
  pot.position.y = 0.28; plant.add(pot);
  for (let i = 0; i < 9; i++) {
    const leaf = box(plant, 0.09, 1.0, 0.03, Math.cos(i) * 0.2, 1.0, Math.sin(i) * 0.2, M(0x4a8a4a, 0.9));
    leaf.rotation.z = Math.cos(i * 2.4) * 0.5; leaf.rotation.x = Math.sin(i * 2.4) * 0.4;
  }
  const hang = new THREE.Group(); hang.position.set(0.9, 5.3, 0.7); room.add(hang);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 8), M(0x3a2410));
  cord.position.y = -0.4; hang.add(cord);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.42, 0.36, 22, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xb03a30, roughness: 0.5, side: THREE.DoubleSide, emissive: 0x8a2e22, emissiveIntensity: 0.35 }));
  shade.position.y = -0.95; hang.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0xffe9b8, emissive: 0xffd98a, emissiveIntensity: 1.2 }));
  bulb.position.y = -1.08; hang.add(bulb);
  const picture = plane(room, 0.85, 0.62, 2.35, 4.35, -3.13, tex(340, 250, (g, w, h) => {
    g.fillStyle = '#bfe6f2'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#7aa85c'; g.beginPath(); g.moveTo(0, h); g.lineTo(120, 80); g.lineTo(230, h); g.fill();
    g.fillStyle = '#fff6dd'; g.fillRect(196, 118, 74, 58);
    g.fillStyle = '#b03a30'; g.beginPath(); g.moveTo(188, 118); g.lineTo(233, 82); g.lineTo(278, 118); g.fill();
    g.fillStyle = '#5a3a1a'; g.font = 'bold 30px Georgia'; g.textAlign = 'center';
    g.fillText('HOUSE 314', w / 2, h - 18);
  }), 'picture', 'Painting — house 314');
  picture.rotation.z = 0.03;
  box(room, 0.97, 0.74, 0.05, 2.35, 4.35, -3.17, WOOD);

  // flour dust motes in the sunlight
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(360 * 3);
  for (let i = 0; i < 360; i++) {
    dustPos[i * 3] = -5 + Math.random() * 10;
    dustPos[i * 3 + 1] = Math.random() * 4.6;
    dustPos[i * 3 + 2] = -2.8 + Math.random() * 3.4;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const rain = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xfff2cc, size: 0.035, transparent: true, opacity: 0.8 }));
  room.add(rain);

  const hotspots = [];
  room.traverse((o) => { if (o.userData && o.userData.id) hotspots.push(o); });

  const guestNames = ['BIMA', 'RARA', 'DIMAS', '———'];
  return {
    renderer, scene, camera, hotspots, rain, lampLight, ceil, clockHands,
    doorPivot, padlock, safeDoor, hang,
    setLoop(loop) {
      portraitMat.map = portraitTex(guestNames[Math.min(loop, 4) - 1]);
      portraitMat.needsUpdate = true;
      clockHands.forEach((hand, i) => { hand.rotation.z = [-1.4, 0, 2.1][i] - (loop - 1) * 0.52; });
    },
    setKeypadLit(lit) { keypadMat.map = keypadTex(lit); keypadMat.needsUpdate = true; },
    setPadlockOpen(open) { padlock.rotation.z = open ? -0.6 : 0; padlock.position.y = open ? 0.98 : 1.28; },
    setSafeOpen(open) { safeDoor.rotation.y = open ? -0.42 : 0; safeDoor.position.x = open ? -0.34 : 0; },
    setDoorOpen(open) { doorPivot.rotation.y = open ? -1.9 : 0; },
  };
}
