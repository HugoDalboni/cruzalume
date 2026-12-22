/* Números do jogo num lugar só: ajuste aqui para rebalancear. */
(function (CL) {
  'use strict';
  CL.config = {
    versao: '1.0.0',
    moedasIniciais: 100,
    custos: { extra: 5, letra: 10, escolher: 15, resolver: 40 },
    premios: { fase: 20, secreta: 5, secretaAntes: 15, semDicas: 5, capitulo: 50, mundo: 150, diario: 40, sequencia: [5, 10, 15, 20, 25, 30, 60] },
    /* Abre o próximo capítulo com 3 das 5 fases; abre o próximo mundo com 15 das 25. */
    fasesParaCapitulo: 3, fasesParaMundo: 15,
    historicoMax: 60
  };
})(globalThis.CL = globalThis.CL || {});
