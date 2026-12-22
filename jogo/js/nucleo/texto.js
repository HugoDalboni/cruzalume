/* Normalização de letras do português.
   Regra: quem digita SEM acento é aceito (MACA = MAÇÃ). Quem digita COM acento
   precisa acertar o acento, porque AVÔ e AVÓ são palavras diferentes. */
(function (CL) {
  'use strict';
  const maiuscula = (c) => String(c || '').normalize('NFC').toLocaleUpperCase('pt-BR');
  const semAcento = (s) => maiuscula(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const ehLetra = (c) => /^[A-Z]$/.test(semAcento(c));

  function letraConfere(digitada, certa) {
    const d = maiuscula(digitada), c = maiuscula(certa);
    if (d === c) return true;
    return d === semAcento(d) && d === semAcento(c);
  }
  function palavraConfere(digitada, certa) {
    const d = [...maiuscula(digitada)], c = [...maiuscula(certa)];
    return d.length === c.length && d.every((x, i) => letraConfere(x, c[i]));
  }
  /* Sequência usada pela tecla de acento: A > Á > À > Â > Ã > A */
  const CICLOS = ['AÁÀÂÃ', 'EÉÊ', 'IÍ', 'OÓÔÕ', 'UÚ', 'CÇ'];
  function proximoAcento(c) {
    const m = maiuscula(c), ciclo = CICLOS.find((x) => x.includes(m));
    return ciclo ? ciclo[(ciclo.indexOf(m) + 1) % ciclo.length] : m;
  }
  CL.texto = { maiuscula, semAcento, ehLetra, letraConfere, palavraConfere, proximoAcento };
})(globalThis.CL = globalThis.CL || {});
