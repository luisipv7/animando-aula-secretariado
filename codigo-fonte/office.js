/* Escritório 3D – cenário compartilhado (unidades em centímetros) */
import * as THREE from 'three';
import { V, mat, box, cyl, at, canvasTex, text, wrap, roundRect } from './util3d.js';

export const DESK_H = 74;

export class Office {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group(); scene.add(this.root);
    this.lights = [];
    this.buildRoom();
    this.buildDesk();
    this.buildChair();
    this.buildMonitor();
    this.buildKeyboard();
    this.buildProps();
    this.person = new Person(); this.root.add(this.person.root);
    this.reset();
  }

  /* ---------------- sala ---------------- */
  buildRoom() {
    const R = this.root;
    const wood = canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#8a6a4a'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 64) { g.fillStyle = (y / 64) % 2 ? '#7d5f42' : '#93734f'; g.fillRect(0, y, w, 62); g.fillStyle = '#5c4430'; g.fillRect(0, y + 62, w, 2); for (let k = 0; k < 6; k++) { g.strokeStyle = 'rgba(60,40,20,.25)'; g.beginPath(); g.moveTo(0, y + 10 + k * 9); g.bezierCurveTo(w * .3, y + 4 + k * 9, w * .6, y + 18 + k * 9, w, y + 8 + k * 9); g.stroke(); } }
    });
    wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(4, 4);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(500, 400), mat(0xffffff, { map: wood, rough: 0.8 }));
    floor.rotation.x = -Math.PI / 2; R.add(floor);
    const wallM = mat(0xdfe4ea, { rough: 0.95 });
    const back = at(new THREE.Mesh(new THREE.PlaneGeometry(500, 280), wallM), 0, 140, -200); R.add(back);
    const left = new THREE.Mesh(new THREE.PlaneGeometry(400, 280), mat(0xd3dae2, { rough: 0.95 })); left.rotation.y = Math.PI / 2; left.position.set(-250, 140, 0); R.add(left);
    R.add(at(box(500, 10, 2, mat(0x9aa4b0)), 0, 5, -199)); // rodapé
    // janela na parede esquerda
    this.skyTex = canvasTex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7fb6ea'); gr.addColorStop(1, '#d9ecfb'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    this.sky = new THREE.Mesh(new THREE.PlaneGeometry(140, 100), new THREE.MeshBasicMaterial({ map: this.skyTex, toneMapped: false }));
    this.sky.rotation.y = Math.PI / 2; this.sky.position.set(-249, 150, -10); R.add(this.sky);
    const frameM = mat(0xf5f7fa, { rough: 0.5 });
    for (const [y, z, h, d] of [[100, -10, 3, 146], [200, -10, 3, 146], [150, -83, 103, 3], [150, 63, 103, 3], [150, -10, 103, 2]]) R.add(at(box(4, h, d, frameM), -248, y, z));
    this.windowPane = at(box(1, 98, 68, mat(0xcfe8ff, { opacity: 0.25, rough: 0.05 })), -245, 150, -44); R.add(this.windowPane);
    // relógio de parede
    this.clockTex = canvasTex(256, 256, () => { });
    const clock = new THREE.Mesh(new THREE.CircleGeometry(16, 40), new THREE.MeshBasicMaterial({ map: this.clockTex }));
    clock.position.set(60, 205, -199); R.add(clock);
    // quadro de avisos
    const boardTex = canvasTex(512, 320, (g, w, h) => { g.fillStyle = '#b5885a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f5f0e1'; g.fillRect(20, 20, 200, 130); g.fillRect(250, 30, 220, 110); g.fillRect(40, 170, 180, 120); text(g, 'MURAL', 120, 50, 24, '#333'); text(g, 'Recesso de fim de ano', 360, 70, 18, '#333'); });
    R.add(at(new THREE.Mesh(new THREE.PlaneGeometry(90, 56), mat(0xffffff, { map: boardTex })), -120, 165, -199));
    // luminárias (painéis no teto)
    this.ceilPanels = [];
    for (const x of [-90, 90]) {
      const p = at(box(60, 2, 60, new THREE.MeshBasicMaterial({ color: 0xfffbe8 })), x, 279, -30); R.add(p); this.ceilPanels.push(p);
      const l = new THREE.PointLight(0xfff4dd, 0.9, 0, 0); l.position.set(x, 260, -30); R.add(l); this.lights.push(l);
    }
    // ar-condicionado (split)
    const ac = new THREE.Group();
    ac.add(at(box(90, 28, 22, mat(0xf4f6f8, { rough: 0.4 })), 0, 0, 0));
    ac.add(at(box(80, 3, 1, mat(0x9aa4b0)), 0, -10, 11.2));
    const led = at(new THREE.Mesh(new THREE.SphereGeometry(1.2, 10, 8), new THREE.MeshBasicMaterial({ color: 0x3fb950 })), 34, 6, 11.3); ac.add(led); ac.userData.led = led;
    ac.position.set(130, 225, -188); R.add(ac); this.ac = ac;
    // armário de arquivos e planta
    const cab = new THREE.Group();
    cab.add(at(box(50, 130, 60, mat(0x6e7681, { metal: 0.5, rough: 0.4 })), 0, 65, 0));
    for (let i = 0; i < 4; i++) { cab.add(at(box(46, 1, 1, mat(0x30363d)), 0, 16 + i * 32, 30.3)); cab.add(at(box(12, 2.5, 2, mat(0xc9d1d9, { metal: 0.8 })), 0, 26 + i * 32, 31)); }
    cab.position.set(-205, 0, -160); R.add(cab); this.cabinet = cab;
    this.plant = this.makePlant(); this.plant.position.set(215, 0, -165); R.add(this.plant);
  }
  makePlant() {
    const g = new THREE.Group();
    g.add(at(cyl(16, 34, mat(0xa0522d, { rough: 0.8 }), 24, 12), 0, 17, 0));
    const lm = mat(0x2f8f46, { rough: 0.7 });
    for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(10, 10, 8), lm); l.scale.set(0.6, 1.6, 0.35); const a = i / 9 * Math.PI * 2; l.position.set(Math.cos(a) * 10, 52 + (i % 3) * 8, Math.sin(a) * 10); l.rotation.z = Math.cos(a) * 0.5; l.rotation.x = Math.sin(a) * 0.5; g.add(l); }
    return g;
  }

  /* ---------------- mesa ---------------- */
  buildDesk() {
    const g = new THREE.Group();
    const top = mat(0xe8dcc8, { rough: 0.6 }), legM = mat(0x30363d, { metal: 0.6, rough: 0.4 });
    g.add(at(box(150, 3, 80, top), 0, DESK_H - 1.5, -40));
    for (const x of [-71, 71]) g.add(at(box(4, DESK_H - 3, 72, legM), x, (DESK_H - 3) / 2, -40));
    g.add(at(box(138, 30, 2, legM), 0, DESK_H - 20, -78));
    // gaveteiro
    g.add(at(box(36, 58, 55, mat(0xd8cbb5, { rough: 0.6 })), 50, 30, -48));
    for (let i = 0; i < 3; i++) g.add(at(box(14, 2, 2, mat(0x8b949e, { metal: 0.8 })), 50, 48 - i * 18, -20));
    this.root.add(g); this.desk = g;
    // mesa lateral com impressora e fragmentadora
    const side = new THREE.Group();
    side.add(at(box(90, 3, 55, top), 0, 72.5, 0)); for (const x of [-42, 42]) for (const z of [-24, 24]) side.add(at(box(3, 71, 3, legM), x, 35.5, z));
    side.position.set(150, 0, -120); this.root.add(side); this.sideTable = side;
    const pr = new THREE.Group();
    pr.add(at(box(46, 26, 38, mat(0xf0f2f4, { rough: 0.4 })), 0, 13, 0));
    pr.add(at(box(40, 3, 12, mat(0x30363d)), 0, 20, 19)); pr.add(at(box(30, 1, 20, mat(0xf0f2f4)), 0, 27, -6));
    pr.add(at(box(8, 4, 1, mat(0x0d1117, { emissive: 0x1f6feb, ei: 0.4 })), 15, 22, 19.2));
    pr.position.set(132, 74, -120); this.root.add(pr); this.printer = pr;
    const sh = new THREE.Group();
    sh.add(at(box(34, 58, 26, mat(0x2b3038, { rough: 0.5 })), 0, 29, 0)); sh.add(at(box(24, 1.5, 2, mat(0x0d1117)), 0, 58.5, 4));
    const stex = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#2b3038'; c.fillRect(0, 0, w, h); text(c, 'FRAGMENTADORA', w / 2, h / 2, 28, '#e6edf3'); });
    const sl = new THREE.Mesh(new THREE.PlaneGeometry(26, 13), new THREE.MeshBasicMaterial({ map: stex })); sl.position.set(0, 38, 13.1); sh.add(sl);
    sh.position.set(215, 0, -95); this.root.add(sh); this.shredder = sh;
    // lixeiras
    this.trash = this.makeBin(0x5c6370, 'LIXO COMUM'); this.trash.position.set(-95, 0, -20); this.root.add(this.trash);
  }
  makeBin(color, label) {
    const g = new THREE.Group();
    g.add(at(cyl(14, 36, mat(color, { rough: 0.6 }), 24, 12), 0, 18, 0));
    const t = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#' + new THREE.Color(color).getHexString(); c.fillRect(0, 0, w, h); text(c, label, w / 2, h / 2, 30, '#fff'); });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(22, 5.5), new THREE.MeshBasicMaterial({ map: t })); p.position.set(0, 26, 13.6); g.add(p);
    return g;
  }

  /* ---------------- cadeira ---------------- */
  buildChair() {
    const c = new THREE.Group(), dark = mat(0x22262c, { rough: 0.6 }), metal = mat(0x8b949e, { metal: 0.8, rough: 0.3 });
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const leg = at(box(3, 2.5, 30, metal), Math.sin(a) * 14, 6, Math.cos(a) * 14); leg.rotation.y = a; c.add(leg); c.add(at(new THREE.Mesh(new THREE.SphereGeometry(2.6, 10, 8), dark), Math.sin(a) * 28, 2.6, Math.cos(a) * 28)); }
    this.chairPost = at(cyl(2.2, 1, metal, 16), 0, 0, 0); c.add(this.chairPost);
    this.chairSeat = new THREE.Group(); c.add(this.chairSeat);
    this.chairSeat.add(at(box(48, 7, 46, dark), 0, -3.5, 0));
    this.back = new THREE.Group(); this.back.position.set(0, 0, 21); this.chairSeat.add(this.back);
    // encosto em concha (curvo), que abraça as costas
    const A = 0.62, ri = 36, ro = 40, sh = new THREE.Shape();
    for (let i = 0; i <= 16; i++) { const a = -A + 2 * A * i / 16; const p = [ri * Math.sin(a), ri - ri * Math.cos(a)]; i ? sh.lineTo(...p) : sh.moveTo(...p); }
    for (let i = 16; i >= 0; i--) { const a = -A + 2 * A * i / 16; sh.lineTo(ro * Math.sin(a), ri - ro * Math.cos(a)); }
    const shellG = new THREE.ExtrudeGeometry(sh, { depth: 48, bevelEnabled: true, bevelThickness: 1.2, bevelSize: 1.2, bevelSegments: 3, curveSegments: 16 });
    shellG.rotateX(-Math.PI / 2);
    const shell = new THREE.Mesh(shellG, dark); shell.position.set(0, 11, -0.5); this.back.add(shell);
    const mesh = new THREE.Mesh(shellG, mat(0x3a4250, { rough: 0.95 })); mesh.scale.set(0.86, 0.84, 1); mesh.position.set(0, 14, -1); this.back.add(mesh);
    this.back.add(at(box(5, 14, 3, metal), 0, 5, 4.5));
    this.lumbar = at(box(30, 9, 2, mat(0x2b3038, { rough: 0.8 })), 0, 19, -1.5); this.back.add(this.lumbar);
    this.chair = c; c.position.set(0, 0, CHAIR_Z); this.root.add(c);
  }
  setChair(seatH, recline) {
    this.seatH = seatH; this.recline = recline;
    this.chairSeat.position.y = seatH;
    this.chairPost.scale.y = seatH - 10; this.chairPost.position.y = (seatH - 10) / 2 + 6;
    this.back.rotation.x = (recline - 90) * Math.PI / 180; // positivo = inclina para trás
  }

  /* ---------------- monitor ---------------- */
  buildMonitor() {
    const m = new THREE.Group(), dark = mat(0x16181c, { rough: 0.4, metal: 0.3 });
    m.add(at(box(24, 1.5, 18, dark), 0, 0.75, 0));
    this.monNeck = at(box(5, 1, 3, dark), 0, 0, -3); m.add(this.monNeck);
    this.monHead = new THREE.Group(); m.add(this.monHead);
    this.monHead.add(at(box(56, 34, 2.5, dark), 0, 0, 0));
    this.screenTex = canvasTex(1024, 600, () => { });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(53.5, 31.4), new THREE.MeshBasicMaterial({ map: this.screenTex, toneMapped: false }));
    scr.position.z = 1.3; this.monHead.add(scr); this.screenMesh = scr;
    this.postit = new THREE.Group();
    const pt = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#ffe066'; g.fillRect(0, 0, w, h); text(g, 'senha:', w / 2, 40, 22, '#333', 'center', 'normal'); text(g, 'Horiz@2026', w / 2, 80, 22, '#a00'); });
    this.postit.add(at(new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({ map: pt })), 0, 0, 0));
    this.postit.position.set(24, -12, 1.5); this.postit.rotation.z = 0.12; this.postit.visible = false; this.monHead.add(this.postit);
    m.position.set(0, DESK_H, -50); this.monitor = m; this.root.add(m);
    this.setMonitor(10, -40);
  }
  setMonitor(raise, z) {
    this.monRaise = raise; this.monZ = z;
    this.monitor.position.z = z;
    const neckH = 4 + raise;
    this.monNeck.scale.y = neckH; this.monNeck.position.y = 1.5 + neckH / 2;
    this.monHead.position.set(0, 1.5 + neckH + 17, 0);
  }
  screenTop() { return DESK_H + 1.5 + 4 + this.monRaise + 34; }
  screenCenterY() { return DESK_H + 1.5 + 4 + this.monRaise + 17; }

  /* ---------------- teclado e mouse ---------------- */
  buildKeyboard() {
    const k = new THREE.Group();
    const kt = canvasTex(512, 160, (g, w, h) => { g.fillStyle = '#1b1e23'; g.fillRect(0, 0, w, h); g.fillStyle = '#2d333b'; for (let r = 0; r < 5; r++) for (let c = 0; c < 15; c++) roundRect(g, 10 + c * 33, 10 + r * 29, 29, 25, 4), g.fill(); });
    const top = mat(0xffffff, { map: kt, rough: 0.6 }), side = mat(0x1b1e23);
    this.kbBody = new THREE.Mesh(new THREE.BoxGeometry(44, 2.2, 14), [side, side, top, side, side, side]);
    this.kbBody.position.y = 1.1; k.add(this.kbBody);
    this.kbFeet = new THREE.Group(); this.kbFeet.add(at(box(3, 2, 1, mat(0x111111)), -18, 0.3, -6.5)); this.kbFeet.add(at(box(3, 2, 1, mat(0x111111)), 18, 0.3, -6.5)); this.kbFeet.visible = false; k.add(this.kbFeet);
    this.wristRest = at(box(44, 2, 6, mat(0x3a4250, { rough: 0.9 })), 0, 1, 10.5); this.wristRest.visible = false; k.add(this.wristRest);
    k.position.set(0, DESK_H, -12); this.keyboard = k; this.root.add(k);
    const mouse = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), mat(0x22262c, { rough: 0.4 })); mouse.scale.set(3.2, 1.6, 5.4); mouse.position.set(32, DESK_H + 1.4, -12); this.root.add(mouse); this.mouse = mouse;
    this.setKeyboard(12, false);
  }
  kbY() { return DESK_H + (this.kbFeetUp ? 3 : 2.2); }
  setKeyboard(dist, feet) {
    this.kbDist = dist; this.kbFeetUp = feet;
    this.keyboard.position.z = -dist - 7; this.mouse.position.z = -dist - 7;
    this.kbFeet.visible = feet; this.kbBody.rotation.x = feet ? 0.12 : 0; this.kbBody.position.y = feet ? 1.9 : 1.1;
  }

  /* ---------------- objetos extras ---------------- */
  buildProps() {
    const R = this.root;
    this.footrest = new THREE.Group();
    const fr = at(box(42, 3, 32, mat(0x30363d, { rough: 0.7 })), 0, 6, 0); fr.rotation.x = -0.18; this.footrest.add(fr);
    this.footrest.add(at(box(36, 5, 4, mat(0x22262c)), 0, 2.5, -10));
    this.footrest.position.set(0, 0, -8); this.footrest.visible = false; R.add(this.footrest);
    // telefone fixo (ramal)
    const ph = new THREE.Group();
    ph.add(at(box(18, 5, 20, mat(0x2b3038, { rough: 0.5 })), 0, 2.5, 0)); this.handset = at(box(20, 4, 6, mat(0x22262c)), 0, 7, -5); ph.add(this.handset);
    const pdisp = canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#9fe0a0'; g.fillRect(0, 0, w, h); text(g, 'Ramal 201', w / 2, h / 2, 22, '#123'); });
    const pd = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), new THREE.MeshBasicMaterial({ map: pdisp })); pd.rotation.x = -Math.PI / 2 + 0.3; pd.position.set(0, 5.2, 4); ph.add(pd);
    ph.position.set(-55, DESK_H, -50); R.add(ph); this.deskPhone = ph;
    // celular
    this.cellTex = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); });
    const cell = new THREE.Group();
    cell.add(at(box(8, 0.8, 16, mat(0x111111, { metal: 0.4, rough: 0.3 })), 0, 0.4, 0));
    const cs = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 15), new THREE.MeshBasicMaterial({ map: this.cellTex, toneMapped: false })); cs.rotation.x = -Math.PI / 2; cs.position.y = 0.82; cell.add(cs);
    cell.position.set(-42, DESK_H, -22); cell.rotation.y = 0.25; R.add(cell); this.cell = cell;
    // caneca
    const mug = new THREE.Group(); mug.add(at(cyl(4, 10, mat(0x1f6feb, { rough: 0.4 }), 20), 0, 5, 0)); const hd = new THREE.Mesh(new THREE.TorusGeometry(3, 0.7, 8, 16), mat(0x1f6feb)); hd.position.set(4.5, 5, 0); mug.add(hd);
    mug.position.set(56, DESK_H, -14); R.add(mug); this.mug = mug;
  }

  /* estado padrão do escritório (cada aula muda o que precisa) */
  reset() {
    this.setDusk(false); this.setCeiling(true); this.setClock('14:10');
    this.screen(['Instituto Horizonte', 'Secretaria Executiva']);
    this.postit.visible = false; this.footrest.visible = false; this.wristRest.visible = false;
    this.ac.userData.led.material.color.set(0x3fb950);
    this.person.root.visible = true; this.mug.visible = true;
    this.setChair(52, 100); this.setMonitor(8, -42); this.setKeyboard(10, false);
    this.chair.position.set(0, 0, CHAIR_Z); this.chair.rotation.set(0, 0, 0);
    this.cellScreen(null); this.handset.position.set(0, 7, -5); this.handset.rotation.set(0, 0, 0);
    this.cell.position.set(-42, DESK_H, -22); this.keyboard.visible = true;
    this.posePerson({ h: 165, footrest: false });
  }
  posePerson(o) {
    return this.person.pose({ h: o.h, seatH: this.seatH, recline: this.recline, monTop: this.screenTop(), monZ: this.monZ, kbY: this.kbY(), kbDist: this.kbDist, footrest: this.footrest.visible });
  }
  cellScreen(draw) {
    const g = this.cellTex.userData.ctx, W = 256, H = 512;
    if (!draw) { g.fillStyle = '#0b0d10'; g.fillRect(0, 0, W, H); } else draw(g, W, H);
    this.cellTex.needsUpdate = true;
  }

  /* ---------------- telas e relógio ---------------- */
  screen(lines, o = {}) {
    const g = this.screenTex.userData.ctx, W = 1024, H = 600;
    if (o.draw) { o.draw(g, W, H); this.screenTex.needsUpdate = true; return; }
    if (o.off) { g.fillStyle = '#050608'; g.fillRect(0, 0, W, H); this.screenTex.needsUpdate = true; return; }
    const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#0d2a4a'); gr.addColorStop(1, '#1b4f8a');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    lines.forEach((l, i) => text(g, l, W / 2, H / 2 - (lines.length - 1) * 35 + i * 70, i === 0 ? 64 : 40, '#fff'));
    this.screenTex.needsUpdate = true;
  }
  setClock(hm) {
    const [h, m] = hm.split(':').map(Number), g = this.clockTex.userData.ctx;
    g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#30363d'; g.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = '#30363d'; g.fillRect(128 + Math.sin(a) * 100 - 3, 128 - Math.cos(a) * 100 - 8, 6, 16); }
    const hand = (ang, len, wdt) => { g.save(); g.translate(128, 128); g.rotate(ang); g.fillStyle = '#111'; g.fillRect(-wdt / 2, -len, wdt, len); g.restore(); };
    hand(((h % 12) + m / 60) / 12 * Math.PI * 2, 60, 10); hand(m / 60 * Math.PI * 2, 95, 6);
    this.clockTex.needsUpdate = true;
  }
  setDusk(on) {
    const g = this.skyTex.userData.ctx, gr = g.createLinearGradient(0, 0, 0, 256);
    if (on) { gr.addColorStop(0, '#1c2550'); gr.addColorStop(0.6, '#e06c3c'); gr.addColorStop(1, '#f6b26b'); } else { gr.addColorStop(0, '#7fb6ea'); gr.addColorStop(1, '#d9ecfb'); }
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256); this.skyTex.needsUpdate = true;
  }
  setCeiling(on) { this.lights.forEach(l => l.intensity = on ? 0.9 : 0); this.ceilPanels.forEach(p => p.material.color.set(on ? 0xfffbe8 : 0x555555)); }
}

