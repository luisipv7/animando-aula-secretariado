/* Aula 01 – Estação ergonômica (NR-17) */
import * as THREE from 'three';
import { V, esc } from './util3d.js';
import { CHAIR_Z } from './office.js';

const INICIAL = { h: 165, seat: 40, raise: 0, mon: 62, kb: 24, rec: 120, feet: true, wrist: false, footrest: false };

export class Ergo {
  constructor(app) { this.app = app; this.id = '01'; this.D = app.D.ergo; }

  enter() {
    const A = this.app, O = A.office;
    O.reset();
    this.st = { ...INICIAL }; this.pausa = false; this.anim = null; this.won = false; this.wonHeights = new Set();
    this.g = new THREE.Group(); A.scene.add(this.g);
    // linhas de visão
    this.sight = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 0, 1)]), new THREE.LineBasicMaterial({ color: 0x3fb950 }));
    this.level = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, 0, 1)]), new THREE.LineDashedMaterial({ color: 0xe3b341, dashSize: 2, gapSize: 1.5 }));
    this.g.add(this.sight, this.level);
    // marcadores no corpo
    this.marks = {};
    for (const id of ['monitor', 'punhos', 'coluna', 'cotovelos']) { const l = A.label('', 'lbl mark'); this.g.add(l); this.marks[id] = l; }
    this.measure = A.label('', 'lbl small'); this.g.add(this.measure);
    this.render(); this.apply(); this.reframe(true);
  }
  exit() { this.app.scene.remove(this.g); this.g.traverse(o => o.element?.remove()); this.app.office.reset(); }
  reframe(now) { this.app.flyTo(V(0, 88, -12), V(205, 150, 95), now ? 0.01 : 0.9); }
  pickables() { return []; }

  /* ---------- modelo ---------- */
  apply() {
    const O = this.app.office, st = this.st;
    O.setChair(st.seat, st.rec); O.setKeyboard(st.kb, st.feet);
    O.wristRest.visible = st.wrist; O.footrest.visible = st.footrest;
    const monZ = -st.mon;
    O.setMonitor(st.raise, monZ);
    const m = this.m = O.posePerson({ h: st.h });
    this.realDist = m.eye.z - (monZ + 1.5);
    O.footrest.position.z = Math.min(m.foot.z - 6, -2);
    this.evaluate(); this.updateViz();
    const dd = document.getElementById('distOut'); if (dd) dd.textContent = 'Olhos ↔ tela agora: ' + Math.round(this.realDist) + ' cm (ideal 50 a 70)';
  }
  evaluate() {
    const O = this.app.office, st = this.st, m = this.m, T = this.D.dicas;
    const top = O.screenTop(), dTop = top - m.eye.y, dist = this.realDist;
    const r = {};
    let why = [];
    if (dTop > 2) why.push(T.monitorAlto); else if (dTop < -6) why.push(T.monitorBaixo);
    if (dist < 50) why.push(T.monitorPerto); else if (dist > 70) why.push(T.monitorLonge);
    r.monitor = { ok: !why.length, why, info: 'Topo da tela ' + fmtSigned(dTop) + ' cm em relação aos olhos · distância ' + Math.round(dist) + ' cm' };
    why = [];
    if (st.feet) why.push(T.punhosPes);
    if (!st.wrist) why.push(T.punhosApoio);
    r.punhos = { ok: !why.length, why, info: (st.feet ? 'teclado inclinado' : 'teclado plano') + ' · ' + (st.wrist ? 'com apoio' : 'sem apoio') };
    why = [];
    if (m.dangling) why.push(T.pesPendurados);
    if (m.kneeHigh) why.push(T.joelhosAltos);
    if (st.rec < 95 || st.rec > 110) why.push(T.encosto);
    r.coluna = { ok: !why.length, why, info: 'Encosto ' + st.rec + '° · ' + (m.dangling ? 'pés no ar' : m.kneeHigh ? 'joelhos acima do quadril' : st.footrest ? 'pés no apoio' : 'pés no chão') };
    why = [];
    const hy = m.hand.y - m.elbow.y;
    if (m.reach || m.upperFwd > 25) why.push(T.tecladoLonge);
    else if (m.elbowAngle < 82 || m.elbowAngle > 112 || hy > 7 || hy < -4) why.push(T.cotovelos);
    r.cotovelos = { ok: !why.length, why, info: 'Cotovelo ≈ ' + Math.round(m.elbowAngle) + '° · braço ' + Math.round(Math.max(0, m.upperFwd)) + '° à frente' };
    r.pausas = { ok: this.pausa, why: this.pausa ? [] : [T.pausas], info: this.pausa ? 'pausa feita' : 'nenhuma pausa ainda' };
    this.r = r;
    this.updateChecklist();
  }
  updateViz() {
    const O = this.app.office, m = this.m, r = this.r;
    const scr = V(0, O.screenCenterY(), O.monZ + 1.5);
    const eye = m.eye.clone().setX(4);
    this.sight.geometry.setFromPoints([eye, scr.clone().setX(4)]); this.sight.material.color.set(r.monitor.ok ? 0x3fb950 : 0xf85149);
    this.level.geometry.setFromPoints([eye, V(4, eye.y, O.monZ - 4)]); this.level.computeLineDistances();
    const put = (id, p, txt) => { const l = this.marks[id]; l.position.copy(p); l.element.className = 'lbl mark ' + (r[id].ok ? 'ok' : 'bad'); l.element.innerHTML = (r[id].ok ? '✔ ' : '✖ ') + txt; };
    put('monitor', m.eye.clone().add(V(22, 14, 0)), 'Olhos / tela');
    put('punhos', m.hand.clone().add(V(26, -4, 8)), 'Punhos');
    put('coluna', m.hip.clone().add(V(10, 38, 26)), 'Coluna e pés');
    put('cotovelos', m.elbow.clone().add(V(26, -4, 0)), 'Cotovelos ' + Math.round(m.elbowAngle) + '°');
    this.measure.position.copy(eye.clone().lerp(scr, 0.5).add(V(0, 6, 0)));
    this.measure.element.textContent = Math.round(this.realDist) + ' cm';
  }

  /* ---------- painel ---------- */
  render() {
    const st = this.st;
    const sl = (id, nome, min, max, un, ajuda) => '<div class="sl"><label for="sl_' + id + '"><span>' + nome + '</span><b id="v_' + id + '"></b></label><input type="range" id="sl_' + id + '" min="' + min + '" max="' + max + '" step="1" value="' + st[id] + '" aria-label="' + nome + '"><small class="muted">' + ajuda + '</small></div>';
    const tg = (id, nome) => '<label class="tg"><input type="checkbox" id="tg_' + id + '"' + (st[id] ? ' checked' : '') + '> ' + nome + '</label>';
    this.app.panel('<h2>🪑 Aula 01 – Estação ergonômica</h2>' +
      '<details class="intro"><summary>Missão</summary><p>A nova colaboradora da secretaria reclama de dor no pescoço, nos punhos e nas costas. Ajuste a estação de trabalho até os <b>5 itens da NR-17</b> ficarem verdes. Depois troque a altura da pessoa e refaça: o ajuste certo depende do corpo!</p></details>' +
      '<h4>Altura da pessoa</h4><div class="seg" id="segH">' + this.D.alturas.map(h => '<button data-act="h" data-h="' + h + '"' + (h === st.h ? ' class="on"' : '') + '>' + (h / 100).toFixed(2).replace('.', ',') + ' m</button>').join('') + '</div>' +
      '<h4>Ajustes</h4>' +
      sl('seat', 'Altura do assento', 38, 58, 'cm', 'Cadeira com regulagem a gás.') +
      sl('raise', 'Altura do monitor', 0, 25, 'cm', 'Suporte do monitor (ou uma pilha de livros).') +
      sl('mon', 'Monitor: distância da borda da mesa', 15, 70, 'cm', '<span id="distOut"></span>') +
      sl('kb', 'Teclado: distância da borda', 0, 30, 'cm', 'Quanto o teclado está "para dentro" da mesa.') +
      sl('rec', 'Inclinação do encosto', 90, 125, '°', '90° = encosto reto.') +
      '<div class="tgs">' + tg('feet', 'Pezinhos do teclado levantados') + tg('wrist', 'Apoio de punho') + tg('footrest', 'Apoio para os pés') + '</div>' +
      '<h4>Checklist NR-17 <span id="score" class="pill"></span></h4><div id="chk"></div>' +
      '<div class="btns"><button class="pri" data-act="pausa">🤸 Fazer pausa ativa</button><button data-act="reset">↺ Recomeçar</button></div>' +
      '<div id="ergoDone"></div>' +
      '<details><summary>Perguntas para fixação</summary><ol>' + this.D.fixacao.map(q => '<li>' + esc(q) + '</li>').join('') + '</ol></details>');
    const P = document.getElementById('panel');
    for (const id of ['seat', 'raise', 'mon', 'kb', 'rec']) {
      const el = P.querySelector('#sl_' + id);
      el.addEventListener('input', () => {
        this.st[id] = +el.value;
        // o teclado não pode atravessar a base do monitor
        if (this.st.kb + 14 > this.st.mon - 10) {
          if (id === 'kb') this.st.kb = Math.max(0, this.st.mon - 24); else this.st.mon = Math.min(70, this.st.kb + 24);
          P.querySelector('#sl_kb').value = this.st.kb; P.querySelector('#sl_mon').value = this.st.mon;
          this.app.toast('O teclado encostou na base do monitor.', 'warn', 1500);
        }
        this.showValues(); this.apply();
      });
    }
    for (const id of ['feet', 'wrist', 'footrest']) P.querySelector('#tg_' + id).addEventListener('change', e => { this.st[id] = e.target.checked; this.apply(); });
    this.showValues();
  }
  showValues() {
    const st = this.st, f = { seat: st.seat + ' cm', raise: '+' + st.raise + ' cm', mon: st.mon + ' cm', kb: st.kb + ' cm', rec: st.rec + '°' };
    for (const k in f) { const e = document.getElementById('v_' + k); if (e) e.textContent = f[k]; }
  }
  updateChecklist() {
    const box = document.getElementById('chk'); if (!box) return;
    const r = this.r, n = this.D.checklist.filter(c => r[c.id].ok).length;
    box.innerHTML = this.D.checklist.map(c => { const x = r[c.id]; return '<div class="chk ' + (x.ok ? 'ok' : 'bad') + '"><span class="ic">' + (x.ok ? '✔' : '✖') + '</span><div><b>' + esc(c.titulo) + '</b><small>' + esc(x.info) + '</small>' + (x.ok ? '' : '<small class="why">' + x.why.map(esc).join('<br>') + '</small>') + '</div></div>'; }).join('');
    const sc = document.getElementById('score'); sc.textContent = n + '/5'; sc.className = 'pill ' + (n === 5 ? 'ok' : '');
    const done = document.getElementById('ergoDone');
    if (n === 5) {
      this.wonHeights.add(this.st.h);
      const falta = this.D.alturas.filter(h => !this.wonHeights.has(h));
      done.innerHTML = '<div class="done">🎉 Estação ajustada para ' + (this.st.h / 100).toFixed(2).replace('.', ',') + ' m!' + (falta.length ? '<br><span class="muted small">Desafio: troque para ' + falta.map(h => (h / 100).toFixed(2).replace('.', ',') + ' m').join(' e ') + ' e reajuste.</span>' : '<br><span class="small">Você ajustou para as três alturas. Compare: o que mudou em cada uma?</span>') + '</div>';
      if (!this.won) { this.won = true; this.app.toast('✔ Checklist completo!', 'ok'); }
    } else { done.innerHTML = ''; this.won = false; }
  }

  act(a, b) {
    if (a === 'h') {
      this.st.h = +b.dataset.h; document.querySelectorAll('#segH button').forEach(x => x.classList.toggle('on', x === b));
      this.pausa = this.pausa; this.apply();
    } else if (a === 'pausa') {
      if (this.anim) return;
      this.anim = { t: 0 }; this.app.toast('🤸 ' + esc(this.D.pausa), 'info', 7000);
    } else if (a === 'reset') {
      const h = this.st.h; this.st = { ...INICIAL, h }; this.pausa = false; this.render(); this.apply();
    }
  }
  tick(dt) {
    if (!this.anim) return;
    const a = this.anim; a.t += dt;
    const P = this.app.office.person, k = Math.sin(Math.min(1, a.t / 3) * Math.PI);
    // braços para cima e cabeça girando: alongamento
    if (!a.q) a.q = [-1, 1].map(sd => ({ L: P.limbs[sd], up: P.limbs[sd].up.quaternion.clone(), fo: P.limbs[sd].fo.quaternion.clone(), tu: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.15, 0, sd * 0.35)), tf: new THREE.Quaternion() }));
    for (const q of a.q) { q.L.up.quaternion.slerpQuaternions(q.up, q.tu, k); q.L.fo.quaternion.slerpQuaternions(q.fo, q.tf, k); }
    P.head.rotation.y = Math.sin(a.t * 3) * 0.5 * k;
    if (a.t >= 3) {
      this.anim = null; P.head.rotation.y = 0; this.pausa = true; this.apply();
    }
  }
}
function fmtSigned(v) { v = Math.round(v); return (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(v); }
