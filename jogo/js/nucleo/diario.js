/* Desafio diário montado no próprio aparelho: a data é a semente,
   então o mesmo dia sempre gera o mesmo tabuleiro, sem internet. */
(function (CL) {
  'use strict';
  const G = () => CL.gerador;
  function numeroDoDia(k) { const [a, m, d] = k.split('-').map(Number); return Math.round(Date.UTC(a, m - 1, d) / 864e5); }
  function gerar(dataK) {
    const temas = CL.conteudo.diario, n = numeroDoDia(dataK), volta = Math.floor(n / temas.length);
    const tema = temas[n % temas.length], N = 6, total = tema.palavras.length;
    /* A cada volta pelos temas, usa o próximo bloco de palavras embaralhadas. */
    const blocos = Math.floor(total / N), ciclo = Math.floor(volta / blocos);
    const ordem = G().embaralhar(tema.palavras, G().sorteador(G().hash(tema.id + ciclo)));
    const ini = (volta % blocos) * N;
    for (let t = 0; t < 60; t++) {
      const rnd = G().sorteador(G().hash(dataK) + t * 977);
      let esc = ordem.slice(ini, ini + N);
      if (t > 3) { const fora = ordem.filter((p) => !esc.includes(p)); const troca = Math.min(N - 1, 1 + Math.floor(t / 8)); esc = G().embaralhar(esc, rnd).slice(troca).concat(G().embaralhar(fora, rnd).slice(0, troca)); }
      const resp = esc.map((p) => p.r), disp = G().montar(resp, { larg: 9, alt: 9, semente: G().hash(dataK) + t, tentativas: 60 });
      if (!disp) continue;
      const secs = G().embaralhar(tema.secretas, rnd).filter((s) => !resp.includes(s.r));
      for (const s of secs) {
        const cel = G().marcarSecreta(resp, disp, s.r, G().hash(dataK));
        if (!cel) continue;
        return {
          id: 'd' + dataK, diario: dataK, titulo: tema.titulo, dif: 3, larg: disp.larg, alt: disp.alt,
          palavras: disp.itens.map((p) => { const o = esc[p.i]; return { id: 'p' + (p.i + 1), r: o.r, p: o.p, x: o.x, m: o.m, c: tema.categoria, l: p.l, k: p.c, d: p.d }; }),
          secreta: { r: s.r, p: s.p, celulas: cel }
        };
      }
    }
    return null;
  }
  CL.diario = { gerar };
})(globalThis.CL = globalThis.CL || {});
