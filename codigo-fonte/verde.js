/* Aula 13 – Escritório sustentável */
import * as THREE from 'three';
import { V, esc, mat, box, cyl, at, canvasTex, text } from './util3d.js';
import { DESK_H } from './office.js';

const WATTS = { monitores: 25, ar: 1400, luzes: 80, impressora: 300, carregador: 0.3, pilhas: 0, toner: 0 };

export class Verde {
  constructor(app) { this.app = app; this.id = '13'; this.D = app.D.verde; }

  enter() {
    const A = this.app, O = A.office;
    O.reset(); O.person.root.visible = false;
    O.setDusk(true); O.setClock('18:30'); O.setCeiling(true);
    A.hemi.intensity = 0.3; A.sun.intensity = 0.35; A.sun.color.set(0xffb27a); A.scene.environmentIntensity = 0.35;
    this.fixed = new Set(); this.areas = {}; this.anims = []; this.sheets = []; this.printT = 0;
    this.g = new THREE.Group(); A.scene.add(this.g);
    this.build();
    this.render(); this.reframe(true);
  }
  exit() {
    const A = this.app; A.hemi.intensity = 0.7; A.sun.intensity = 1.2; A.sun.color.set(0xffffff); A.scene.environmentIntensity = 1;
    A.office.windowPane.position.z = -44;
    A.scene.remove(this.g); this.g.traverse(o => o.element?.remove()); A.office.reset();
  }
  reframe(now) { this.app.flyTo(V(5, 105, -110), V(-25, 200, 270), now ? 0.01 : 0.9); }

