/* Catálogo: cada arquivo de conteudo/ chama CL.conteudo.registrar(mundo).
   Um mundo novo é só mais um arquivo; nenhum código precisa mudar. */
(function (CL) {
  'use strict';
  const mundos = [], ordem = [], indice = {}; const diario = [];
  CL.conteudo = {
    mundos, ordem, diario,
    registrar(m) {
      const i = mundos.length; mundos.push(m);
      m.capitulos.forEach((c, j) => c.fases.forEach((f, k) => {
        if (indice[f.id]) throw new Error('Fase repetida: ' + f.id);
        indice[f.id] = { i, j, k, mundo: m, capitulo: c, fase: f }; ordem.push(f.id);
      }));
    },
    registrarDiario(temas) { diario.push(...temas); },
    achar(id) { return indice[id] || null; },
    fasesDoMundo(m) { return m.capitulos.reduce((s, c) => s + c.fases.length, 0); }
  };
})(globalThis.CL = globalThis.CL || {});
