# Cruzalume

Jogo Android de palavras cruzadas, original e 100% offline. São 75 fases (3 mundos, 5 capítulos por mundo, 5 fases por capítulo), 467 palavras de campanha, cada uma com pista direta, pista extra e pista esperta e um desafio diário com banco próprio de 121 palavras. Cada palavra de uma fase é de um assunto diferente (são 34 assuntos). O desafio diário é a exceção: tem um tema por dia.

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

## Instalar no celular
Copie o APK, toque nele e permita "instalar apps desconhecidos" para o gerenciador de arquivos. Requer Android 7.0 ou superior. Todos os APKs de teste usam a mesma chave (`android/teste.keystore`), então uma versão nova instala por cima e mantém o progresso. Essa chave é pública: **para a Play Store, crie a sua** e guarde-a fora do repositório.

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
   Respostas com 3 a 10 letras maiúsculas, acentuadas, sem espaço nem hífen. As letras da secreta precisam existir nas respostas da fase.
2. Rode `node ferramentas/gerar.js`. Ele recusa resposta repetida, assunto repetido na mesma fase, pista que entrega a resposta (dela ou de outra da mesma fase) e secreta impossível, e aponta a linha do erro.
3. Rode `node --test testes/nucleo.test.js`.

**Mundo novo:** crie `mundo4.txt` (primeira linha: `mundo n4 | Nome | Descrição | floresta`), gere e inclua `<script src="conteudo/n4.js"></script>` no `index.html`. O cenário pode ser `floresta`, `ceu` ou `oficina`; um cenário novo entra em `arte.js` e ganha cores em `estilo.css`.

**Cuidado depois de publicar:** o progresso salvo aponta para a posição das casas. Gerar de novo só muda uma fase se as perguntas dela mudarem, mas mudar uma fase embaralha a partida de quem estiver no meio dela.

## Ajustar a economia
Preços, prêmios e condições de desbloqueio ficam em `jogo/js/nucleo/config.js`.

## Como o salvamento funciona
Cada letra digitada grava o estado inteiro. São duas gavetas em rodízio (A e B), com número de série e soma de verificação: se o app morrer no meio de uma gravação, a anterior continua válida. No Android a gravação usa `SharedPreferences.commit()`, que só retorna depois de escrever no disco. É um documento JSON, e não SQLite, porque são poucos KB e tudo é lido junto. Isso também simplifica uma sincronização futura: basta enviar o documento. O campo `v` controla migrações, em `jogador.js`.

## Monetização futura
Não há anúncios nem compras. O ponto de entrada seria um novo motivo em `Jogador._pagar(chave, n, motivo)` (por exemplo, anúncio opcional que dá moedas). Pacotes de fases são só mundos novos.

## Testes
- `node --test testes/nucleo.test.js`: 23 testes de regras, inclusive terminar as 75 fases e 731 dias de desafio diário.
- `python3 testes/telas.py`: 51 verificações com toques num Chromium offline, em 6 tamanhos de tela.

| Exigido | Onde é testado |
|---|---|
| Seleção, digitação, comparação, acentuação | núcleo e telas |
| Letras compartilhadas e preenchimento automático | núcleo |
| Dicas e desconto de moedas | núcleo e telas |
| Conclusão, palavra secreta | núcleo e telas |
| Desbloqueio de capítulos e mundos | núcleo (os dois) e telas (capítulos) |
| Salvamento, recuperação, fechar e reabrir | núcleo e telas |
| Offline, diário, adaptação de tela | telas |

## Limitações conhecidas
- O APK não foi testado em aparelho físico. A ponte nativa foi conferida em classes simuladas, e o jogo, em Chromium de computador.
- As pistas têm no máximo cerca de 80 letras; as mais longas usam letra menor em telas estreitas.
- As perguntas foram escritas e revisadas com IA; vale uma leitura humana antes de publicar.
- Em telas pequenas (360x640), as grades de 10 linhas ficam com casas de 25 px. Em 320x568, chegam a 18 px.
- O desafio diário usa a data do aparelho: mudar o relógio libera outros dias.
- Depois de cerca de 20 dias, as perguntas do diário voltam em combinações diferentes.
- Só há português. A estrutura para outros idiomas existe, mas as fases precisam ser escritas em cada um.
- O progresso não vai para outro aparelho.
- Uma WebView muito antiga (anterior à versão 87) pode exibir a interface com falhas.
