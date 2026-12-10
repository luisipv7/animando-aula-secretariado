/* Aula 03 – Teclado de atalhos */
import * as THREE from 'three';
import { V, esc, mat, canvasTex, text, roundRect } from './util3d.js';
import { DESK_H } from './office.js';

const U = 2.4; // tamanho de uma tecla (cm)
const MODS = ['Control', 'Shift', 'Alt', 'Meta'];
const MOD_OF = { ControlLeft: 'Control', ControlRight: 'Control', ShiftLeft: 'Shift', ShiftRight: 'Shift', AltLeft: 'Alt', AltRight: 'Alt', MetaLeft: 'Meta', MetaRight: 'Meta' };
const NOME_MOD = { Control: 'Ctrl', Shift: 'Shift', Alt: 'Alt', Meta: 'Win' };

/* layout ABNT2 simplificado: [code, rótulo, largura] por linha; null = espaço */
const ROWS = [
  [['Escape', 'Esc', 1], [null, 1], ['F1', 'F1', 1], ['F2', 'F2', 1], ['F3', 'F3', 1], ['F4', 'F4', 1], [null, 0.5], ['F5', 'F5', 1], ['F6', 'F6', 1], ['F7', 'F7', 1], ['F8', 'F8', 1], [null, 0.5], ['F9', 'F9', 1], ['F10', 'F10', 1], ['F11', 'F11', 1], ['F12', 'F12', 1]],
  [['Backquote', "'", 1], ['Digit1', '1', 1], ['Digit2', '2', 1], ['Digit3', '3', 1], ['Digit4', '4', 1], ['Digit5', '5', 1], ['Digit6', '6', 1], ['Digit7', '7', 1], ['Digit8', '8', 1], ['Digit9', '9', 1], ['Digit0', '0', 1], ['Minus', '-', 1], ['Equal', '=', 1], ['Backspace', '⌫', 2]],
  [['Tab', 'Tab ↹', 1.5], ['KeyQ', 'Q', 1], ['KeyW', 'W', 1], ['KeyE', 'E', 1], ['KeyR', 'R', 1], ['KeyT', 'T', 1], ['KeyY', 'Y', 1], ['KeyU', 'U', 1], ['KeyI', 'I', 1], ['KeyO', 'O', 1], ['KeyP', 'P', 1], ['BracketLeft', '´', 1], ['BracketRight', '[', 1], ['Enter', 'Enter ↵', 1.5, 2]],
  [['CapsLock', 'Caps', 1.75], ['KeyA', 'A', 1], ['KeyS', 'S', 1], ['KeyD', 'D', 1], ['KeyF', 'F', 1], ['KeyG', 'G', 1], ['KeyH', 'H', 1], ['KeyJ', 'J', 1], ['KeyK', 'K', 1], ['KeyL', 'L', 1], ['Semicolon', 'Ç', 1], ['Quote', '~', 1], ['Backslash', ']', 1]],
  [['ShiftLeft', 'Shift', 1.25], ['IntlBackslash', '\\', 1], ['KeyZ', 'Z', 1], ['KeyX', 'X', 1], ['KeyC', 'C', 1], ['KeyV', 'V', 1], ['KeyB', 'B', 1], ['KeyN', 'N', 1], ['KeyM', 'M', 1], ['Comma', ',', 1], ['Period', '.', 1], ['Slash', ';', 1], ['IntlRo', '/', 1], ['ShiftRight', 'Shift', 1.75]],
  [['ControlLeft', 'Ctrl', 1.5], ['MetaLeft', '⊞ Win', 1.25], ['AltLeft', 'Alt', 1.25], ['Space', '', 6.25], ['AltRight', 'AltGr', 1.25], ['ContextMenu', '☰', 1.25], ['ControlRight', 'Ctrl', 1.5]]
];
const NAV = [ // [code, rótulo, x(u), linha]
  ['Insert', 'Ins', 15.4, 1], ['Home', 'Home', 16.4, 1], ['PageUp', 'PgUp', 17.4, 1],
  ['Delete', 'Del', 15.4, 2], ['End', 'End', 16.4, 2], ['PageDown', 'PgDn', 17.4, 2],
  ['ArrowUp', '↑', 16.4, 4], ['ArrowLeft', '←', 15.4, 5], ['ArrowDown', '↓', 16.4, 5], ['ArrowRight', '→', 17.4, 5]
];

