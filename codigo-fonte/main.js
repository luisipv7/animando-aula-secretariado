/* Escritório 3D – aplicação principal */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { V, esc, sign, at, box, mat, cyl, disposeTree } from './util3d.js';
import { Office } from './office.js';
import { Ergo } from './ergo.js';
import { Atalhos } from './atalhos.js';
import { Recepcao } from './recepcao.js';
import { Verde } from './verde.js';

const $ = (s) => document.querySelector(s);

class Home {
  constructor(app) { this.app = app; this.id = 'inicio'; }
  enter() {
    const A = this.app, O = A.office;
    O.reset();
    A.flyTo(V(0, 95, -40), V(170, 190, 230), 0.01);
    A.panel('<h2>🏢 Escritório 3D</h2><p class="muted">Atividades em 3D para Educação Digital no curso de Secretariado (Instituto Horizonte, dados fictícios). Escolha uma aula:</p>' +
      '<button class="mission" data-go="01"><span class="ic">🪑</span><span><b>Aula 01 – Estação ergonômica (NR-17)</b><small>Ajuste cadeira, monitor, teclado e apoio para os pés até o checklist ficar verde.</small></span></button>' +
      '<button class="mission" data-go="03"><span class="ic">⌨️</span><span><b>Aula 03 – Teclado de atalhos</b><small>Formate o recibo sem mouse e encare o desafio relâmpago de atalhos.</small></span></button>' +
      '<button class="mission" data-go="05"><span class="ic">🛡️</span><span><b>Aulas 05 e 08 – Recepção segura</b><small>Caça aos riscos de LGPD, e-mails suspeitos e o áudio falso do diretor pedindo um Pix.</small></span></button>' +
      '<button class="mission" data-go="13"><span class="ic">🌿</span><span><b>Aula 13 – Escritório sustentável</b><small>Fim do expediente: encontre os desperdícios e monte a tabela Meta / Ação / Prazo.</small></span></button>' +
      '<div class="tipbox">🎓 Links diretos para os slides: <code>index.html?aula=01</code>, <code>?aula=03</code>, <code>?aula=05</code> (também vale <code>?aula=08</code>) e <code>?aula=13</code>.</div>');
    document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => A.open(b.dataset.go));
    this.t = 0;
  }
  tick(dt) { this.t += dt; const c = this.app.camera; }
  exit() {}
}

