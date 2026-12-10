# Escritório 3D – Secretariado · Educação Digital

Atividades em 3D para o curso de **Secretariado** (ETE Mascarenhas), com a empresa fictícia **Instituto Horizonte** do roteiro das aulas. Roda no navegador, sem instalar nada. Feito com a biblioteca [three.js](https://threejs.org/) (licença MIT); o escritório, a pessoa e os objetos são gerados pelo próprio código. Nomes, e-mails, CPFs e valores são inventados.

## Atividades

**Aula 01 – Estação ergonômica (NR-17)** (`index.html?aula=01`)
Uma colaboradora sentada à mesa. O aluno ajusta a altura do assento, a altura e a posição do monitor, a distância do teclado, o encosto, os pezinhos do teclado, o apoio de punho e o apoio para os pés. A postura da pessoa muda na hora e o checklist dos 5 itens da NR-17 dos slides fica verde ou vermelho, com o motivo. A linha de visão mostra a distância olhos–tela. A pessoa pode ter 1,55 m, 1,65 m ou 1,80 m: o ajuste ideal muda (as mais baixas precisam do apoio para os pés). O botão "pausa ativa" faz o alongamento e mostra a regra 20-20-20.

**Aula 03 – Teclado de atalhos** (`index.html?aula=03`)
Teclado ABNT2 em 3D. Três modos:
- *Recibo sem mouse*: formata o recibo de adiantamento do André Duarte (dados de `Aula_03/Dados_Recibo.txt`) só com atalhos do Word em português: Ctrl+T, Ctrl+J, Ctrl+Home, Shift+End, Ctrl+E, Ctrl+N, Shift+F3 e Ctrl+B. O documento muda na tela do monitor a cada passo.
- *Desafio*: 60 segundos para acertar o máximo de atalhos (dica com as teclas acesas depois de 6 s).
- *Explorar*: faça qualquer combinação e veja o que ela faz; tabela de referência.

Funciona com o teclado real ou clicando nas teclas 3D (Ctrl, Shift, Alt e Win ficam presas). Ctrl+N, Ctrl+T e os atalhos com Win ou Alt+Tab são tomados pelo navegador ou pelo Windows antes da página: nesses casos, clique nas teclas 3D (estão marcados com 🖱).

**Aulas 05 e 08 – Recepção segura** (`index.html?aula=05` ou `?aula=08`)
- *A · Mesa*: a recepcionista saiu para o almoço. Ache os 8 riscos (post-it com senha, tela desbloqueada, ficha com CPF e dados bancários, atestado médico, folha de pagamento na impressora, cadastros no lixo comum, pen drive desconhecido, boleto com beneficiário diferente). Fragmentadora, telefone e arquivo com chave são "pegadinhas" corretas.
- *B · E-mails*: os casos A, B e C de `Aula_05/Mensagens_Simuladas.txt` mais um e-mail legítimo. O aluno escolhe a ação e vê os sinais de golpe.
- *C · Áudio*: às 14h10 chega o áudio do "diretor" pedindo um Pix de R$ 25.000,00 (caso de `Aula_08/Registro_Incidente.txt`). O áudio é lido pela voz do navegador. O aluno escolhe entre pagar, responder no WhatsApp, ligar para o ramal oficial ou ignorar. Depois preenche o registro do incidente, que pode ser baixado em `.txt`.

**Aula 13 – Escritório sustentável** (`index.html?aula=13`)
São 18h30. O aluno encontra 7 desperdícios (monitor ligado, ar-condicionado com a janela aberta, luzes acesas, impressora imprimindo e-mails, pilhas e mouse no lixo comum, toner no chão, carregador na tomada). O medidor de consumo cai a cada correção, e cada correção vira uma linha do plano de ação (Meta / Ação / Prazo) do briefing de `Aula_13`. O aluno escolhe a área responsável (Administração, Infraestrutura ou Gestão de Pessoas) e pode exportar a tabela em CSV ou copiá-la para o Word/Excel.

## Usar e publicar

- Offline: abra `index.html` com dois cliques (Chrome ou Edge atualizados, com WebGL).
- GitHub Pages: envie todo o conteúdo desta pasta para um repositório e ative *Settings → Pages → Deploy from a branch (main, /root)*.
- Links para os slides: `index.html?aula=01`, `?aula=03`, `?aula=05`, `?aula=08`, `?aula=13`.

## Editar

Os textos (checklist, atalhos, recibo, riscos, e-mails, áudio, briefing e itens do plano) ficam em `dados.js`, sem precisar recompilar. O código-fonte está em `codigo-fonte/`; para recompilar: `cd codigo-fonte && npm install && npm run build`.