  build() {
    const O = this.app.office, g = this.g, H = this.hot = {};
    // monitor ligado (proteção de tela)
    O.screen(null, { draw: (c, W, Hh) => { const gr = c.createLinearGradient(0, 0, W, Hh); gr.addColorStop(0, '#3a1c71'); gr.addColorStop(0.5, '#d76d77'); gr.addColorStop(1, '#ffaf7b'); c.fillStyle = gr; c.fillRect(0, 0, W, Hh); text(c, 'Instituto Horizonte', W / 2, Hh / 2, 60, '#fff'); } });
    H.monitores = [O.screenMesh];
    // ar-condicionado + janela aberta + fluxo de ar
    O.windowPane.position.z = 24;
    this.air = new THREE.Group();
    const am = new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.45, depthWrite: false });
    for (let i = 0; i < 26; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(5, 0.4, 0.4), am); p.userData.k = Math.random(); p.userData.x = (Math.random() - 0.5) * 70; this.air.add(p); }
    this.air.position.copy(O.ac.position); g.add(this.air);
    H.ar = [O.ac, O.windowPane];
    // interruptor de luz
    const sw = new THREE.Group();
    sw.add(at(box(9, 13, 1.2, mat(0xf4f4f4)), 0, 0, 0)); this.swKey = at(box(3.5, 6, 1.6, mat(0xe0e0e0)), 0, 0, 0.6); sw.add(this.swKey); this.swKey.rotation.x = -0.25;
    sw.position.set(235, 120, -199); g.add(sw);
    const lsw = this.app.label('💡 interruptor', 'lbl small'); lsw.position.set(235, 132, -199); g.add(lsw);
    H.luzes = [sw, ...O.ceilPanels];
    // impressora imprimindo
    this.pile = new THREE.Group(); const sm = mat(0xffffff, { rough: 0.9 });
    for (let i = 0; i < 18; i++) { const s = at(box(21, 0.25, 29.7, sm), (Math.random() - 0.5) * 2, i * 0.28, (Math.random() - 0.5) * 2); s.rotation.y = (Math.random() - 0.5) * 0.2; this.pile.add(s); }
    this.pile.position.set(178, 74.2, -118); g.add(this.pile);
    this.sheet = at(box(21, 0.25, 29.7, sm), 0, 0, 0); g.add(this.sheet);
    const lpr = this.app.label('🖨️ imprimindo e-mails… 47 páginas', 'lbl small'); lpr.position.copy(O.printer.position).add(V(0, 38, 0)); g.add(lpr); this.lpr = lpr;
    H.impressora = [O.printer, this.pile, this.sheet];
    // pilhas e mouse no lixo comum
    this.pilhas = new THREE.Group();
    for (let i = 0; i < 5; i++) { const b = cyl(0.7, 5, mat(i % 2 ? 0x1f6feb : 0xd29922, { metal: 0.6 }), 12); b.rotation.z = Math.PI / 2; b.rotation.y = i; b.position.set((i - 2) * 2.2, 0.7, (i % 3 - 1) * 2); this.pilhas.add(b); }
    const ms = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), mat(0x888888)); ms.scale.set(3.2, 1.6, 5.4); ms.position.set(4, 1.5, 3); ms.rotation.y = 0.7; this.pilhas.add(ms);
    this.pilhas.position.copy(O.trash.position).add(V(0, 36, 0)); g.add(this.pilhas);
    H.pilhas = [this.pilhas, O.trash];
    // toner usado no chão
    this.toner = new THREE.Group(); this.toner.add(at(box(34, 9, 10, mat(0x111111, { rough: 0.4 })), 0, 4.5, 0)); this.toner.add(at(box(30, 1.5, 3, mat(0x2b6cb0)), 0, 9.5, 0));
    this.toner.position.set(118, 0, -78); this.toner.rotation.y = 0.5; g.add(this.toner);
    H.toner = [this.toner];
    // carregador na tomada
    this.charger = new THREE.Group();
    this.charger.add(at(box(8, 10, 1, mat(0xf2f2f2)), 0, 0, 0)); this.charger.add(at(box(4, 5, 4, mat(0x222222)), 0, -0.5, 2.5));
    const cab = cyl(0.35, 28, mat(0x222222), 8); cab.position.set(0, -15, 3.5); this.charger.add(cab);
    this.charger.position.set(-140, 32, -199.5); g.add(this.charger);
    H.carregador = [this.charger];
    // caixa de coleta (aparece quando for usada)
    this.coleta = new THREE.Group();
    this.coleta.add(at(box(40, 34, 30, mat(0x2ea043, { rough: 0.7 })), 0, 17, 0));
    const t = canvasTex(256, 128, (c, W, Hh) => { c.fillStyle = '#2ea043'; c.fillRect(0, 0, W, Hh); text(c, '♻ COLETA DE', W / 2, 44, 28, '#fff'); text(c, 'ELETRÔNICOS', W / 2, 86, 28, '#fff'); });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(36, 18), new THREE.MeshBasicMaterial({ map: t })); pl.position.set(0, 20, 15.1); this.coleta.add(pl);
    this.coleta.position.set(-135, 0, -95); this.coleta.rotation.y = 0.3; this.coleta.visible = false; g.add(this.coleta);
    // rótulos "?" nos pontos (ajudam a achar)
    this.qm = {};
    const pos = { monitores: () => V(0, O.screenTop() + 8, O.monZ), ar: () => O.ac.position.clone().add(V(0, 22, 0)), luzes: () => sw.position.clone().add(V(0, 22, 0)), impressora: () => O.printer.position.clone().add(V(0, 50, 0)), pilhas: () => this.pilhas.position.clone().add(V(0, 12, 0)), toner: () => this.toner.position.clone().add(V(0, 18, 0)), carregador: () => this.charger.position.clone().add(V(0, 12, 0)) };
    for (const k in pos) { const l = this.app.label('?', 'lbl q'); l.position.copy(pos[k]()); g.add(l); this.qm[k] = l; }
  }

  pickables() { return Object.entries(this.hot).filter(([k]) => !this.fixed.has(k)).flatMap(([, v]) => v); }
  which(o) { for (const [k, arr] of Object.entries(this.hot)) for (let x = o; x; x = x.parent) if (arr.includes(x)) return k; return null; }
  hoverText(o) { const k = this.which(o); return k && !this.fixed.has(k) ? 'Clique para corrigir' : null; }
  onPick(o) { const k = this.which(o); if (k && !this.fixed.has(k)) this.fix(k); }

  fix(k) {
    const O = this.app.office, it = this.D.itens.find(i => i.id === k);
    this.fixed.add(k); this.qm[k].element.className = 'lbl q ok'; this.qm[k].element.textContent = '✔';
    if (k === 'monitores') O.screen(null, { off: true });
    if (k === 'ar') { this.anims.push({ f: (e) => { O.windowPane.position.z = 24 - 68 * e; }, t: 0 }); O.ac.userData.led.material.color.set(0x5a1010); }
    if (k === 'luzes') { O.setCeiling(false); this.swKey.rotation.x = 0.25; }
    if (k === 'impressora') { this.lpr.element.textContent = '🖨️ parada · padrão: frente e verso'; this.sheet.visible = false; }
    if (k === 'pilhas' || k === 'toner') {
      this.coleta.visible = true;
      const obj = k === 'pilhas' ? this.pilhas : this.toner, from = obj.position.clone(), to = this.coleta.position.clone().add(V(0, 30, 0));
      this.anims.push({ f: (e) => { obj.position.lerpVectors(from, to, e); obj.position.y += Math.sin(e * Math.PI) * 40; if (e >= 1) obj.visible = false; }, t: 0 });
    }
    if (k === 'carregador') { const from = this.charger.position.clone(); this.anims.push({ f: (e) => { this.charger.position.copy(from).add(V(0, 0, e * 12)); if (e >= 1) this.charger.visible = false; }, t: 0 }); }
    this.app.toast('✔ <b>' + esc(it.nome) + '</b><br>' + esc(it.acao), 'ok', 3200);
    this.render();
  }
  tick(dt, t) {
    for (const a of this.anims) { a.t = Math.min(1, a.t + dt / 0.9); a.f(a.t * a.t * (3 - 2 * a.t)); }
    this.anims = this.anims.filter(a => a.t < 1);
    if (!this.fixed.has('ar')) for (const p of this.air.children) { const k = (p.userData.k + t * 0.35) % 1; p.position.set(p.userData.x, -14 - k * 90, 14 + k * 70); p.material.opacity = 0.45 * (1 - k); }
    else this.air.visible = false;
    if (!this.fixed.has('impressora')) {
      const O = this.app.office, k = (t * 0.6) % 1, pr = O.printer.position;
      this.sheet.position.set(pr.x + 6 + k * 40, pr.y + 22 - k * 20 + Math.sin(k * Math.PI) * 6, pr.z + 2);
      this.sheet.rotation.z = -0.3 * (1 - k);
      if (k < this.lastK) { const s = this.pile.children[0].clone(); s.position.set((Math.random() - 0.5) * 2, this.pile.children.length * 0.28, (Math.random() - 0.5) * 2); s.rotation.y = (Math.random() - 0.5) * 0.25; if (this.pile.children.length < 60) this.pile.add(s); }
      this.lastK = k;
    }
  }

  watts() { return Object.keys(WATTS).filter(k => !this.fixed.has(k)).reduce((a, k) => a + WATTS[k], 0); }
  render() {
    const D = this.D, n = this.fixed.size, T = D.itens.length, w = this.watts();
    const kwh = w * 14 / 1000; // 18h30 até 8h30
    const rows = D.itens.filter(i => this.fixed.has(i.id));
    this.app.panel('<h2>🌿 Aula 13 – Escritório sustentável</h2>' +
      '<details class="intro" open><summary>Missão</summary><p>São 18h30 e todo mundo já foi embora. Clique nos <b>' + T + ' desperdícios</b> para corrigi-los. Cada correção vira uma linha do <b>plano de ação</b> pedido no briefing.</p></details>' +
      '<div class="card"><small class="muted">Briefing da diretoria</small><br>' + esc(D.briefing) + '</div>' +
      '<div class="meter"><div><small>Consumo desnecessário agora</small><b>' + fmt(w, w < 10 && w > 0 ? 1 : 0) + ' W</b></div><div><small>Se ficar assim até 8h30</small><b>≈ ' + fmt(kwh, 1) + ' kWh</b></div></div>' +
      '<div class="prog"><span style="width:' + (n / T * 100) + '%"></span></div><p class="small">' + n + '/' + T + ' corrigidos · valores aproximados, só para comparação.</p>' +
      '<h4>Plano de ação (Meta / Ação / Prazo / Área)</h4>' +
      (rows.length ? '<table class="areas plan"><tr><th>Meta</th><th>Ação</th><th>Prazo</th><th>Área responsável</th></tr>' + rows.map(i => '<tr><td>' + esc(i.meta) + '</td><td>' + esc(i.acao) + '</td><td>' + esc(i.prazo) + '</td><td><select data-area="' + i.id + '"><option value="">— escolha —</option>' + D.areas.map(a => '<option' + (this.areas[i.id] === a ? ' selected' : '') + '>' + esc(a) + '</option>').join('') + '</select>' + (this.checked && this.areas[i.id] ? (this.areas[i.id] === i.area ? ' ✔' : '<br><small class="muted">sugestão: ' + esc(i.area) + '</small>') : '') + '</td></tr>').join('') + '</table>' : '<p class="muted small">A tabela começa a ser preenchida quando você corrigir o primeiro item.</p>') +
      (n === T ? '<div class="done">🎉 Escritório pronto para a noite! Consumo desnecessário zerado.</div>' : '') +
      '<div class="btns">' + (n === T ? '<button data-act="conf">✔ Conferir áreas</button>' : '<button data-act="dica">💡 Dica</button>') + '<button data-act="csv"' + (rows.length ? '' : ' disabled') + '>⬇ Exportar CSV</button><button data-act="copy"' + (rows.length ? '' : ' disabled') + '>📋 Copiar tabela</button></div>' +
      '<details><summary>Perguntas para fixação</summary><ol>' + D.fixacao.map(q => '<li>' + esc(q) + '</li>').join('') + '</ol></details>');
    document.querySelectorAll('select[data-area]').forEach(s => s.onchange = () => { this.areas[s.dataset.area] = s.value; if (this.checked) this.render(); });
  }
  table() { return [['Meta', 'Ação', 'Prazo', 'Área responsável']].concat(this.D.itens.filter(i => this.fixed.has(i.id)).map(i => [i.meta, i.acao, i.prazo, this.areas[i.id] || ''])); }
  act(a) {
    if (a === 'csv') {
      const csv = '﻿' + this.table().map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(';')).join('\r\n');
      const el = document.createElement('a'); el.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); el.download = 'Plano_Sustentabilidade.csv'; el.click(); setTimeout(() => URL.revokeObjectURL(el.href), 2000);
    } else if (a === 'copy') {
      const tsv = this.table().map(r => r.join('\t')).join('\n');
      navigator.clipboard?.writeText(tsv).then(() => this.app.toast('Tabela copiada: cole no Word ou no Excel.', 'ok'), () => this.app.toast('Não foi possível copiar.', 'warn'));
    } else if (a === 'conf') {
      const sem = this.D.itens.filter(i => !this.areas[i.id]).length;
      if (sem) { this.app.toast('Escolha a área responsável de todas as linhas (' + sem + ' faltando).', 'warn'); return; }
      this.checked = true; const ok = this.D.itens.filter(i => this.areas[i.id] === i.area).length;
      this.app.toast(ok + '/' + this.D.itens.length + ' iguais à sugestão. As outras não estão "erradas": justifique a sua escolha!', 'info', 5000);
      this.render();
    } else if (a === 'dica') {
      const k = Object.keys(this.hot).find(k => !this.fixed.has(k)); if (!k) return;
      const p = this.qm[k].position.clone(); this.app.flyTo(p, p.clone().add(V(60, 40, 110)));
    }
  }
}
function fmt(v, d = 0) { return v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }); }
