/* Partida do aplicativo. */
(function (CL) {
  'use strict';
  CL.jogador = new CL.Jogador(new CL.Cofre());
  CL.definirIdioma(CL.jogador.d.cfg.idioma);
  CL.jogador.limparDiariosVelhos();
  /* Botão Voltar do Android: fecha painel, volta de tela e, no início, sai do app. */
  globalThis.voltarAndroid = () => { if (!CL.ui.voltar() && globalThis.CruzalumeNativo) globalThis.CruzalumeNativo.sair(); };
  CL.ui.ir('inicio');
  document.addEventListener('contextmenu', (e) => e.preventDefault());
})(globalThis.CL = globalThis.CL || {});
