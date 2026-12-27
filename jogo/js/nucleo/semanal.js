/* Desafios da semana, montados no próprio aparelho, sem internet.
   A semana vai de segunda a domingo e a segunda-feira é a semente: a mesma semana
   sempre gera a mesma torre especial e as mesmas missões. */
(function (CL) {
  'use strict';
  const G = () => CL.gerador;
  const numeroDoDia = (k) => { const [a, m, d] = k.split('-').map(Number); return Math.round(Date.UTC(a, m - 1, d) / 864e5); };
  /* Segunda-feira da semana do dia k (AAAA-MM-DD). 1/1/1970 foi uma quinta-feira. */
  function chave(k) { const n = numeroDoDia(k), dow = (n + 3) % 7; return CL.datas.diaMais(k, -dow); }
  const fim = (s) => CL.datas.diaMais(s, 6);
  const numero = (s) => Math.floor((numeroDoDia(s) + 3) / 7);

  /* Missões possíveis. "conta" é o contador da semana que avança; "meta" é quanto juntar.
     "desafio" marca as que pedem habilidade: toda semana sai uma delas e as outras são de constância. */
  const MISSOES = [
    { id: 'torres', conta: 'torres', meta: 6 },
    { id: 'novas', conta: 'novas', meta: 4 },
    { id: 'diarios', conta: 'diarios', meta: 3 },
    { id: 'palavras', conta: 'palavras', meta: 40 },
    { id: 'dias', conta: 'dias', meta: 4 },
    { id: 'semDicas', conta: 'semDicas', meta: 3, desafio: 1 },
    { id: 'secretasAntes', conta: 'secretasAntes', meta: 2, desafio: 1 },
    { id: 'dificil', conta: 'dificil', meta: 2, desafio: 1 }
  ];
  function missoes(s) {
    const rnd = G().sorteador(G().hash('missoes:' + s)), n = CL.config.semanal.missoes;
    const faceis = G().embaralhar(MISSOES.filter((m) => !m.desafio), rnd), dificeis = G().embaralhar(MISSOES.filter((m) => m.desafio), rnd);
    return faceis.slice(0, n - 1).concat(dificeis.slice(0, 1)).map((m) => Object.assign({}, m));
  }

  /* Torre da semana: maior que a do dia (8 andares), cada pergunta de um tema diferente do banco diário. */
  function gerar(s) {
    const C = CL.config.semanal, temas = CL.conteudo.diario, L = C.tamanhos[numero(s) % C.tamanhos.length], semente = 'semana:' + s;
    const banco = temas.flatMap((t) => t.palavras.map((p) => Object.assign({ tema: t.id, cat: t.categoria }, p))).filter((p) => [...p.r].length === L);
    const secretas = temas.flatMap((t) => t.secretas);
    for (let t = 0; t < 80; t++) {
      const rnd = G().sorteador(G().hash(semente) + t * 977), esc = [];
      for (const p of G().embaralhar(banco, rnd)) { if (esc.length < C.linhas && !esc.some((q) => q.tema === p.tema || q.cat === p.cat)) esc.push(p); }
      if (esc.length < C.linhas) continue;
      const resp = esc.map((p) => p.r), disp = G().montarTorre(resp, { ligacoes: CL.config.torre.ligacoes, semente: G().hash(semente) + t, tentativas: 60 });
      if (!disp) continue;
      for (const sec of G().embaralhar(secretas, rnd).filter((x) => !resp.includes(x.r) && [...x.r].length >= 5)) {
        const cel = G().marcarSecreta(resp, disp, sec.r, G().hash(semente));
        if (!cel) continue;
        return {
          id: 's' + s, semanal: s, tipo: 'torre', titulo: 'Torre de ' + L + ' letras', dif: 4, larg: disp.larg, alt: disp.alt,
          palavras: disp.itens.map((p) => { const o = esc[p.i]; return { id: 'p' + (p.i + 1), r: o.r, p: o.p, x: o.x, m: o.m, c: o.cat, l: p.l, k: p.c, d: p.d }; }),
          ligas: disp.ligas, secreta: { r: sec.r, p: sec.p, celulas: cel }
        };
      }
    }
    return null;
  }
  CL.semanal = { chave, fim, numero, missoes, gerar, MISSOES };
})(globalThis.CL = globalThis.CL || {});