export function nomeTecla(code) {
  if (MODS.includes(code)) return NOME_MOD[code];
  if (/^Key/.test(code)) return code.slice(3);
  if (/^Digit/.test(code)) return code.slice(5);
  const m = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Semicolon: 'Ç', Escape: 'Esc', Space: 'Espaço', Backspace: '⌫' };
  return m[code] || code;
}
export const comboKey = (arr) => { const mods = MODS.filter(m => arr.includes(m)); const main = arr.filter(k => !MODS.includes(k)); return mods.concat(main).join('+'); };
export const comboNome = (arr) => { const mods = MODS.filter(m => arr.includes(m)); const main = arr.filter(k => !MODS.includes(k)); return mods.concat(main).map(nomeTecla).join(' + '); };

export class Atalhos {
  constructor(app) { this.app = app; this.id = '03'; this.D = app.D.atalhos; this.keys = {}; this.sticky = new Set(); }

  enter() {
    const A = this.app, O = A.office;
    O.reset(); O.person.root.visible = false; O.keyboard.visible = false; O.mouse.position.x = 30;
    O.setMonitor(6, -48);
    if (!this.kb) this.buildKeyboard();
    A.scene.add(this.kb);
    this.onKey = (e) => this.realKey(e, true); this.onKeyUp = (e) => this.realKey(e, false);
    window.addEventListener('keydown', this.onKey, true); window.addEventListener('keyup', this.onKeyUp, true);
    this.mode = this.mode || 'recibo';
    this.setMode(this.mode);
    this.reframe(true);
  }
  exit() {
    window.removeEventListener('keydown', this.onKey, true); window.removeEventListener('keyup', this.onKeyUp, true);
    clearInterval(this.timer); this.timer = null;
    this.app.scene.remove(this.kb); this.clearHints(); this.sticky.clear(); this.paintAll();
    const O = this.app.office; O.keyboard.visible = true; O.mouse.position.x = 32; O.reset();
  }
  reframe(now) { this.app.flyTo(V(0, 92, -32), V(0, 150, 42), now ? 0.01 : 0.9); }
  pickables() { return [this.kb]; }
  hoverText(o) { const k = o.userData.key; return k ? (k.lab || nomeTecla(k.code)) + (MOD_OF[k.code] ? ' (clique para prender)' : '') : null; }
  onPick(o) { const k = o.userData.key; if (k) this.clickKey(k); }

