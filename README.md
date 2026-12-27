# Cruzalume

Jogo Android de perguntas em torre, original e 100% offline. Cada fase é uma **torre de perguntas**: todas as respostas têm o mesmo número de letras, uma por andar, e cada resposta certa acende letras nas outras perguntas. São 65 fases (mundos 1 a 3 com 4 capítulos cada, e o mundo 4, Mirante das Novidades, que cresce a cada lote de perguntas; 5 fases por capítulo), 466 perguntas de campanha, cada uma com pista direta, pista extra e pista esperta, um desafio diário e desafios da semana com banco próprio de 121 perguntas. Cada pergunta de uma fase é de um assunto diferente (são 34 assuntos).

## Como a torre funciona
- Cada andar é uma pergunta. Todas as respostas da torre têm o mesmo tamanho (4 a 10 letras), e a torre tem de 4 a 8 andares.
- Algumas casas têm um **número pequeno**: casas com o mesmo número têm a mesma letra, em perguntas diferentes. Ao acertar uma resposta, a letra acende na casa ligada, com brilho e um som que sobe a cada letra.
- O gerador escolhe as ligações sozinho: cada pergunta fica ligada a pelo menos uma outra e a torre toda fica conectada. A quantidade e se os números aparecem ficam em `config.js` (`torre.ligacoes` e `torre.mostrarNumeros`).
- A palavra secreta continua: as casas com número vermelho no canto formam a secreta, nessa ordem.
- **Presentes:** a cada 5 fases novas concluídas o jogador ganha dicas grátis, que não gastam moedas e aparecem no botão Dica. O ritmo e os itens ficam em `config.js` (`presentes`).
- O desafio diário também é uma torre: 6 perguntas do mesmo tamanho, cada uma de um tema diferente do banco diário.

## Desafios da semana
A semana vai de segunda a domingo, pela data do aparelho, e tudo é montado no próprio celular, sem internet (`jogo/js/nucleo/semanal.js`).
- **Torre da semana:** 8 perguntas do banco diário, cada uma de um tema diferente, com 7, 8 ou 6 letras em rodízio. Vale 80, 100 ou 150 moedas, conforme o nível.
- **Missões:** 3 por semana, sorteadas pela data: duas de constância (concluir torres, fases novas, desafios do dia, respostas certas, dias de jogo) e uma de habilidade (sem dicas, secreta antes do fim, nível Difícil). Cada uma paga 40 moedas na hora.
- **Baú da semana:** com a torre e as 3 missões prontas, abre e paga 60 moedas e dicas grátis.
- Números e itens em `config.js` (`premios.semanal`, `premios.missao`, `premios.bau` e `semanal`).

## Dificuldade
| Nível | Pista | Dicas | Prêmio por fase |
|---|---|---|---|
| Fácil | direta | preço normal, com pista extra | 20 |
| Médio (padrão) | esperta | preço normal; dá para comprar a pista direta | 30 |
| Difícil | esperta, sem mostrar o assunto | dobro do preço, sem pista extra | 50 |

Rejogar num nível maior paga só a diferença. Trocar no meio da fase é permitido, e o prêmio segue o nível mais fácil usado.

## Rodar no computador
Abra `jogo/index.html` no Chrome. Não precisa de servidor nem de instalação. Para simular um celular: F12 e depois Ctrl+Shift+M.

## Gerar o APK
**Opção A, GitHub Actions (nada para instalar):** suba esta pasta para um repositório. A cada envio para `main`, a aba *Actions* roda os testes e gera o APK em *Artifacts*, com o nome `cruzalume-apk`.

**Opção B, Android Studio:** abra a pasta `android/`, espere sincronizar e use *Build > Build APK(s)*. O arquivo sai em `android/app/build/outputs/apk/debug/`.

**Opção C, sem Android SDK:** `python3 android/apk-de-teste/montar.py apktool.jar saida.apk`. Foi assim que o APK de teste entregue foi feito.

## Publicar uma versão (com aviso de atualização no app)
As versões oficiais ficam em *Releases* do GitHub, assinadas sempre com a mesma chave. O app confere a última versão quando tem internet (no máximo a cada 12 horas, ou em *Ajustes > Procurar versão nova*), mostra as novidades e, se o jogador tocar em *Atualizar*, baixa o APK e abre a tela de instalação do Android. O progresso continua, porque a chave é a mesma.

1. Aumente `versao` em `jogo/js/nucleo/config.js` (o Gradle tira dali o `versionName` e o `versionCode`).
2. Escreva `novidades/vX.Y.Z.md` com o que mudou, uma linha por novidade começando com `-`.
3. Junte as mudanças na `main` e, em *Actions > Publicar versão*, toque em *Run workflow* (ou envie uma tag `vX.Y.Z`).

Link fixo do APK mais novo: `https://github.com/HugoDalboni/cruzalume/releases/latest/download/cruzalume.apk`.

**A chave oficial:** o segredo `CRUZALUME_SENHA` (Settings > Secrets and variables > Actions) guarda uma senha longa. Na primeira publicação, a chave é criada no próprio GitHub e salva no ramo `chave-oficial`, trancada com essa senha. **Não apague esse ramo nem troque a senha**: sem eles, uma versão nova não instala por cima e todo mundo teria que desinstalar (perdendo o progresso).

