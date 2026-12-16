# Rei dos Pênaltis • Brasil 2027 • v4.1

Jogo de pênaltis para um jogador contra o computador. Os 20 clubes são os participantes da [Série A de 2027](https://www.uol.com.br/esporte/futebol/ultimas-noticias/2026/12/02/brasileirao-2027-todos-os-times-da-serie-a.ghtm). O mata-mata é uma criação do jogo. Os escudos são ilustrações personalizadas. Projeto independente.

## O que mudou na versão 4.1

- O goleiro acompanha a altura do chute, aterrissa, amortece a queda e se levanta antes da próxima cobrança. O movimento continua mesmo quando a bola entra ou vai para fora.
- Os jogadores erguem a taça no gramado, tanto no fim da campanha quanto em **Rever festa**.
- O samba começa ao abrir o jogo quando o navegador permite. Se houver bloqueio, um toque ou clique já inicia o som, inclusive no alto-falante.

## O que mudou na versão 4

- Quando você termina uma disputa, aparecem os outros placares da rodada, mesmo se você perder. Se o sorteio colocar seu clube diretamente nas oitavas, a preliminar já aparece concluída.
- A próxima fase é sorteada quando você aperta o botão de sorteio. Só os classificados entram na rodada seguinte. Os dois vencedores das semifinais jogam a final.
- Antes da semifinal, toque em um dos clubes da outra chave para registrar um palpite opcional. O palpite não muda o resultado. Os placares e confrontos já definidos ficam salvos no navegador.

### Força dos adversários

Usamos os pontos das 38 rodadas de 2026 da [Série A](https://portaldesports.com.br/tabela-do-brasileirao/) e da [Série B](https://www.band.com.br/esportes/futebol/campeonato-brasileiro-serie-b-2026). A força dos quatro promovidos usa uma escala própria, próxima dos clubes que permaneceram na Série A. O Fragmentado FC tem força neutra.

Nos duelos simulados, cada cobrança tem chance base de 72% de gol e um ajuste de até 2,45 pontos percentuais por time conforme a diferença de força. Os chutes são simulados um de cada vez, incluindo as alternadas. Contra o jogador, a força influencia levemente o alcance do goleiro adversário e a frequência de chutes para fora. Os parâmetros são escolhas de equilíbrio do jogo, sem pretensão de prever partidas reais.

## Para jogar no computador

Extraia todo o ZIP e abra `index.html` no navegador. Mantenha os arquivos juntos. Não precisa instalar dependências.

1. Escolha o time e aperte **Jogar**. O dado sorteia um time.
2. Confira o adversário e aperte **Iniciar partida**.
3. **Cobrança**. Segure o botão esquerdo do mouse para subir a seta. Ela continua indo de um lado para o outro enquanto sobe. Solte para fixar a direção e a altura. Clique de novo para chutar. No celular, segure, solte e toque outra vez. Uma mira vermelha indica risco de trave ou de chute para fora.
4. **Defesa**. Clique ou toque uma vez dentro do gol onde você quer que o goleiro pule. O adversário já escolheu o chute.
5. Use o botão de pausa ou Esc para voltar ao menu. Para retomar, selecione o mesmo clube e aperte **Continuar**.

A trilha original de samba toca mais baixo nas partidas. O canto da torcida e as reações a gols, defesas e erros foram sintetizados para o jogo. Use o ícone de alto-falante para silenciar ou reativar o áudio. Ao recarregar o jogo, o som volta a ficar habilitado.

**Fragmentado FC**. Conquiste seu primeiro título com qualquer clube para liberar o time especial. Ele fica disponível abaixo dos outros times na seleção. Títulos de versões anteriores salvos no mesmo navegador e endereço também contam. Use o ícone da taça e escolha **Rever festa** para assistir à comemoração de cada campeão.

Quando você escolhe o Fragmentado FC, os 21 clubes participam. Dez são sorteados para jogar a preliminar e onze avançam diretamente. Nas outras campanhas, oito times sorteados disputam quatro vagas na preliminar. Os outros doze começam nas oitavas. Cada confronto tem até cinco cobranças por equipe, com encerramento antecipado quando o outro time já não pode empatar. Em caso de empate, as cobranças continuam em pares. Quem perder sai da copa.

O progresso e a galeria de títulos usam o armazenamento local do navegador quando disponível. Cada endereço tem seu próprio histórico. Abrir o jogo no GitHub Pages não transfere a campanha salva em outro endereço.

## Quando quiser usar o GitHub

1. Confirme se está na sua conta do GitHub e escolha um repositório vazio.
2. Envie os arquivos extraídos para a raiz da branch `main`. O arquivo `index.html` deve aparecer diretamente na página inicial do repositório, junto de `style.css`, `jogo.js`, `campo.js`, `clubes.js`, `festa.js`, `som.js`, `sons.js`, `estadio.png`, `title.svg`, `barlow.ttf` e `OFL.txt`. Enviar apenas o ZIP não ativa o jogo.
3. Para apenas guardar o código, pare aqui. Se quiser colocar o jogo na internet, confira a visibilidade desejada antes de ativar o Pages. O site pode ficar público mesmo quando o repositório é privado.
4. Em **Settings → Pages → Build and deployment**, escolha **Deploy from a branch**. Selecione `main` e `/ (root)`. Salve em **Save**.
5. Aguarde a conclusão da publicação. Abra o endereço indicado pelo GitHub Pages e teste uma partida.

[Guia do GitHub Pages em português](https://docs.github.com/pt/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Onde editar

- `clubes.js` contém os times, as paletas, os uniformes e os escudos.
- `jogo.js` controla menus, sorteio, placar, sons e progresso.
- `campo.js` controla a mira, a defesa, os personagens e a trajetória da bola.
- `festa.js` desenha e anima os sete jogadores e a taça após a vitória na final.
- `som.js` controla os volumes e os sons de torcida. `sons.js` contém os MP3 em Base64 para o jogo também funcionar offline.
- `style.css` define a interface. A fonte Barlow Condensed acompanha a licença SIL Open Font License em `OFL.txt`.
