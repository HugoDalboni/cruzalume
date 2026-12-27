/* Números do jogo num lugar só: ajuste aqui para rebalancear. */
(function (CL) {
  'use strict';
  CL.config = {
    versao: '2.1.0',
    moedasIniciais: 100,
    custos: { extra: 5, letra: 10, escolher: 15, resolver: 40 },
    /* Preço das dicas por nível (Fácil, Médio, Difícil) */
    pesoDica: [1, 1, 2],
    /* Prêmios com três valores seguem o nível. Rejogar num nível maior paga só a diferença. */
    premios: { fase: [20, 30, 50], secreta: 5, secretaAntes: 15, semDicas: 5, capitulo: 50, mundo: 150, diario: [40, 50, 70], semanal: [80, 100, 150], missao: 40, bau: 60, sequencia: [5, 10, 15, 20, 25, 30, 60] },
    /* Abre o próximo capítulo com 3 das 5 fases; abre o próximo mundo com 12 das 20. */
    fasesParaCapitulo: 3, fasesParaMundo: 12,
    historicoMax: 60,
    /* Torre de perguntas. ligacoes: quantas casas de cada pergunta se ligam a outras (mais = mais fácil).
       mostrarNumeros: false esconde os números das casas ligadas, mas as letras continuam acendendo.
       linhas: mínimo e máximo de perguntas por torre. */
    torre: { ligacoes: 3, mostrarNumeros: true, linhas: [4, 8] },
    /* Presente grátis a cada "cada" fases novas concluídas. Os itens seguem em rodízio e são dicas
       que não gastam moedas: letra, escolher (letra à escolha) e resolver (palavra inteira). */
    /* Aviso de versão nova no app Android: confere a última versão publicada no GitHub (releases). */
    atualizacao: { repo: 'HugoDalboni/cruzalume', arquivo: 'cruzalume.apk', intervaloHoras: 12 },
    /* Desafios da semana (segunda a domingo): uma torre especial de "linhas" perguntas, com o tamanho
       das respostas em rodízio, e "missoes" missões sorteadas. Torre e missões prontas abrem o baú,
       que paga premios.bau moedas e as dicas grátis de "bau". */
    semanal: { linhas: 8, tamanhos: [7, 8, 6], missoes: 3, bau: { letra: 2, escolher: 1, resolver: 1 } },
    presentes: { cada: 5, itens: [{ letra: 2 }, { escolher: 1 }, { letra: 2, escolher: 1 }, { resolver: 1 }] }
  };
})(globalThis.CL = globalThis.CL || {});