  /* ---------- teclado 3D ---------- */
  buildKeyboard() {
    const g = this.kb = new THREE.Group();
    const W = 18.6 * U, Dp = 6.6 * U;
    const base = new THREE.Mesh(new THREE.BoxGeometry(W, 1.4, Dp), mat(0x15181d, { rough: 0.5 })); base.position.y = 0.7; g.add(base);
    const side = mat(0x2a2f37, { rough: 0.5 });
    const addKey = (code, lab, x, row, w, h = 1) => {
      const tw = w * U - 0.28, td = h * U - 0.28;
      const tex = canvasTex(Math.round(64 * w), Math.round(64 * h), () => { });
      const top = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: 0x000000 });
      const m = new THREE.Mesh(new THREE.BoxGeometry(tw, 1.1, td), [side, side, top, side, side, side]);
      const cx = -W / 2 + 0.3 * U + (x + w / 2) * U, row0 = row === 0 ? 0 : row + 0.25;
      const cz = -Dp / 2 + 0.3 * U + (row0 + h / 2) * U;
      m.position.set(cx, 1.4 + 0.55, cz);
      const k = { code, lab, w, h, mesh: m, tex, top, y0: m.position.y, press: 0 };
      m.userData.key = k; this.keys[code] = k; g.add(m); this.paint(k);
    };
    ROWS.forEach((r, row) => { let x = 0; for (const it of r) { if (it[0]) addKey(it[0], it[1], x, row, it[2], it[3] || 1); x += it[0] ? it[2] : it[1]; } });
    NAV.forEach(([c, l, x, row]) => addKey(c, l, x, row, 1));
    g.position.set(-1, DESK_H, -21); g.rotation.x = 0.06;
  }
  paint(k) {
    const g = k.tex.userData.ctx, W = k.tex.image.width, H = k.tex.image.height;
    const mod = MOD_OF[k.code], on = mod && this.sticky.has(mod), hint = this.hints?.has(k.code);
    g.fillStyle = on ? '#1f6feb' : hint ? '#9e6a03' : '#2d333b'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,.06)'; roundRect(g, 4, 4, W - 8, H - 8, 8); g.fill();
    const lab = k.lab ?? '', size = lab.length > 4 ? 15 : lab.length > 2 ? 18 : 26;
    text(g, lab, W / 2, H / 2, size, '#e6edf3');
    k.tex.needsUpdate = true;
    k.top.emissive.set(on ? 0x0b2a5c : hint ? 0x3a2600 : 0x000000);
  }
  paintAll() { Object.values(this.keys).forEach(k => this.paint(k)); }
  pressAnim(code) { const k = this.keys[code] || this.keys[code + 'Left']; if (k) k.press = 1; }
  setHints(codes) { this.hints = new Set(codes.flatMap(c => MODS.includes(c) ? [c + 'Left', c + 'Right'] : [c])); this.paintAll(); }
  clearHints() { if (this.hints?.size) { this.hints = new Set(); this.paintAll(); } }
  tick(dt) {
    for (const k of Object.values(this.keys)) {
      const mod = MOD_OF[k.code], held = mod && this.sticky.has(mod);
      if (k.press > 0) k.press = Math.max(0, k.press - dt * 4);
      k.mesh.position.y = k.y0 - (held ? 0.45 : k.press * 0.5);
    }
    if (this.mode === 'desafio' && this.run) this.tickDesafio(dt);
  }

  /* ---------- entrada ---------- */
  realKey(e, down) {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (!document.getElementById('modal').hidden) return;
    const code = e.code; if (!code) return;
    if (down) e.preventDefault();
    if (!down) return;
    if (e.repeat) return;
    this.pressAnim(code);
    if (MOD_OF[code]) return;
    const combo = [];
    if (e.ctrlKey) combo.push('Control'); if (e.shiftKey) combo.push('Shift'); if (e.altKey) combo.push('Alt'); if (e.metaKey) combo.push('Meta');
    combo.push(code);
    combo.filter(c => MODS.includes(c)).forEach(m => this.pressAnim(m + 'Left'));
    this.handle(combo, 'real');
  }
  clickKey(k) {
    const mod = MOD_OF[k.code];
    if (mod) { if (this.sticky.has(mod)) this.sticky.delete(mod); else this.sticky.add(mod); this.paintAll(); this.showHeld(); return; }
    k.press = 1;
    const combo = [...this.sticky, k.code];
    this.sticky.clear(); this.paintAll(); this.showHeld();
    this.handle(combo, 'click');
  }
  showHeld() { const el = document.getElementById('held'); if (el) el.textContent = this.sticky.size ? 'Teclas presas: ' + [...this.sticky].map(m => NOME_MOD[m]).join(' + ') + ' + …' : ''; }
  lookup(combo) { const key = comboKey(combo); return this.D.lista.find(x => comboKey(x.combo) === key); }

  handle(combo, via) {
    const key = comboKey(combo), nome = comboNome(combo);
    const last = document.getElementById('lastCombo'); if (last) last.innerHTML = '<span class="kbd">' + esc(nome) + '</span>';
    if (this.mode === 'recibo') this.reciboCombo(combo, key, nome);
    else if (this.mode === 'desafio') this.desafioCombo(combo, key, nome);
    else this.explorarCombo(combo, key, nome);
  }

  /* ---------- modos ---------- */
  setMode(m) {
    this.mode = m; clearInterval(this.timer); this.timer = null; this.run = null; this.clearHints();
    const tabs = '<div class="seg"><button data-act="mode" data-m="recibo"' + (m === 'recibo' ? ' class="on"' : '') + '>📄 Recibo sem mouse</button><button data-act="mode" data-m="desafio"' + (m === 'desafio' ? ' class="on"' : '') + '>⏱ Desafio</button><button data-act="mode" data-m="explorar"' + (m === 'explorar' ? ' class="on"' : '') + '>🔎 Explorar</button></div>';
    const comum = '<div class="kbbar"><span>Última combinação:</span> <span id="lastCombo" class="muted">—</span></div><div id="held" class="held"></div>' +
      '<div class="tipbox small">⌨️ Use o teclado do computador ou clique nas teclas 3D. <b>Ctrl, Shift, Alt e Win</b> ficam presas até você clicar na tecla seguinte.<br>⚠️ Combinações marcadas com 🖱 (como <b>Ctrl+N</b>, <b>Ctrl+T</b> e as com <b>Win</b>) são capturadas pelo navegador ou pelo Windows antes da página: faça-as clicando nas teclas 3D.</div>';
    let body = '';
    if (m === 'recibo') {
      this.doc = { sel: 'none', just: false, center: false, bold: false, caseIdx: 0, saved: false, caret: false }; this.step = 0;
      body = '<details class="intro" open><summary>Missão</summary><p>O recibo de adiantamento do André Duarte foi digitado, mas está sem formatação. O mouse quebrou! Formate o documento <b>só com atalhos</b> do Word em português.</p></details>' +
        '<div id="passos"></div><div class="btns"><button data-act="dica">💡 Mostrar teclas</button><button data-act="mode" data-m="recibo">↺ Recomeçar</button></div>';
    } else if (m === 'desafio') {
      body = '<p>Você tem <b>' + this.D.segundos + ' segundos</b>. Aparece o nome de uma ação: faça o atalho certo. Depois de 6 s, as teclas acendem como dica (e valem meio ponto).</p>' +
        '<div class="btns"><button class="pri" data-act="start">▶ Começar</button><label class="tg"><input type="checkbox" id="semReservados" checked> Só atalhos que funcionam no teclado real</label></div><div id="desafio"></div>';
    } else {
      body = '<p>Faça qualquer combinação para descobrir o que ela faz. Clique numa linha da tabela para acender as teclas.</p>' +
        '<table class="areas atl"><tr><th>Atalho</th><th>Ação</th></tr>' + this.D.lista.map((x, i) => '<tr data-i="' + i + '"><td><span class="kbd">' + esc(comboNome(x.combo)) + '</span>' + (x.reservado ? ' 🖱' : '') + '</td><td>' + esc(x.nome) + '</td></tr>').join('') + '</table>';
    }
    this.app.panel('<h2>⌨️ Aula 03 – Teclado de atalhos</h2>' + tabs + comum + body);
    if (m === 'explorar') document.querySelectorAll('table.atl tr[data-i]').forEach(tr => tr.onclick = () => { const x = this.D.lista[+tr.dataset.i]; this.setHints(x.combo); this.screenMsg(comboNome(x.combo), x.nome); });
    if (m === 'recibo') { this.renderPassos(); this.drawDoc(); }
    else if (m === 'desafio') this.screenMsg('Desafio relâmpago', 'Clique em ▶ Começar');
    else this.screenMsg('Explorar atalhos', 'Faça uma combinação…');
  }
  act(a, b) {
    if (a === 'mode') this.setMode(b.dataset.m);
    else if (a === 'dica') { const p = this.D.recibo.passos[this.step]; if (p) { this.setHints(p.combo); this.hinted = true; } }
    else if (a === 'start') this.startDesafio();
  }

  /* ---------- Recibo ---------- */
  renderPassos() {
    const P = this.D.recibo.passos, el = document.getElementById('passos'); if (!el) return;
    el.innerHTML = '<div class="prog"><span style="width:' + (this.step / P.length * 100) + '%"></span></div>' + P.map((p, i) => {
      const cls = i < this.step ? 'ok' : i === this.step ? 'now' : '';
      const it = this.lookup(p.combo);
      return '<div class="et ' + cls + '"><div class="etl"><span class="n">' + (i < this.step ? '✓' : i + 1) + '</span><span>' + esc(p.faz) + (i < this.step ? ' <span class="kbd">' + esc(comboNome(p.combo)) + '</span>' : '') + (it?.reservado ? ' 🖱' : '') + '</span></div></div>';
    }).join('') + (this.step >= P.length ? '<div class="done">🎉 Recibo formatado e salvo sem tocar no mouse!<br><span class="small muted">Desafio extra: refaça tudo sem pedir dica e sem olhar a lista.</span></div>' : '');
  }
  reciboCombo(combo, key) {
    const P = this.D.recibo.passos, p = P[this.step];
    if (!p) { this.app.toast('O recibo já está pronto. Clique em ↺ Recomeçar para treinar de novo.'); return; }
    if (comboKey(p.combo) === key) {
      const d = this.doc;
      switch (p.efeito) {
        case 'tudo': d.sel = 'all'; break;
        case 'justificar': d.just = true; break;
        case 'inicio': d.sel = 'none'; d.caret = true; break;
        case 'linha': d.sel = 'title'; d.caret = false; break;
        case 'centralizar': d.center = true; break;
        case 'negrito': d.bold = true; break;
        case 'maiusculas': d.caseIdx = (d.caseIdx + 1) % 3; break;
        case 'salvar': d.saved = true; d.sel = 'none'; break;
      }
      if (p.efeito === 'maiusculas' && d.caseIdx !== 2) { this.app.toast('Shift+F3 alterna entre minúsculas, Primeira Letra Maiúscula e MAIÚSCULAS. Pressione de novo!', 'info'); this.drawDoc(); return; }
      this.step++; this.clearHints();
      this.app.toast('✔ ' + esc(comboNome(p.combo)) + ': ' + esc(p.faz.toLowerCase()), 'ok', 2200);
      this.renderPassos(); this.drawDoc();
    } else {
      const it = this.lookup(combo);
      this.app.toast(it ? '<b>' + esc(comboNome(combo)) + '</b> = ' + esc(it.nome) + '. Não é o que o passo pede agora.' : '<b>' + esc(comboNome(combo)) + '</b> não é um atalho usado nesta atividade.', 'warn', 2600);
    }
  }
  drawDoc() {
    const R = this.D.recibo, d = this.doc;
    this.app.office.screen(null, {
      draw: (g, W, H) => {
        g.fillStyle = '#2b579a'; g.fillRect(0, 0, W, 44);
        text(g, 'Recibo_Adiantamento.docx  –  Word' + (d.saved ? '   ✔ Salvo' : '   • não salvo'), W / 2, 22, 22, '#fff');
        g.fillStyle = '#f3f3f3'; g.fillRect(0, 44, W, 56);
        const btn = (x, lab, on, st) => { g.fillStyle = on ? '#c5d9f1' : '#f3f3f3'; g.fillRect(x, 54, 40, 36); g.strokeStyle = on ? '#2b579a' : '#ccc'; g.strokeRect(x, 54, 40, 36); g.font = (st || 'bold') + ' 22px Times New Roman, serif'; g.fillStyle = '#222'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(lab, x + 20, 72); };
        const tsel = d.sel === 'title' || d.sel === 'all';
        btn(30, 'N', tsel && d.bold); btn(76, 'I', false, 'italic'); btn(122, 'S', false, 'normal');
        const al = (x, kind, on) => { g.fillStyle = on ? '#c5d9f1' : '#f3f3f3'; g.fillRect(x, 54, 40, 36); g.strokeStyle = on ? '#2b579a' : '#ccc'; g.strokeRect(x, 54, 40, 36); g.fillStyle = '#333'; for (let i = 0; i < 4; i++) { const w = kind === 'j' ? 26 : i % 2 ? 16 : 26; const x0 = kind === 'c' ? x + 20 - w / 2 : x + 7; g.fillRect(x0, 61 + i * 6, w, 3); } };
        al(200, 'l', !d.center && !d.just); al(246, 'c', tsel && d.center); al(292, 'j', d.just && !(tsel && d.center));
        text(g, 'Atalhos apenas – mouse quebrado 🖱✖', 600, 72, 18, '#8a1c1c', 'left', 'normal');
        g.fillStyle = '#dcdcdc'; g.fillRect(0, 100, W, H - 100);
        const px = 150, pw = W - 300; g.fillStyle = '#fff'; g.fillRect(px, 112, pw, H - 112);
        const L = px + 50, Rr = px + pw - 50, TW = Rr - L;
        let y = 150;
        const hl = (x, yy, w, h) => { g.fillStyle = '#b4d2f5'; g.fillRect(x, yy - h / 2, w, h); };
        g.textBaseline = 'middle';
        // empresa
        g.font = 'bold 16px Arial, sans-serif'; if (d.sel === 'all') hl(L, y, g.measureText(R.empresa).width, 22); text(g, R.empresa, L, y, 16, '#333', 'left');
        y += 42;
        // título
        const tt = d.caseIdx === 2 ? R.titulo.toUpperCase() : d.caseIdx === 1 ? R.titulo.replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase()) : R.titulo;
        g.font = (d.bold ? 'bold ' : 'normal ') + '26px Arial, sans-serif'; const tw = g.measureText(tt).width;
        const tx = d.center ? L + (TW - tw) / 2 : L;
        if (d.sel !== 'none') hl(tx, y, tw, 34);
        text(g, tt, tx, y, 26, '#111', 'left', d.bold ? 'bold' : 'normal');
        if (d.caret) { g.fillStyle = '#111'; g.fillRect(tx - 2, y - 16, 2, 32); }
        y += 50;
        // corpo
        g.font = 'normal 19px Arial, sans-serif';
        const words = R.corpo.split(' '); const lines = []; let cur = [];
        for (const w of words) { const t = cur.concat(w).join(' '); if (g.measureText(t).width > TW && cur.length) { lines.push(cur); cur = [w]; } else cur.push(w); }
        if (cur.length) lines.push(cur);
        lines.forEach((ws, i) => {
          const isLast = i === lines.length - 1, plain = ws.join(' '), lw = g.measureText(plain).width;
          if (d.sel === 'all') hl(L, y, d.just && !isLast ? TW : lw, 26);
          if (d.just && !isLast && ws.length > 1) {
            const wsum = ws.reduce((a, w) => a + g.measureText(w).width, 0), gap = (TW - wsum) / (ws.length - 1);
            let x = L; ws.forEach(w => { text(g, w, x, y, 19, '#222', 'left', 'normal'); x += g.measureText(w).width + gap; });
          } else text(g, plain, L, y, 19, '#222', 'left', 'normal');
          y += 30;
        });
        y += 18;
        if (d.sel === 'all') hl(L, y, g.measureText(R.cidadeData).width, 26);
        text(g, R.cidadeData, L, y, 19, '#222', 'left', 'normal'); y += 60;
        g.fillStyle = '#222'; g.fillRect(L + TW / 2 - 160, y, 320, 1.5); y += 22;
        text(g, R.assinatura, L + TW / 2, y, 18, '#222', 'center', 'normal');
      }
    });
  }

  /* ---------- Desafio ---------- */
  startDesafio() {
    const so = document.getElementById('semReservados')?.checked;
    this.pool = this.D.lista.filter(x => !so || !x.reservado);
    this.run = { left: this.D.segundos, pts: 0, ok: 0, miss: [], cur: null, since: 0, hinted: false };
    this.nextQ();
    clearInterval(this.timer);
    this.timer = setInterval(() => { if (!this.run) return; this.run.left--; this.renderDesafio(); if (this.run.left <= 0) this.endDesafio(); }, 1000);
  }
  nextQ() {
    const r = this.run; let q; do q = this.pool[Math.floor(Math.random() * this.pool.length)]; while (this.pool.length > 1 && q === r.cur);
    r.cur = q; r.since = 0; r.hinted = false; this.clearHints(); this.renderDesafio();
  }
  tickDesafio(dt) {
    const r = this.run; r.since += dt;
    if (!r.hinted && r.since > 6) { r.hinted = true; this.setHints(r.cur.combo); }
  }
  renderDesafio() {
    const r = this.run, el = document.getElementById('desafio'); if (!r || !el) return;
    el.innerHTML = '<div class="bigq"><small>Faça o atalho para:</small><b>' + esc(r.cur.nome) + '</b>' + (r.cur.reservado ? '<small>🖱 use as teclas 3D</small>' : '') + '</div>' +
      '<div class="kv3"><span>⏱ ' + r.left + ' s</span><span>⭐ ' + r.pts + ' pts</span><span>✔ ' + r.ok + '</span></div><div class="btns"><button data-skip>⏭ Pular</button></div>';
    el.querySelector('[data-skip]').onclick = () => { r.miss.push(r.cur); this.nextQ(); };
    this.screenMsg('⏱ ' + r.left + ' s   ⭐ ' + r.pts, r.cur.nome);
  }
  desafioCombo(combo, key, nome) {
    const r = this.run; if (!r) { this.app.toast('Clique em ▶ Começar.'); return; }
    if (comboKey(r.cur.combo) === key) { r.ok++; r.pts += r.hinted ? 0.5 : 1; this.app.toast('✔ ' + esc(nome), 'ok', 1200); this.nextQ(); }
    else { const it = this.lookup(combo); this.app.toast('✖ ' + esc(nome) + (it ? ' = ' + esc(it.nome) : ''), 'warn', 1500); }
  }
  endDesafio() {
    clearInterval(this.timer); this.timer = null; const r = this.run; this.run = null; this.clearHints();
    let best = 0; try { best = +localStorage.getItem('sec3d_best') || 0; if (r.pts > best) localStorage.setItem('sec3d_best', r.pts); } catch (e) { }
    const el = document.getElementById('desafio');
    if (el) el.innerHTML = '<div class="done">⏱ Tempo! Você fez <b>' + r.pts + ' pontos</b> (' + r.ok + ' acertos).' + (r.pts > best ? ' 🏆 Novo recorde neste navegador!' : best ? ' Recorde: ' + best + '.' : '') + '</div>' +
      (r.miss.length ? '<p class="small">Para revisar: ' + [...new Set(r.miss)].map(x => '<span class="kbd">' + esc(comboNome(x.combo)) + '</span> ' + esc(x.nome)).join(' · ') + '</p>' : '');
    this.screenMsg('Fim! ' + r.pts + ' pontos', r.ok + ' atalhos certos');
  }

  /* ---------- Explorar ---------- */
  explorarCombo(combo, key, nome) {
    const it = this.lookup(combo);
    this.setHints(combo);
    this.screenMsg(nome, it ? it.nome : 'sem atalho cadastrado nesta lista');
  }
  screenMsg(a, b) {
    this.app.office.screen(null, { draw: (g, W, H) => { const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#0d2a4a'); gr.addColorStop(1, '#1b4f8a'); g.fillStyle = gr; g.fillRect(0, 0, W, H); text(g, a, W / 2, H / 2 - 50, 64, '#fff'); text(g, b, W / 2, H / 2 + 40, 40, '#9ecbff', 'center', 'normal'); } });
  }
}