class App {
  constructor() {
    this.D = window.SEC3D;
    this.initThree();
    this.office = new Office(this.scene);
    const rec = new Recepcao(this);
    this.mods = { inicio: new Home(this), '01': new Ergo(this), '03': new Atalhos(this), '05': rec, '08': rec, '13': new Verde(this) };
    document.querySelectorAll('#tabs [data-go]').forEach(b => b.onclick = () => this.open(b.dataset.go));
    $('#btnHelp').onclick = () => this.help();
    $('#btnCam').onclick = () => this.cur?.reframe?.();
    window.addEventListener('keydown', e => { if (e.key === 'Escape') this.closeModal(); });
    const q = new URLSearchParams(location.search).get('aula');
    this.open(this.mods[q] ? (q === '08' ? '05' : q) : 'inicio');
    $('#loading')?.remove();
  }
  initThree() {
    const stage = $('#view');
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
    stage.prepend(r.domElement);
    this.labels = new CSS2DRenderer(); this.labels.domElement.className = 'labels'; stage.insertBefore(this.labels.domElement, r.domElement.nextSibling);
    const s = this.scene = new THREE.Scene();
    s.background = new THREE.Color(0x0d1320);
    s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture;
    this.hemi = new THREE.HemisphereLight(0xcfe3ff, 0x202833, 0.7); s.add(this.hemi);
    const d = new THREE.DirectionalLight(0xffffff, 1.2); d.position.set(-200, 300, 200); s.add(d); this.sun = d;
    this.camera = new THREE.PerspectiveCamera(45, 1, 1, 3000);
    const c = this.controls = new OrbitControls(this.camera, r.domElement);
    c.enableDamping = true; c.dampingFactor = 0.08; c.maxPolarAngle = Math.PI * 0.49; c.minDistance = 20; c.maxDistance = 700; c.screenSpacePanning = true;
    c.addEventListener('start', () => { this.camTween = null; });
    this.ray = new THREE.Raycaster(); this.ndc = new THREE.Vector2(); this.clock = new THREE.Clock();
    const resize = () => { const w = stage.clientWidth, h = stage.clientHeight; r.setSize(w, h); this.labels.setSize(w, h); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); };
    this.resize = resize; window.addEventListener('resize', resize); new ResizeObserver(resize).observe(stage); resize();
    let down = null; const el = r.domElement;
    el.addEventListener('pointerdown', e => down = { x: e.clientX, y: e.clientY });
    el.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) this.click(e); down = null; });
    el.addEventListener('pointermove', e => { this.move = e; });
    this.loop();
  }
  loop() {
    requestAnimationFrame(() => this.loop());
    const dt = Math.min(this.clock.getDelta(), 0.05), t = this.clock.elapsedTime;
    if (this.camTween) {
      const k = this.camTween; k.k = Math.min(1, k.k + dt / k.dur); const e = 1 - Math.pow(1 - k.k, 3);
      this.camera.position.lerpVectors(k.p0, k.p1, e); this.controls.target.lerpVectors(k.t0, k.t1, e);
      if (k.k >= 1) this.camTween = null;
    }
    if (this.move) { this.hover(this.move); this.move = null; }
    this.cur?.tick?.(dt, t);
    this.controls.update();
    this.renderer.render(this.scene, this.camera); this.labels.render(this.scene, this.camera);
  }
  flyTo(target, pos, dur = 0.9) {
    if (dur <= 0.02) { this.camera.position.copy(pos); this.controls.target.copy(target); this.camTween = null; return; }
    this.camTween = { p0: this.camera.position.clone(), t0: this.controls.target.clone(), p1: pos.clone(), t1: target.clone(), k: 0, dur };
  }
  pick(e) {
    const objs = this.cur?.pickables?.() || []; if (!objs.length) return null;
    const rc = this.renderer.domElement.getBoundingClientRect();
    this.ndc.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
    this.ray.setFromCamera(this.ndc, this.camera);
    const h = this.ray.intersectObjects(objs, true).find(x => { for (let o = x.object; o; o = o.parent) if (!o.visible) return false; return true; });
    return h || null;
  }
  click(e) { const h = this.pick(e); if (h) this.cur?.onPick?.(h.object, h); }
  hover(e) {
    const h = this.pick(e), tip = $('#tip');
    const label = h && this.cur?.hoverText?.(h.object);
    this.renderer.domElement.style.cursor = h ? 'pointer' : 'grab';
    if (label) { const rc = $('#view').getBoundingClientRect(); tip.textContent = label; tip.hidden = false; tip.style.left = (e.clientX - rc.left + 14) + 'px'; tip.style.top = (e.clientY - rc.top + 12) + 'px'; }
    else tip.hidden = true;
  }
  open(id) {
    this.cur?.exit?.(); this.closeModal();
    this.cur = this.mods[id];
    document.body.dataset.aula = id;
    document.querySelectorAll('#tabs [data-go]').forEach(b => b.classList.toggle('on', b.dataset.go === id));
    const u = new URL(location.href); if (id === 'inicio') u.searchParams.delete('aula'); else u.searchParams.set('aula', id); history.replaceState(null, '', u);
    this.cur.enter();
    setTimeout(() => this.resize(), 30);
  }
  label(txt, cls = 'lbl') { const d = document.createElement('div'); d.className = cls; d.innerHTML = txt; return new CSS2DObject(d); }
  panel(html, root = '#panel') {
    const el = $(root); el.innerHTML = html;
    el.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', (ev) => { ev.preventDefault(); this.cur?.act?.(b.dataset.act, b); }));
    return el;
  }
  toast(msg, kind = 'info', ms = 3800) {
    const t = document.createElement('div'); t.className = 'toast ' + kind; t.innerHTML = msg; $('#toasts').appendChild(t);
    setTimeout(() => t.classList.add('out'), ms); setTimeout(() => t.remove(), ms + 500);
  }
  modal(html, wide) {
    const m = $('#modal'); m.innerHTML = '<div class="box ' + (wide ? 'wide' : '') + '">' + html + '</div>'; m.hidden = false;
    m.querySelectorAll('[data-close]').forEach(b => b.onclick = () => this.closeModal());
    m.querySelectorAll('[data-act]').forEach(b => b.onclick = () => this.cur?.act?.(b.dataset.act, b));
    return m;
  }
  closeModal() { $('#modal').hidden = true; }
  help() {
    this.modal('<h2>Como usar</h2><ul><li><b>Girar:</b> arraste • <b>Zoom:</b> rodinha ou pinça • <b>Mover:</b> botão direito ou dois dedos • 🎥 reenquadra a cena.</li>' +
      '<li><b>Aula 01:</b> use os controles do painel e observe a postura da pessoa e o checklist da NR-17.</li>' +
      '<li><b>Aula 03:</b> use o teclado de verdade ou clique nas teclas 3D (Ctrl, Shift, Alt e Win ficam presos até você clicar na outra tecla). Atalhos como Ctrl+N, Ctrl+T e Win+L pertencem ao navegador ou ao Windows: faça-os clicando nas teclas 3D.</li>' +
      '<li><b>Aulas 05/08 e 13:</b> clique nos objetos do escritório para inspecioná-los.</li></ul>' +
      '<p class="muted">Nada é enviado para a internet; tudo roda no navegador.</p><div class="btns"><button class="pri" data-close>Entendi</button></div>');
  }
}

window.addEventListener('DOMContentLoaded', () => {
  try {
    const c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) throw new Error('WebGL indisponível');
    window.SECLAB = new App();
  } catch (err) {
    console.error(err);
    const l = document.getElementById('loading'); if (l) l.innerHTML = '<div class="box"><h2>Não foi possível abrir o 3D</h2><p>' + esc(err.message) + '. Use um navegador atualizado (Chrome, Edge ou Firefox).</p></div>';
  }
});
