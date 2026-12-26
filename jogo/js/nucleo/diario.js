/* Desafio diário montado no próprio aparelho: a data é a semente,
   então o mesmo dia sempre gera a mesma torre, sem internet. */
(function (CL) {
  'use strict';
  const G = () => CL.gerador;
  function numeroDoDia(k) { const [a, m, d] = k.split('-').map(Number); return Math.round(Date.UTC(a, m - 1, d) / 864e5); }
  /* Torre do dia: 5 perguntas do mesmo tamanho, cada uma de um tema diferente do banco diário.
     O tamanho gira entre 5 e 8 letras, para cada dia ter uma cara. */
  const TAMANHOS = [7, 6, 8, 5, 7, 6, 8], LINHAS = 5;
  function gerar(dataK) {
    const temas = CL.conteudo.diario, n = numeroDoDia(dataK), L = TAMANHOS[n % TAMANHOS.length];
    const banco = temas.flatMap((t) => t.palavras.map((p) => Object.assign({ tema: t.id, cat: t.categoria }, p))).filter((p) => [...p.r].length === L);
    const secretas = temas.flatMap((t) => t.secretas);
    for (let t = 0; t < 60; t++) {
      const rnd = G().sorteador(G().hash(dataK) + t * 977), esc = [];
      for (const p of G().embaralhar(banco, rnd)) { if (esc.length < LINHAS && !esc.some((q) => q.tema === p.tema)) esc.push(p); }
      if (esc.length < LINHAS) continue;
      const resp = esc.map((p) => p.r), disp = G().montarTorre(resp, { ligacoes: CL.config.torre.ligacoes, semente: G().hash(dataK) + t, tentativas: 60 });
      if (!disp) continue;
      for (const s of G().embaralhar(secretas, rnd).filter((x) => !resp.includes(x.r))) {
        const cel = G().marcarSecreta(resp, disp, s.r, G().hash(dataK));
        if (!cel) continue;
        return {
          id: 'd' + dataK, diario: dataK, tipo: 'torre', titulo: 'Torre de ' + L + ' letras', dif: 3, larg: disp.larg, alt: disp.alt,
          palavras: disp.itens.map((p) => { const o = esc[p.i]; return { id: 'p' + (p.i + 1), r: o.r, p: o.p, x: o.x, m: o.m, c: o.cat, l: p.l, k: p.c, d: p.d }; }),
          ligas: disp.ligas, secreta: { r: s.r, p: s.p, celulas: cel }
        };
      }
    }
    return null;
  }
  CL.diario = { gerar };
})(globalThis.CL = globalThis.CL || {});
