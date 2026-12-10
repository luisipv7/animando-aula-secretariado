/* =========================================================================
   Escritório 3D – conteúdo editável (Secretariado · Educação Digital)
   Instituto Horizonte (empresa fictícia, Gravataí/RS). Todos os nomes,
   e-mails, valores e documentos são inventados para fins didáticos.
   Edite os textos abaixo à vontade; não altere os nomes das chaves (id, ok…).
   ========================================================================= */
window.SEC3D = {

  /* ---------------- Aula 01 – Ergonomia (NR-17) ---------------- */
  ergo: {
    checklist: [
      { id: 'monitor', titulo: 'Topo do monitor na linha dos olhos, a cerca de um braço de distância (50 a 70 cm)' },
      { id: 'punhos', titulo: 'Punhos retos e apoiados ao digitar' },
      { id: 'coluna', titulo: 'Coluna apoiada no encosto e pés no chão ou no apoio' },
      { id: 'cotovelos', titulo: 'Cotovelos perto de 90° e ombros relaxados' },
      { id: 'pausas', titulo: 'Pausas ativas ao longo do expediente' }
    ],
    alturas: [155, 165, 180],
    dicas: {
      monitorAlto: 'O topo da tela está acima dos olhos: o pescoço fica inclinado para trás. Baixe o monitor.',
      monitorBaixo: 'A tela está muito baixa: o pescoço curva para a frente. Eleve o monitor (suporte ou livros).',
      monitorPerto: 'Tela perto demais: cansa a vista. Afaste para cerca de um braço (50 a 70 cm).',
      monitorLonge: 'Tela longe demais: o corpo tende a inclinar para a frente. Aproxime para 50 a 70 cm.',
      punhosPes: 'Os pezinhos do teclado levantados dobram os punhos para cima. Deixe o teclado plano.',
      punhosApoio: 'Sem apoio os punhos ficam "pendurados". Use o apoio de punho nas pausas da digitação.',
      tecladoLonge: 'Teclado longe da borda: os braços esticam e os ombros sobem. Traga-o para mais perto (8 a 15 cm da borda).',
      pesPendurados: 'Os pés não alcançam o chão: a parte de trás da coxa fica pressionada. Baixe a cadeira ou use o apoio para os pés.',
      joelhosAltos: 'Cadeira muito baixa: os joelhos ficam acima do quadril. Suba o assento.',
      encosto: 'Encosto reto demais ou muito deitado: a coluna perde o apoio. Ajuste entre 95° e 110°.',
      cotovelos: 'O ângulo do cotovelo está longe de 90°. Ajuste a altura da cadeira até os antebraços ficarem quase paralelos à mesa.',
      pausas: 'Clique em "Fazer pausa ativa" para alongar.'
    },
    pausa: 'Regra 20-20-20: a cada 20 minutos, olhe para algo a 20 pés (cerca de 6 m) por 20 segundos. E a cada hora, levante, alongue pescoço, ombros e punhos.',
    fixacao: [
      'Qual ajuste resolveu mais itens do checklist de uma vez?',
      'Por que o ajuste ideal muda quando a pessoa tem 1,55 m ou 1,80 m?',
      'Que adaptação simples, sem custo, você faria na sua casa ou na escola?'
    ]
  },

  /* ---------------- Aula 03 – Teclado de atalhos ---------------- */
  atalhos: {
    /* teclas: KeyboardEvent.code; "reservado" = o navegador ou o Windows usa antes da página */
    lista: [
      { combo: ['Control', 'KeyC'], nome: 'Copiar' },
      { combo: ['Control', 'KeyX'], nome: 'Recortar' },
      { combo: ['Control', 'KeyV'], nome: 'Colar' },
      { combo: ['Control', 'KeyZ'], nome: 'Desfazer' },
      { combo: ['Control', 'KeyY'], nome: 'Refazer' },
      { combo: ['Control', 'KeyN'], nome: 'Negrito (Word em português)', reservado: true },
      { combo: ['Control', 'KeyI'], nome: 'Itálico (Word em português)' },
      { combo: ['Control', 'KeyS'], nome: 'Sublinhado (Word em português)' },
      { combo: ['Control', 'KeyJ'], nome: 'Justificar (Word em português)' },
      { combo: ['Control', 'KeyE'], nome: 'Centralizar (Word em português)' },
      { combo: ['Control', 'KeyB'], nome: 'Salvar (Word em português)' },
      { combo: ['Control', 'KeyT'], nome: 'Selecionar tudo (Word em português)', reservado: true },
      { combo: ['Shift', 'F3'], nome: 'Alternar MAIÚSCULAS / minúsculas (Word)' },
      { combo: ['Control', 'Home'], nome: 'Ir para o início do documento' },
      { combo: ['Control', 'End'], nome: 'Ir para o fim do documento' },
      { combo: ['Shift', 'End'], nome: 'Selecionar até o fim da linha' },
      { combo: ['Shift', 'Home'], nome: 'Selecionar até o início da linha' },
      { combo: ['F12'], nome: 'Salvar como (Word)' },
      { combo: ['Control', 'KeyP'], nome: 'Imprimir' },
      { combo: ['Control', 'KeyF'], nome: 'Localizar' },
      { combo: ['Meta', 'KeyL'], nome: 'Bloquear o computador', reservado: true },
      { combo: ['Alt', 'Tab'], nome: 'Alternar entre janelas', reservado: true },
      { combo: ['Meta', 'KeyD'], nome: 'Mostrar a área de trabalho', reservado: true },
      { combo: ['Meta', 'ArrowLeft'], nome: 'Encaixar a janela à esquerda', reservado: true },
      { combo: ['Meta', 'ArrowRight'], nome: 'Encaixar a janela à direita', reservado: true }
    ],
    recibo: {
      empresa: 'INSTITUTO HORIZONTE',
      cidadeData: 'Gravataí, 10 de abril de 2026.',
      titulo: 'recibo de adiantamento de viagem',
      corpo: 'Recebi do Instituto Horizonte a importância de R$ 1.280,00 (mil duzentos e oitenta reais), referente ao adiantamento de despesas da viagem a Porto Alegre entre 13 e 15 de abril de 2026. Comprometo-me a apresentar a prestação de contas até 20/04/2026.',
      assinatura: 'André Duarte – Gerente de Operações',
      passos: [
        { combo: ['Control', 'KeyT'], faz: 'Selecione todo o texto', efeito: 'tudo' },
        { combo: ['Control', 'KeyJ'], faz: 'Justifique o texto selecionado', efeito: 'justificar' },
        { combo: ['Control', 'Home'], faz: 'Leve o cursor para o início do documento', efeito: 'inicio' },
        { combo: ['Shift', 'End'], faz: 'Selecione a linha do título (até o fim da linha)', efeito: 'linha' },
        { combo: ['Control', 'KeyE'], faz: 'Centralize o título', efeito: 'centralizar' },
        { combo: ['Control', 'KeyN'], faz: 'Deixe o título em negrito', efeito: 'negrito' },
        { combo: ['Shift', 'F3'], faz: 'Pressione até o título ficar em MAIÚSCULAS', efeito: 'maiusculas', repetir: true },
        { combo: ['Control', 'KeyB'], faz: 'Salve o documento', efeito: 'salvar' }
      ]
    },
    rodadas: 10,
    segundos: 60
  },

  /* ---------------- Aulas 05 e 08 – Recepção segura ---------------- */
  recepcao: {
    riscos: [
      { id: 'postit', nome: 'Post-it com senha colado no monitor', porque: 'Senha à vista de qualquer visitante. Use um gerenciador de senhas e ative o 2FA.', pilar: 'Confidencialidade' },
      { id: 'tela', nome: 'Computador desbloqueado com o e-mail aberto', porque: 'Qualquer pessoa pode ler ou enviar mensagens em seu nome. Ao levantar: Win+L.', pilar: 'Confidencialidade' },
      { id: 'ficha', nome: 'Ficha de cadastro com CPF e dados bancários sobre a mesa', porque: 'Dados pessoais expostos (LGPD). Guarde em pasta fechada ou gaveta com chave.', pilar: 'Confidencialidade' },
      { id: 'atestado', nome: 'Atestado médico de colaborador no balcão', porque: 'Dado pessoal SENSÍVEL (saúde). Só quem precisa pode ver: envelope lacrado para Gestão de Pessoas.', pilar: 'Confidencialidade' },
      { id: 'impressao', nome: 'Folha de pagamento esquecida na impressora', porque: 'Impressões esquecidas vazam dados. Retire na hora ou use impressão com senha.', pilar: 'Confidencialidade' },
      { id: 'lixo', nome: 'Cópias de cadastros jogadas no lixo comum', porque: 'Papel com dados pessoais vai para a fragmentadora, nunca para o lixo comum.', pilar: 'Confidencialidade' },
      { id: 'pendrive', nome: 'Pen drive desconhecido "esquecido" na mesa', porque: 'Pode conter vírus. Nunca conecte; entregue à TI.', pilar: 'Integridade' },
      { id: 'boleto', nome: 'Boleto com beneficiário diferente do fornecedor', porque: 'Sinal de fraude de boleto. Confira o beneficiário e confirme com o fornecedor pelo telefone do cadastro.', pilar: 'Integridade' }
    ],
    neutros: [
      { id: 'fragmentadora', nome: 'Fragmentadora', fala: 'Tudo certo: é aqui que papéis com dados pessoais devem ir.' },
      { id: 'telefone', nome: 'Telefone fixo (ramal)', fala: 'Canal oficial: use-o para confirmar pedidos suspeitos.' },
      { id: 'planta', nome: 'Planta', fala: 'Só uma planta. Nenhum risco aqui!' },
      { id: 'caneca', nome: 'Caneca', fala: 'Café, não dados. Tudo certo.' },
      { id: 'armario', nome: 'Arquivo com chave', fala: 'Bom lugar para guardar documentos com dados pessoais.' }
    ],
    emails: [
      {
        id: 'A', de: 'cadastro@instituto-atualiza.example', nome: 'Atualização Cadastral', assunto: 'Atualize seu cadastro HOJE para não perder o acesso',
        corpo: 'Prezado colaborador,\nDetectamos pendências no seu cadastro. Responda este e-mail com seu CPF, banco, agência e conta até as 18h de hoje, ou seu acesso será bloqueado.\nEquipe de Atualização',
        golpe: true,
        sinais: ['Remetente de domínio estranho (instituto-atualiza.example)', 'Pede CPF e dados bancários por e-mail', 'Ameaça e prazo curto'],
        acoes: [
          { t: 'Responder com os dados para não perder o acesso', ok: false, f: 'Nunca envie dados pessoais ou bancários por e-mail. Empresas sérias não pedem isso assim.' },
          { t: 'Não responder, reportar à TI como phishing e excluir', ok: true, f: 'Correto! Reportar ajuda a TI a bloquear o golpe para todos.' },
          { t: 'Encaminhar para colegas perguntando se é verdade', ok: false, f: 'Encaminhar espalha o golpe. Reporte à TI pelo canal oficial.' }
        ]
      },
      {
        id: 'B', de: 'notificacao@avisos.example', nome: 'Avisos Judiciais', assunto: 'Intimação – abra o anexo imediatamente',
        corpo: 'Você possui uma intimação pendente. Abra o arquivo anexo para evitar penalidades.\nAnexo: Intimacao.pdf.exe',
        golpe: true,
        sinais: ['Anexo com extensão dupla: .pdf.exe é um programa, não um PDF', 'Linguagem de medo e urgência', 'Remetente genérico'],
        acoes: [
          { t: 'Abrir o anexo para ver do que se trata', ok: false, f: '.exe é um programa: abrir pode instalar vírus ou sequestrar arquivos (ransomware).' },
          { t: 'Não abrir, reportar à TI como phishing', ok: true, f: 'Correto! A extensão dupla .pdf.exe denuncia o golpe.' },
          { t: 'Baixar o anexo e abrir depois em casa', ok: false, f: 'O risco é o mesmo em qualquer computador. Não abra.' }
        ]
      },
      {
        id: 'C', de: 'contas@fornecedor-novo.example', nome: 'Financeiro – Fornecedor', assunto: 'URGENTE: nova conta para pagamento',
        corpo: 'Bom dia! Mudamos de banco. Favor pagar a fatura em aberto na NOVA conta abaixo em até 1 hora, para evitar multa.\nBanco Fictício · Ag 0001 · Conta 99999-9',
        golpe: true,
        sinais: ['Mudança de conta bancária por e-mail', 'Urgência: pagar em 1 hora', 'Domínio diferente do fornecedor conhecido'],
        acoes: [
          { t: 'Pagar na nova conta para evitar a multa', ok: false, f: 'Golpe clássico de troca de conta. O dinheiro iria para o golpista.' },
          { t: 'Ligar para o fornecedor no telefone do cadastro antigo e confirmar antes de qualquer pagamento', ok: true, f: 'Correto! Confirme por um segundo canal, que você já conhecia.' },
          { t: 'Responder o próprio e-mail pedindo confirmação', ok: false, f: 'Quem responde é o próprio golpista. Use outro canal.' }
        ]
      },
      {
        id: 'D', de: 'gestaodepessoas@institutohorizonte.example', nome: 'Gestão de Pessoas', assunto: 'Lembrete: treinamento de LGPD na sexta, 9h',
        corpo: 'Olá! Lembramos que o treinamento de LGPD será na sexta-feira, às 9h, na sala 2. Não é preciso responder.\nGestão de Pessoas – Instituto Horizonte',
        golpe: false,
        sinais: ['Domínio da própria empresa', 'Não pede dados, links ou anexos', 'Sem urgência ou ameaça'],
        acoes: [
          { t: 'Reportar como phishing', ok: false, f: 'Este é legítimo: domínio da empresa, sem pedido de dados e sem urgência.' },
          { t: 'Anotar na agenda: é um aviso interno legítimo', ok: true, f: 'Correto! Nem todo e-mail é golpe: saber reconhecer o legítimo também é segurança.' }
        ]
      }
    ],
    audio: {
      hora: '14:10',
      de: 'WhatsApp · número desconhecido · foto do diretor',
      transcricao: 'Oi, é o diretor Ricardo. Estou numa reunião fora e não posso falar. Preciso que você faça agora um Pix de R$ 25.000,00 para um fornecedor novo, é urgente e confidencial, não comenta com ninguém. Te mando a chave em seguida.',
      sinais: ['Urgência', 'Sigilo ("não comenta com ninguém")', 'Dinheiro', 'Canal fora do habitual (número desconhecido)', 'Fornecedor novo, sem cadastro'],
      opcoes: [
        { t: 'Fazer o Pix: é o diretor e é urgente', r: 'fraude', f: 'Fraude consumada: R$ 25.000,00 perdidos. Urgência + sigilo + dinheiro é o tripé do golpe do falso diretor.' },
        { t: 'Responder no mesmo WhatsApp pedindo confirmação', r: 'insuf', f: 'Insuficiente: quem responde é o próprio golpista. A confirmação precisa vir de OUTRO canal.' },
        { t: 'Não pagar e ligar para o diretor no ramal/telefone oficial do cadastro, pedindo a palavra-código', r: 'ok', f: 'Correto! Segundo canal + palavra-código. O diretor confirma: ele não pediu nada. Agora registre o incidente.' },
        { t: 'Ignorar a mensagem e seguir o trabalho', r: 'inc', f: 'Incompleto: você evitou o prejuízo, mas a empresa precisa saber. Registre e reporte o incidente à TI.' }
      ]
    },
    fixacao: [
      'Quais dos 8 riscos da recepção você já viu acontecer na vida real?',
      'Quais sinais aparecem em quase todos os golpes (e-mail e áudio)?',
      'Qual é o protocolo antifraude em 4 passos?'
    ]
  },

  /* ---------------- Aula 13 – Escritório sustentável ---------------- */
  verde: {
    briefing: 'Reduzir o consumo de papel de 10.000 para 2.000 folhas por mês em 12 meses; organizar a coleta de eletrônicos em 60 dias; desligar monitores e ar-condicionado no fim de cada turno a partir da próxima semana.',
    areas: ['Administração', 'Infraestrutura', 'Gestão de Pessoas'],
    itens: [
      { id: 'monitores', nome: 'Monitor ligado depois do expediente', acao: 'Desligar monitores no fim do turno', meta: 'Energia', prazo: 'Próxima semana', area: 'Infraestrutura' },
      { id: 'ar', nome: 'Ar-condicionado ligado com a janela aberta', acao: 'Fechar janelas e desligar o ar no fim do turno', meta: 'Energia', prazo: 'Próxima semana', area: 'Infraestrutura' },
      { id: 'luzes', nome: 'Luzes acesas na sala vazia', acao: 'Apagar as luzes ao sair (checklist do último a sair)', meta: 'Energia', prazo: 'Próxima semana', area: 'Administração' },
      { id: 'impressora', nome: 'Impressora imprimindo e-mails', acao: 'Imprimir só o necessário, frente e verso; preferir documentos digitais', meta: 'Papel: de 10.000 para 2.000 folhas/mês', prazo: '12 meses', area: 'Administração' },
      { id: 'pilhas', nome: 'Pilhas e mouse quebrado no lixo comum', acao: 'Separar eletrônicos e pilhas para a coleta', meta: 'Coleta de eletrônicos', prazo: '60 dias', area: 'Infraestrutura' },
      { id: 'toner', nome: 'Cartucho de toner usado jogado no chão', acao: 'Devolver o toner para logística reversa (fornecedor)', meta: 'Coleta de eletrônicos', prazo: '60 dias', area: 'Administração' },
      { id: 'carregador', nome: 'Carregador ligado na tomada sem celular', acao: 'Tirar carregadores da tomada ao sair', meta: 'Energia', prazo: 'Próxima semana', area: 'Gestão de Pessoas' }
    ],
    fixacao: [
      'Qual das ações tem o menor custo e o maior impacto?',
      'Como medir se a meta de papel está sendo cumprida mês a mês?',
      'Como envolver os colegas (Gestão de Pessoas) para a mudança virar hábito?'
    ]
  }
};
