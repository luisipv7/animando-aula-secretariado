/* Aulas 05 e 08 – Recepção segura (LGPD, phishing e golpe do falso diretor) */
import * as THREE from 'three';
import { V, esc, mat, box, at, canvasTex, text, wrap } from './util3d.js';
import { DESK_H } from './office.js';

const Y = DESK_H + 0.15;

function paper(w, h, draw) {
  const t = canvasTex(Math.round(w * 16), Math.round(h * 16), (g, W, H) => { g.fillStyle = '#fbfbf7'; g.fillRect(0, 0, W, H); draw(g, W, H); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2; return m;
}

export class Recepcao {
  constructor(app) { this.app = app; this.id = '05'; this.D = app.D.recepcao; }

  enter() {
    const A = this.app, O = A.office;
    O.reset(); O.person.root.visible = false;
    O.chair.position.set(-30, 0, 62); O.chair.rotation.y = 0.8;
    this.g = new THREE.Group(); A.scene.add(this.g);
    this.buildProps();
    this.part = this.part || 'A';
    this.found = new Set(); this.falsos = 0; this.mail = { i: 0, res: {} }; this.audio = { res: null, tries: 0 };
    this.anims = [];
    this.setPart(this.part, true);
  }
  exit() {
    try { speechSynthesis.cancel(); } catch (e) { }
    this.app.scene.remove(this.g); this.g.traverse(o => o.element?.remove()); this.app.office.reset();
  }
  reframe(now) {
    const A = this.app, d = now ? 0.01 : 0.9;
    if (this.part === 'A') A.flyTo(V(30, 60, -55), V(70, 255, 150), d);
    else if (this.part === 'B') A.flyTo(V(0, 104, -42), V(0, 108, 36), d);
    else A.flyTo(V(-40, 80, -30), V(-8, 150, 55), d);
  }

  /* ---------- objetos ---------- */
  buildProps() {
    const O = this.app.office, g = this.g, P = this.props = {};
    // ficha cadastral
    P.ficha = paper(21, 29.7, (c, W, H) => {
      text(c, 'FICHA CADASTRAL – COLABORADOR', W / 2, 30, 18, '#111');
      const l = ['Nome: Mariana Souza (fictício)', 'CPF: 000.111.222-33', 'RG: 00.000.000-0', 'Banco: 000 · Ag. 0000', 'Conta: 00000-0', 'Endereço: Rua das Flores, 100', 'Telefone: (51) 90000-0000'];
      l.forEach((s, i) => text(c, s, 24, 80 + i * 40, 16, '#222', 'left', 'normal'));
      c.strokeStyle = '#999'; c.strokeRect(10, 10, W - 20, H - 20);
    });
    at(P.ficha, -22, Y, -12); P.ficha.rotation.z = 0.25;
    // atestado
    P.atestado = paper(15, 21, (c, W, H) => {
      c.fillStyle = '#d33'; c.fillRect(W / 2 - 8, 14, 16, 44); c.fillRect(W / 2 - 22, 28, 44, 16);
      text(c, 'ATESTADO MÉDICO', W / 2, 84, 18, '#111');
      wrap(c, 'Atesto que o(a) paciente necessita de 3 dias de afastamento. CID: ____', W / 2, 160, W - 30, 22, 14, '#333', 'center', 'normal');
      text(c, 'Dr(a). ______', W / 2, 280, 14, '#333', 'center', 'normal');
    });
    at(P.atestado, 30, Y + 0.05, -8); P.atestado.rotation.z = -0.3;
    // impressão esquecida
    P.impressao = paper(21, 29.7, (c, W, H) => {
      text(c, 'FOLHA DE PAGAMENTO – MARÇO', W / 2, 30, 16, '#111');
      for (let i = 0; i < 9; i++) { text(c, 'Colaborador ' + (i + 1), 22, 80 + i * 36, 14, '#333', 'left', 'normal'); text(c, 'R$ ' + (2100 + i * 377) + ',00', W - 22, 80 + i * 36, 14, '#333', 'right', 'normal'); }
    });
    const pr = O.printer.position; at(P.impressao, pr.x, pr.y + 26.7, pr.z + 2);
    // papéis no lixo comum
    P.lixo = new THREE.Group();
    for (let i = 0; i < 4; i++) { const p = paper(14, 18, (c, W, H) => { text(c, 'CADASTRO', W / 2, 24, 16, '#111'); text(c, 'CPF: 000.000.000-0' + i, W / 2, 60, 13, '#333', 'center', 'normal'); }); p.rotation.set(-Math.PI / 2 + (i - 1.5) * 0.35, 0, i * 0.8); p.position.set((i - 1.5) * 3, 0, (i % 2) * 3 - 1.5); P.lixo.add(p); }
    P.lixo.position.copy(O.trash.position).add(V(0, 37, 0));
    // pen drive
    P.pendrive = new THREE.Group();
    P.pendrive.add(at(box(2.2, 0.9, 5.5, mat(0xd1242f, { rough: 0.4 })), 0, 0.45, 0));
    P.pendrive.add(at(box(1.6, 0.6, 1.4, mat(0xc0c6cc, { metal: 0.9, rough: 0.2 })), 0, 0.45, -3.3));
    at(P.pendrive, 42, DESK_H, -30); P.pendrive.rotation.y = 0.6;
    // boleto
    P.boleto = paper(21, 10, (c, W, H) => {
      text(c, 'BOLETO – vencimento hoje', 16, 18, 14, '#111', 'left');
      text(c, 'Fornecedor: Gráfica Horizonte Ltda.', 16, 46, 12, '#333', 'left', 'normal');
      c.fillStyle = '#ffe4e4'; c.fillRect(10, 60, W - 20, 24);
      text(c, 'Beneficiário: J. SILVA SERVIÇOS ME', 16, 72, 12, '#a00', 'left');
      for (let i = 0; i < 70; i++) { c.fillStyle = '#111'; c.fillRect(16 + i * 4.2, 100, (i * 7) % 3 + 1, 46); }
    });
    at(P.boleto, -50, Y, -24); P.boleto.rotation.z = 0.1;
    for (const k of ['ficha', 'atestado', 'impressao', 'lixo', 'pendrive', 'boleto']) { P[k].userData.risk = k; g.add(P[k]); }
    // alvos que já existem no escritório
    O.postit.userData.risk = 'postit'; O.screenMesh.userData.risk = 'tela';
    this.neutros = { fragmentadora: O.shredder, telefone: O.deskPhone, planta: O.plant, caneca: O.mug, armario: O.cabinet };
    for (const k in this.neutros) this.neutros[k].userData.neutro = k;
    // marcadores dos riscos encontrados
    this.marks = {};
    // balão do telefone
    this.bubble = A_label(this.app, '', 'lbl bubble'); this.bubble.visible = false; this.bubble.position.set(-55, DESK_H + 32, -50); g.add(this.bubble);
  }
  riskObj(id) { const O = this.app.office; return id === 'postit' ? O.postit : id === 'tela' ? O.screenMesh : this.props[id]; }

  /* ---------- partes ---------- */
  setPart(p, now) {
    this.part = p; const O = this.app.office;
    try { speechSynthesis.cancel(); } catch (e) { }
    O.setClock(p === 'C' ? '14:10' : '13:05');
    const showA = p === 'A';
    O.postit.visible = showA && !this.found.has('postit');
    for (const k in this.props) this.props[k].visible = showA && !this.props[k].userData.gone;
    for (const k in this.marks) this.marks[k].visible = showA;
    this.bubble.visible = false;
    if (p === 'A') this.drawScreenA(); else if (p === 'B') this.drawInbox(); else { O.screen(['Instituto Horizonte', 'Recepção']); }
    this.render(); this.reframe(now);
    if (p === 'C') this.ringPhone();
  }
  tabs() {
    const b = (id, t) => '<button data-act="part" data-p="' + id + '"' + (this.part === id ? ' class="on"' : '') + '>' + t + '</button>';
    return '<div class="seg">' + b('A', '🔍 A · Mesa') + b('B', '📧 B · E-mails') + b('C', '📱 C · Áudio') + '</div>';
  }
  render() {
    const p = this.part; let body = '';
    if (p === 'A') {
      const n = this.found.size, T = this.D.riscos.length;
      body = '<details class="intro" open><summary>Missão (Aula 05 – LGPD e segurança)</summary><p>A recepcionista saiu para o almoço e deixou a mesa assim. Clique nos objetos e encontre os <b>' + T + ' riscos</b> à segurança da informação. Cuidado: alguns objetos estão certos!</p></details>' +
        '<div class="prog"><span style="width:' + (n / T * 100) + '%"></span></div><p><b>' + n + '/' + T + '</b> riscos encontrados · cliques em objetos seguros: ' + this.falsos + '</p>' +
        '<div id="riscos">' + this.D.riscos.map(r => this.found.has(r.id) ? '<div class="card ok"><b>✔ ' + esc(r.nome) + '</b><span class="tag">' + esc(r.pilar) + '</span><br><small>' + esc(r.porque) + '</small></div>' : '').join('') + '</div>' +
        (n === T ? '<div class="done">🎉 Mesa segura! Os três pilares (CID): <b>C</b>onfidencialidade, <b>I</b>ntegridade e <b>D</b>isponibilidade. Siga para a parte B.</div><div class="btns"><button class="pri" data-act="part" data-p="B">Próximo: e-mails ▶</button></div>' : '<div class="btns"><button data-act="dicaA">💡 Dica</button></div>');
    } else if (p === 'B') {
      const E = this.D.emails, i = this.mail.i, e = E[i], res = this.mail.res[e.id];
      const ok = Object.values(this.mail.res).filter(x => x.ok).length;
      body = '<details class="intro"><summary>Missão (Aula 05 – phishing)</summary><p>Leia cada e-mail na tela do computador e decida o que fazer. Nem todo e-mail é golpe!</p></details>' +
        '<div class="seg four">' + E.map((x, j) => '<button data-act="mail" data-i="' + j + '"' + (j === i ? ' class="on"' : '') + ' style="--c:' + (this.mail.res[x.id] ? (this.mail.res[x.id].ok ? '#3fb950' : '#f85149') : '#79c0ff') + '">' + x.id + (this.mail.res[x.id] ? (this.mail.res[x.id].ok ? ' ✔' : ' ✖') : '') + '</button>').join('') + '</div>' +
        '<div class="card"><small class="muted">De:</small> ' + esc(e.nome) + ' &lt;<b>' + esc(e.de) + '</b>&gt;<br><small class="muted">Assunto:</small> <b>' + esc(e.assunto) + '</b><pre class="mailbody">' + esc(e.corpo) + '</pre></div>' +
        '<h4>O que você faz?</h4><div class="opts">' + e.acoes.map((a, j) => '<button data-act="acao" data-j="' + j + '"' + (res ? ' disabled' : '') + (res && res.j === j ? ' class="' + (a.ok ? 'pass' : 'fail') + '"' : '') + '>' + esc(a.t) + '</button>').join('') + '</div>' +
        (res ? '<div class="card ' + (res.ok ? 'ok' : 'bad') + '"><b>' + (res.ok ? '✔ ' : '✖ ') + esc(e.acoes[res.j].f) + '</b><br><small>' + (e.golpe ? 'Sinais de golpe:' : 'Por que é confiável:') + '</small><ul class="small">' + e.sinais.map(s => '<li>' + esc(s) + '</li>').join('') + '</ul></div>' +
          (i < E.length - 1 ? '<div class="btns"><button class="pri" data-act="mail" data-i="' + (i + 1) + '">Próximo e-mail ▶</button></div>' : '') : '') +
        (Object.keys(this.mail.res).length === E.length ? '<div class="done">Caixa de entrada concluída: ' + ok + '/' + E.length + ' decisões certas.</div><div class="btns"><button class="pri" data-act="part" data-p="C">Próximo: o áudio do diretor ▶</button></div>' : '');
    } else {
      const A = this.D.audio, r = this.audio.res;
      body = '<details class="intro" open><summary>Missão (Aula 08 – protocolo antifraude)</summary><p>São ' + esc(A.hora) + '. A diretoria está em reunião externa. O celular da recepção vibra com um áudio…</p></details>' +
        '<div class="card"><small class="muted">' + esc(A.de) + '</small><div class="btns"><button data-act="ouvir">▶ Ouvir áudio</button><button data-act="transc">📝 Ver transcrição</button></div><div id="transc"' + (this.showTr ? '' : ' hidden') + '><i>"' + esc(A.transcricao) + '"</i></div></div>' +
        '<h4>Quais sinais de alerta você percebe?</h4><div class="chips">' + A.sinais.map((s, i) => '<label class="tg"><input type="checkbox" data-sinal="' + i + '"> ' + esc(s) + '</label>').join('') + '</div>' +
        '<h4>O que você faz?</h4><div class="opts">' + A.opcoes.map((o, j) => '<button data-act="op" data-j="' + j + '"' + (r && (r === 'ok' || r === 'inc') ? ' disabled' : '') + (this.audio.j === j ? ' class="' + (o.r === 'ok' ? 'pass' : 'fail') + '"' : '') + '>' + esc(o.t) + '</button>').join('') + '</div>' +
        '<div id="fb"></div>' + (r === 'ok' || r === 'inc' ? this.formHTML() : '') +
        '<details><summary>Perguntas para fixação</summary><ol>' + this.D.fixacao.map(q => '<li>' + esc(q) + '</li>').join('') + '</ol></details>';
    }
    this.app.panel('<h2>🛡️ Aulas 05 e 08 – Recepção segura</h2>' + this.tabs() + body);
    if (p === 'C' && this.lastFb) document.getElementById('fb').innerHTML = this.lastFb;
    if (p === 'C' && (this.audio.res === 'ok' || this.audio.res === 'inc')) this.bindForm();
  }

  /* ---------- Parte A ---------- */
  pickables() {
    if (this.part === 'A') return [this.g, this.app.office.postit, this.app.office.screenMesh, ...Object.values(this.neutros)];
    if (this.part === 'C') return [this.app.office.cell, this.app.office.deskPhone];
    return [];
  }
  hoverText(o) {
    for (let x = o; x; x = x.parent) {
      if (x.userData.risk) { const r = this.D.riscos.find(r => r.id === x.userData.risk); return this.found.has(r.id) ? '✔ ' + r.nome : 'O que é isto?'; }
      if (x.userData.neutro) return this.D.neutros.find(n => n.id === x.userData.neutro).nome;
      if (x === this.app.office.cell) return 'Celular da recepção';
      if (x === this.app.office.deskPhone) return 'Telefone fixo – ramal oficial';
    }
    return null;
  }
  onPick(o) {
    if (this.part === 'C') { for (let x = o; x; x = x.parent) { if (x === this.app.office.cell) { this.act('ouvir'); return; } if (x === this.app.office.deskPhone) { this.app.toast('📞 O ramal oficial da diretoria está no cadastro. Escolha a opção certa no painel.'); return; } } return; }
    if (this.part !== 'A') return;
    for (let x = o; x; x = x.parent) {
      if (x.userData.risk) { this.foundRisk(x.userData.risk); return; }
      if (x.userData.neutro) { const n = this.D.neutros.find(n => n.id === x.userData.neutro); this.falsos++; this.app.toast('🙂 ' + esc(n.nome) + ': ' + esc(n.fala), 'info'); this.render(); return; }
    }
  }
  foundRisk(id) {
    if (this.found.has(id)) return;
    const r = this.D.riscos.find(r => r.id === id); this.found.add(id);
    this.app.toast('⚠️ <b>' + esc(r.nome) + '</b><br>' + esc(r.porque), 'warn', 5200);
    const obj = this.riskObj(id), wp = obj.getWorldPosition(V(0, 0, 0));
    const m = A_label(this.app, '✔', 'lbl mark ok'); m.position.copy(wp).add(V(0, 10, 0)); this.g.add(m); this.marks[id] = m;
    // correção animada
    const O = this.app.office, dest = {
      postit: null, ficha: V(50, 40, -20), atestado: V(50, 40, -20), impressao: V(50, 40, -20),
      lixo: O.shredder.position.clone().add(V(0, 62, 0)), pendrive: V(42, 130, -30), boleto: null, tela: null
    }[id];
    setTimeout(() => {
      if (id === 'tela') { this.lockScreen(); }
      else if (id === 'boleto') { this.stampBoleto(); }
      else if (id === 'postit') { O.postit.visible = false; }
      else this.anims.push({ o: obj, from: obj.position.clone(), to: dest, t: 0 });
    }, 900);
    this.render();
  }
  tick(dt, t) {
    for (const a of this.anims) {
      a.t = Math.min(1, a.t + dt / 0.9); const k = a.t * a.t * (3 - 2 * a.t);
      a.o.position.lerpVectors(a.from, a.to, k); a.o.position.y += Math.sin(k * Math.PI) * 25;
      if (a.t >= 1) { a.o.visible = false; a.o.userData.gone = true; }
    }
    this.anims = this.anims.filter(a => a.t < 1);
    if (this.part === 'C' && this.ringing) {
      const c = this.app.office.cell; c.position.x = -42 + Math.sin(t * 60) * 0.25 * (Math.sin(t * 3) > 0 ? 1 : 0);
    }
    if (this.handAnim) {
      const h = this.app.office.handset, a = this.handAnim; a.t = Math.min(1, a.t + dt);
      h.position.set(0, 7 + a.t * 14, -5 + a.t * 6); h.rotation.set(-a.t * 0.9, 0, a.t * 0.4);
      if (a.t >= 1) this.handAnim = null;
    }
  }
  drawScreenA() {
    const O = this.app.office;
    if (this.found.has('tela')) return this.lockScreen();
    O.screen(null, {
      draw: (g, W, H) => {
        g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#0f6cbd'; g.fillRect(0, 0, W, 50);
        text(g, 'Correio – recepcao@institutohorizonte.example', 20, 25, 22, '#fff', 'left');
        g.fillStyle = '#f0f3f7'; g.fillRect(0, 50, 300, H);
        ['Caixa de entrada (12)', 'Enviados', 'Rascunhos', 'Folha de pagamento'].forEach((s, i) => text(g, s, 20, 90 + i * 40, 19, '#222', 'left', i ? 'normal' : 'bold'));
        text(g, 'Assunto: Planilha de salários – CONFIDENCIAL', 320, 90, 22, '#111', 'left');
        wrap(g, 'Segue a planilha com salários e dados bancários de todos os colaboradores para conferência. Não encaminhar.', 640, 160, 620, 30, 20, '#333', 'center', 'normal');
        g.fillStyle = '#e7f0fb'; g.fillRect(330, 220, 300, 50); text(g, '📎 salarios_marco.xlsx', 345, 245, 20, '#0f6cbd', 'left');
      }
    });
  }
  lockScreen() {
    this.app.office.screen(null, { draw: (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#16324f'); gr.addColorStop(1, '#0b1a2b'); g.fillStyle = gr; g.fillRect(0, 0, W, H); text(g, '🔒', W / 2, H / 2 - 70, 80, '#fff'); text(g, '13:05', W / 2, H / 2 + 20, 64, '#fff', 'center', 'normal'); text(g, 'Bloqueado com Win + L', W / 2, H / 2 + 90, 30, '#9ecbff', 'center', 'normal'); } });
  }
  stampBoleto() {
    const tex = this.props.boleto.material.map, c = tex.userData.ctx, W = tex.image.width;
    c.save(); c.translate(W - 90, 110); c.rotate(-0.25); c.strokeStyle = '#c00'; c.lineWidth = 4; c.strokeRect(-70, -22, 140, 44); text(c, 'NÃO PAGAR', 0, -6, 18, '#c00'); text(c, 'confirmar fornecedor', 0, 12, 10, '#c00', 'center', 'normal'); c.restore();
    tex.needsUpdate = true;
  }

  /* ---------- Parte B ---------- */
  drawInbox() {
    const E = this.D.emails, cur = E[this.mail.i];
    this.app.office.screen(null, {
      draw: (g, W, H) => {
        g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#0f6cbd'; g.fillRect(0, 0, W, 50);
        text(g, 'Caixa de entrada – recepcao@institutohorizonte.example', 20, 25, 22, '#fff', 'left');
        g.fillStyle = '#f0f3f7'; g.fillRect(0, 50, 330, H);
        E.forEach((e, i) => {
          const y = 60 + i * 100;
          if (e === cur) { g.fillStyle = '#cfe2f8'; g.fillRect(0, y, 330, 96); }
          text(g, e.nome, 14, y + 22, 18, '#111', 'left'); wrap(g, e.assunto, 165, y + 62, 300, 22, 15, '#333', 'center', 'normal');
          const r = this.mail.res[e.id]; if (r) text(g, r.ok ? '✔' : '✖', 312, y + 22, 20, r.ok ? '#1a7f37' : '#cf222e');
        });
        text(g, 'De: ' + cur.nome + ' <' + cur.de + '>', 350, 80, 18, '#333', 'left', 'normal');
        wrap(g, cur.assunto, 680, 125, 640, 30, 24, '#111', 'center', 'bold');
        cur.corpo.split('\n').forEach((l, i) => {
          const isAnexo = /Anexo:/.test(l);
          if (isAnexo) { g.fillStyle = '#fff1e5'; g.fillRect(360, 190 + i * 90 - 22, 400, 44); }
          wrap(g, l, 680, 200 + i * 90, 620, 28, 20, isAnexo ? '#bc4c00' : '#222', 'center', isAnexo ? 'bold' : 'normal');
        });
      }
    });
  }

  /* ---------- Parte C ---------- */
  ringPhone() {
    if (this.audio.res === 'ok' || this.audio.res === 'inc') { this.ringing = false; return; }
    this.ringing = true;
    const A = this.D.audio;
    this.app.office.cellScreen((g, W, H) => {
      g.fillStyle = '#0b141a'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#202c33'; g.fillRect(0, 0, W, 70);
      g.fillStyle = '#8696a0'; g.beginPath(); g.arc(40, 35, 22, 0, 7); g.fill();
      text(g, 'Diretor Ricardo?', 72, 26, 18, '#e9edef', 'left'); text(g, '+55 11 9XXXX-0000', 72, 50, 13, '#8696a0', 'left', 'normal');
      g.fillStyle = '#005c4b'; g.fillRect(20, 160, W - 40, 80);
      text(g, '🎤 ▶ ━━━━━━━ 0:18', W / 2, 200, 20, '#e9edef');
      text(g, A.hora, W - 30, 255, 14, '#8696a0', 'right', 'normal');
      text(g, '1 áudio não ouvido', W / 2, H - 40, 16, '#25d366');
    });
  }
  formHTML() {
    return '<h4>📝 Registro do incidente</h4><div class="form" id="inc">' +
      '<label>Data<input id="f_data" type="date"></label><label>Hora<input id="f_hora" placeholder="hh:mm"></label>' +
      '<label>Canal recebido<select id="f_canal"><option value="">—</option><option>WhatsApp de número desconhecido</option><option>E-mail</option><option>Ligação telefônica</option></select></label>' +
      '<label>Quem dizia ser<input id="f_quem" placeholder="ex.: diretor"></label>' +
      '<label>Valor pedido<input id="f_valor" placeholder="R$"></label>' +
      '<label>Ação tomada<select id="f_acao"><option value="">—</option><option>Não paguei e confirmei pelo ramal oficial</option><option>Paguei o valor</option><option>Ignorei a mensagem</option></select></label>' +
      '<label>Confirmado com<input id="f_conf" placeholder="nome e canal"></label>' +
      '<label class="tg"><input type="checkbox" id="f_ti"> Reportado à TI / segurança</label>' +
      '<label class="full">Observações<textarea id="f_obs" rows="2"></textarea></label>' +
      '<label>Registrado por<input id="f_por" placeholder="seu nome"></label>' +
      '</div><div class="btns"><button class="pri" id="btnReg">Gerar registro</button></div><div id="regOut"></div>';
  }
  bindForm() {
    const $ = (s) => document.getElementById(s);
    $('btnReg').onclick = () => {
      const f = { data: $('f_data').value, hora: $('f_hora').value.trim(), canal: $('f_canal').value, quem: $('f_quem').value.trim(), valor: $('f_valor').value.trim(), acao: $('f_acao').value, conf: $('f_conf').value.trim(), ti: $('f_ti').checked, obs: $('f_obs').value.trim(), por: $('f_por').value.trim() };
      const err = [];
      if (!/14\s*[:h]\s*10/i.test(f.hora)) err.push('Hora: o áudio chegou às 14h10.');
      if (!/25[.\s]?000/.test(f.valor.replace(/\s/g, ''))) err.push('Valor: confira o valor pedido no áudio (R$ 25.000,00).');
      if (!f.canal) err.push('Informe o canal em que o pedido chegou.');
      if (!f.acao) err.push('Informe a ação tomada.'); else if (/Paguei/.test(f.acao)) err.push('Ação: o protocolo é não pagar antes de confirmar.');
      if (!f.ti) err.push('Marque que o incidente foi reportado à TI: os colegas também podem ser alvo.');
      if (!f.por) err.push('Quem fez o registro?');
      const out = $('regOut');
      if (err.length) { out.innerHTML = '<div class="warnbox small">' + err.map(esc).join('<br>') + '</div>'; return; }
      const dt = f.data ? f.data.split('-').reverse().join('/') : '(data)';
      const txt = 'REGISTRO DE INCIDENTE DE SEGURANÇA – Instituto Horizonte\n' +
        'Data/hora: ' + dt + ' às ' + f.hora + '\nCanal: ' + f.canal + '\nSolicitante alegado: ' + (f.quem || '-') + '\nPedido: Pix de ' + f.valor + ' para fornecedor novo, com urgência e sigilo\n' +
        'Ação tomada: ' + f.acao + '\nConfirmação: ' + (f.conf || '-') + '\nReportado à TI: sim\nObservações: ' + (f.obs || '-') + '\nRegistrado por: ' + f.por + '\n';
      this.regTxt = txt;
      out.innerHTML = '<pre class="code">' + esc(txt) + '</pre><div class="btns"><button id="btnTxt">⬇ Baixar .txt</button><button id="btnCopy">📋 Copiar</button></div><div class="done">✔ Protocolo completo: desconfiar, confirmar por outro canal, registrar e reportar.</div>';
      $('btnTxt').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain;charset=utf-8' })); a.download = 'Registro_Incidente.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
      $('btnCopy').onclick = () => { navigator.clipboard?.writeText(txt).then(() => this.app.toast('Copiado!', 'ok'), () => this.app.toast('Não foi possível copiar; selecione o texto.', 'warn')); };
    };
  }

  act(a, b) {
    if (a === 'part') this.setPart(b.dataset.p);
    else if (a === 'dicaA') {
      const falta = this.D.riscos.filter(r => !this.found.has(r.id));
      const r = falta[Math.floor(Math.random() * falta.length)]; if (!r) return;
      const wp = this.riskObj(r.id).getWorldPosition(V(0, 0, 0));
      this.app.flyTo(wp, wp.clone().add(V(40, 70, 70)));
      this.app.toast('💡 Olhe com atenção para esta região…');
    }
    else if (a === 'mail') { this.mail.i = +b.dataset.i; this.drawInbox(); this.render(); }
    else if (a === 'acao') {
      const e = this.D.emails[this.mail.i], j = +b.dataset.j; this.mail.res[e.id] = { j, ok: e.acoes[j].ok };
      this.drawInbox(); this.render();
    }
    else if (a === 'ouvir') {
      const A = this.D.audio; this.showTr = true; const tr = document.getElementById('transc'); if (tr) tr.hidden = false;
      try {
        const u = new SpeechSynthesisUtterance(A.transcricao); u.lang = 'pt-BR'; u.rate = 1.12;
        const v = speechSynthesis.getVoices().find(v => /pt(-|_)BR/i.test(v.lang)); if (v) u.voice = v;
        speechSynthesis.cancel(); speechSynthesis.speak(u);
      } catch (e) { }
      this.ringing = false;
    }
    else if (a === 'transc') { this.showTr = !this.showTr; const tr = document.getElementById('transc'); if (tr) tr.hidden = !this.showTr; }
    else if (a === 'op') {
      const o = this.D.audio.opcoes[+b.dataset.j]; this.audio.res = o.r; this.audio.j = +b.dataset.j; this.audio.tries++;
      const cls = o.r === 'ok' ? 'ok' : o.r === 'fraude' ? 'bad' : 'warn';
      this.lastFb = '<div class="card ' + cls + '"><b>' + (o.r === 'ok' ? '✔ ' : o.r === 'fraude' ? '💸 ' : '⚠️ ') + esc(o.f) + '</b></div>' +
        (o.r === 'ok' || o.r === 'inc' ? '' : '<p class="small">Tente outra opção.</p>');
      this.ringing = false;
      if (o.r === 'ok') {
        this.handAnim = { t: 0 }; this.bubble.element.innerHTML = '📞 Ramal da diretoria: <b>"Não pedi nada! Ainda bem que você confirmou. Registre e avise a TI."</b>'; this.bubble.visible = true;
        this.app.flyTo(V(-48, 85, -40), V(-10, 140, 50));
      }
      if (o.r === 'fraude') this.app.toast('💸 R$ 25.000,00 transferidos para o golpista.', 'err', 4500);
      this.render();
    }
  }
}
function A_label(app, html, cls) { return app.label(html, cls); }