## Instalar no celular
Copie o APK, toque nele e permita "instalar apps desconhecidos" para o gerenciador de arquivos. Requer Android 7.0 ou superior. Os APKs de teste (Actions > Testar e gerar APK) usam a chave pública `android/teste.keystore`. As versões publicadas usam a chave oficial, então **não dá para instalar uma por cima da outra**: para trocar de uma para a outra, desinstale antes (o progresso se perde).

## Estrutura
| Pasta | O que tem |
|---|---|
| `jogo/js/nucleo/` | Regras, sem nada de tela: letras e acentos, gerador, tabuleiro, economia, salvamento, progressão, diário |
| `jogo/js/telas/` | Interface: início, mapa, jogo, vitória, diário, prêmios, ajustes, arte em SVG e som |
| `jogo/js/textos/` | Textos da interface, um arquivo por idioma |
| `jogo/conteudo/` | Fases prontas. **Arquivos gerados: não edite** |
| `conteudo-fonte/` | Perguntas em texto simples. **Edite aqui** |
| `ferramentas/gerar.js` | Valida as perguntas e monta os tabuleiros |
| `testes/` | Testes das regras (Node) e das telas (Playwright) |
| `android/` | App nativo: uma WebView e a ponte de salvamento |

## Criar fases
1. Em `conteudo-fonte/mundoN.txt`, escreva:
   ```
   capitulo Nome do capítulo
   fase SECRETA | Pista da secreta
   RESPOSTA | Pista direta | Pista extra | Pista esperta | Assunto
   ```
   Cada fase é uma torre: de 4 a 8 respostas, **todas com o mesmo número de letras** (4 a 10), maiúsculas, acentuadas, sem espaço nem hífen. A ordem das linhas é a ordem dos andares. As letras da secreta precisam existir nas respostas da fase.
2. Rode `node ferramentas/gerar.js`. Ele recusa resposta repetida, tamanhos diferentes na mesma torre, assunto repetido na mesma fase, pista que entrega a resposta (dela ou de outra da mesma fase), pergunta sem letra em comum com as outras e secreta impossível, e aponta a linha do erro. As ligações entre as casas são calculadas sozinhas.
   Perguntas que ainda não entraram numa torre ficam em `conteudo-fonte/reserva.txt` (o gerador não lê esse arquivo).
3. Rode `node --test testes/nucleo.test.js`.

**Lote novo de perguntas:** acrescente um capítulo de 5 torres no fim de `mundo4.txt`. Fases já publicadas não mudam de lugar.

**Mundo novo:** crie `mundo5.txt` (primeira linha: `mundo n5 | Nome | Descrição | floresta`), gere e inclua `<script src="conteudo/n5.js"></script>` no `index.html`. O cenário pode ser `floresta`, `ceu` ou `oficina`; um cenário novo entra em `arte.js` e ganha cores em `estilo.css`.

**Cuidado depois de publicar:** o progresso salvo aponta para a posição das casas. Gerar de novo só muda uma fase se as perguntas dela mudarem, mas mudar uma fase embaralha a partida de quem estiver no meio dela.

## Ajustar a economia
Preços, prêmios e condições de desbloqueio ficam em `jogo/js/nucleo/config.js`.

## Como o salvamento funciona
Cada letra digitada grava o estado inteiro. São duas gavetas em rodízio (A e B), com número de série e soma de verificação: se o app morrer no meio de uma gravação, a anterior continua válida. No Android a gravação usa `SharedPreferences.commit()`, que só retorna depois de escrever no disco. É um documento JSON, e não SQLite, porque são poucos KB e tudo é lido junto. Isso também simplifica uma sincronização futura: basta enviar o documento. O campo `v` controla migrações, em `jogador.js`.

## Monetização futura
Não há anúncios nem compras. O ponto de entrada seria um novo motivo em `Jogador._pagar(chave, n, motivo)` (por exemplo, anúncio opcional que dá moedas). Pacotes de fases são só mundos novos.

## Testes
- `node --test testes/nucleo.test.js`: 30 testes de regras, inclusive terminar as 60 torres, as ligações entre as casas, os presentes e 731 dias de desafio diário.
- `python3 testes/telas.py`: 51 verificações com toques num Chromium offline, em 6 tamanhos de tela.

| Exigido | Onde é testado |
|---|---|
| Seleção, digitação, comparação, acentuação | núcleo e telas |
| Letras ligadas que acendem ao acertar | núcleo e telas |
| Presentes de dicas grátis | núcleo |
| Dicas e desconto de moedas | núcleo e telas |
| Conclusão, palavra secreta | núcleo e telas |
| Desbloqueio de capítulos e mundos | núcleo (os dois) e telas (capítulos) |
| Salvamento, recuperação, fechar e reabrir | núcleo e telas |
| Offline, diário, adaptação de tela | telas |

## Limitações conhecidas
- O APK não foi testado em aparelho físico. A ponte nativa foi conferida em classes simuladas, e o jogo, em Chromium de computador.
- As pistas têm no máximo cerca de 80 letras; as mais longas usam letra menor em telas estreitas.
- As perguntas foram escritas e revisadas com IA; vale uma leitura humana antes de publicar.
- Em telas muito pequenas (320x568), as torres de 7 andares ficam com casas pequenas, perto de 25 px.
- O desafio diário usa a data do aparelho: mudar o relógio libera outros dias.
- Depois de cerca de 20 dias, as perguntas do diário voltam em combinações diferentes.
- Só há português. A estrutura para outros idiomas existe, mas as fases precisam ser escritas em cada um.
- O progresso não vai para outro aparelho.
- Uma WebView muito antiga (anterior à versão 87) pode exibir a interface com falhas.