/* ---------------- pessoa sentada (manequim) ---------------- */
export const CHAIR_Z = 6;
export class Person {
  constructor() {
    this.root = new THREE.Group();
    const skin = mat(0xe0b48e, { rough: 0.7 }), shirt = mat(0x2f6db5, { rough: 0.7 }), pants = mat(0x2b3038, { rough: 0.8 }), shoe = mat(0x111111);
    this.mats = { skin, shirt, pants };
    const seg = (r, len, m) => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.1, len - 2 * r), 6, 12), m); c.position.y = -len / 2; g.add(c); g.userData.mesh = c; return g; };
    this.torso = seg(13, 50, shirt); this.torso.userData.mesh.scale.set(1.15, 1, 0.75); this.root.add(this.torso);
    this.neck = new THREE.Group(); this.neck.position.y = -50; this.torso.add(this.neck);
    this.head = new THREE.Group(); this.neck.add(this.head);
    const hm = new THREE.Mesh(new THREE.SphereGeometry(10, 20, 14), skin); hm.position.set(0, -14, 0); hm.scale.set(0.9, 1.1, 1); this.head.add(hm);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(10.4, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), mat(0x3b2a20, { rough: 0.9 })); hair.position.set(0, -15, 1.5); hair.rotation.x = Math.PI - 0.35; this.head.add(hair);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(1.6, 8, 6), skin); nose.position.set(0, -14, -9.4); this.head.add(nose); this.nose = nose;
    this.limbs = {};
    for (const sd of [-1, 1]) {
      const sh = new THREE.Group(); sh.position.set(sd * 18.5, -46, 0); this.torso.add(sh);
      const up = seg(4.6, 30, shirt); sh.add(up);
      const fo = seg(4, 27, skin); fo.position.y = -30; up.add(fo);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(4, 10, 8), skin); hand.scale.set(1, 0.6, 1.7); hand.position.y = -29; fo.add(hand);
      const hip = new THREE.Group(); hip.position.set(sd * 9, 0, 0); this.root.add(hip);
      const th = seg(7.5, 43, pants); hip.add(th);
      const sn = seg(5.5, 45, pants); sn.position.y = -43; th.add(sn);
      const ft = new THREE.Group(); ft.position.y = -45; sn.add(ft);
      ft.add(at(box(9, 6, 24, shoe), 0, -1, -8));
      this.limbs[sd] = { sh, up, fo, hip, th, sn, ft };
    }
  }
  /* Calcula a postura (geometria simplificada no plano lateral) e posiciona o manequim.
     o: { h, seatH, recline, monTop, monZ, kbY, kbDist, footrest } */
  pose(o) {
    const s = o.h / 165, R = this.root;
    R.scale.setScalar(s);
    // o tronco acompanha o encosto: as costas encostam no apoio lombar, sem atravessá-lo
    const lean = (o.recline - 90) * Math.PI / 180;
    const backZ = CHAIR_Z + 21, depth = 13 * 0.75 * s, gap = 0.4, front = 2.5;
    const hip = V(0, o.seatH + 7 * s, backZ + 7 * s * Math.tan(lean) - (front + depth + gap) / Math.cos(lean));
    R.position.copy(hip);
    // tronco: aponta para cima, inclinado para trás (z+) pelo encosto
    this.torso.rotation.set(lean, 0, Math.PI);
    const up = V(0, Math.cos(lean), Math.sin(lean));
    const shoulder = hip.clone().addScaledVector(up, 46 * s);
    const eye = hip.clone().addScaledVector(up, 65 * s).add(V(0, 0, -7 * s));
    // cabeça olhando para o centro da tela
    const scrY = o.monTop - 17, scrZ = o.monZ;
    const lookDown = Math.atan2(eye.y - scrY, eye.z - scrZ);
    this.head.rotation.set(lean + THREE.MathUtils.clamp(lookDown, -0.6, 0.9), 0, 0);
    R.updateMatrixWorld(true);
    // braços: IK de dois segmentos no plano lateral
    const L1 = 30 * s, L2 = 27 * s;
    const hand = V(0, o.kbY + 3, -o.kbDist + 2);
    const dz = hand.z - shoulder.z, dy = hand.y - shoulder.y;
    let d = Math.hypot(dz, dy); const reach = d > L1 + L2 - 1; d = Math.min(d, L1 + L2 - 1);
    const base = Math.atan2(dy, dz);
    const b = Math.acos(THREE.MathUtils.clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    const e1 = V(0, shoulder.y + Math.sin(base + b) * L1, shoulder.z + Math.cos(base + b) * L1);
    const e2 = V(0, shoulder.y + Math.sin(base - b) * L1, shoulder.z + Math.cos(base - b) * L1);
    // cotovelo para baixo e para trás
    const elbow = (e1.y - e1.z * 0.3) < (e2.y - e2.z * 0.3) ? e1 : e2;
    const C = Math.acos(THREE.MathUtils.clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1)) * 180 / Math.PI;
    const upperFwd = Math.atan2(shoulder.z - elbow.z, shoulder.y - elbow.y) * 180 / Math.PI; // >0: braço para a frente
    const handHand = hand.clone(); if (reach) { handHand.copy(elbow).add(hand.clone().sub(elbow).setLength(L2)); }
    for (const sd of [-1, 1]) {
      const L = this.limbs[sd];
      L.up.quaternion.identity(); L.fo.quaternion.identity(); R.updateMatrixWorld(true);
      const sx = L.sh.getWorldPosition(V(0, 0, 0)).x;
      aimDown(L.up, elbow.clone().setX(sx * 1.08)); R.updateMatrixWorld(true);
      aimDown(L.fo, handHand.clone().setX(sx * 0.62)); R.updateMatrixWorld(true);
    }
    // pernas
    const floorY = o.footrest ? 10 : 0;
    const shin = 45 * s, ankleUp = 6 * s;
    let knee = V(0, o.seatH + 6 * s, hip.z - 43 * s);
    let foot, dangling = false, kneeHigh = false;
    const drop = knee.y - (floorY + ankleUp);
    if (drop > shin + 3) { dangling = true; foot = V(0, knee.y - shin, knee.z + 2); }
    else if (drop < shin - 6) {
      kneeHigh = true;
      knee.y = Math.min(knee.y + (shin - drop) * 0.6, o.seatH + 20 * s);
      const dy2 = knee.y - (floorY + ankleUp); const dz2 = Math.sqrt(Math.max(0, shin * shin - dy2 * dy2));
      foot = V(0, floorY + ankleUp, knee.z - dz2 * 0.7);
    } else {
      const dy2 = Math.min(drop, shin); const dz2 = Math.sqrt(Math.max(0, shin * shin - dy2 * dy2));
      foot = V(0, knee.y - dy2, knee.z - dz2);
    }
    for (const sd of [-1, 1]) {
      const L = this.limbs[sd];
      L.th.quaternion.identity(); L.sn.quaternion.identity(); L.ft.quaternion.identity(); R.updateMatrixWorld(true);
      const kx = L.hip.getWorldPosition(V(0, 0, 0)).x;
      aimDown(L.th, knee.clone().setX(kx)); R.updateMatrixWorld(true);
      aimDown(L.sn, foot.clone().setX(kx)); R.updateMatrixWorld(true);
      // pé paralelo ao chão
      const wq = L.ft.parent.getWorldQuaternion(new THREE.Quaternion()).invert();
      L.ft.quaternion.copy(wq);
    }
    R.updateMatrixWorld(true);
    return { s, hip, eye, shoulder, elbow, hand, elbowAngle: C, upperFwd, reach, dangling, kneeHigh, foot, knee, floorY, lean };
  }
}
function aimDown(obj, targetWorld) {
  // gira obj (cujo eixo é -y local) para apontar para targetWorld
  const p = obj.getWorldPosition(new THREE.Vector3());
  const dir = targetWorld.clone().sub(p).normalize();
  const parentQ = obj.parent.getWorldQuaternion(new THREE.Quaternion());
  const localDir = dir.applyQuaternion(parentQ.invert());
  obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), localDir);
}
