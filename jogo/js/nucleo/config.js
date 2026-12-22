/* Números do jogo num lugar só: ajuste aqui para rebalancear. */
(function (CL) {
  'use strict';
  CL.config = {
    versao: '1.1.0',
    moedasIniciais: 100,
    custos: { extra: 5, letra: 10, escolher: 15, resolver: 40 },
    /* Preço das dicas por nível (Fácil, Médio, Difícil) */
    pesoDica: [1, 1, 2],
    /* Prêmios com três valores seguem o nível. Rejogar num nível maior paga só a diferença. */
    premios: { fase: [20, 30, 50], secreta: 5, secretaAntes: 15, semDicas: 5, capitulo: 50, mundo: 150, diario: [40, 50, 70], sequencia: [5, 10, 15, 20, 25, 30, 60] },
    /* Abre o próximo capítulo com 3 das 5 fases; abre o próximo mundo com 15 das 25. */
    fasesParaCapitulo: 3, fasesParaMundo: 15,
    historicoMax: 60
  };
})(globalThis.CL = globalThis.CL || {});
