/* Gerador de tabuleiros: encaixa as palavras cruzando letras IGUAIS (inclusive acento),
   escolhe a melhor disposição e marca as células da palavra secreta.
   É usado pela ferramenta de conteúdo e, no aparelho, pelo desafio diário. */
(function (CL) {
  'use strict';
  function sorteador(semente) {            // mulberry32: mesma semente, mesmo tabuleiro
    let a = semente >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
  function embaralhar(v, rnd) {
    const a = v.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  const chave = (l, c) => l * 100 + c;     // coordenadas ficam em 0..99

  function podeColocar(grade, letras, l, c, dir, lim) {
    const dl = dir === 'V' ? 1 : 0, dc = 1 - dl, n = letras.length;
    const fl = l + dl * (n - 1), fc = c + dc * (n - 1);
    if (l < 1 || c < 1 || fl > 97 || fc > 97) return -1;
    const l0 = Math.min(lim.l0, l), l1 = Math.max(lim.l1, fl), c0 = Math.min(lim.c0, c), c1 = Math.max(lim.c1, fc);
    if (l1 - l0 + 1 > lim.alt || c1 - c0 + 1 > lim.larg) return -1;
    if (grade.has(chave(l - dl, c - dc)) || grade.has(chave(fl + dl, fc + dc))) return -1;
    let cruz = 0;
    for (let i = 0; i < n; i++) {
      const y = l + dl * i, x = c + dc * i, g = grade.get(chave(y, x));
      if (g) {
        if (g.ch !== letras[i] || g.dirs.includes(dir)) return -1;
        cruz++;
      } else if (grade.has(chave(y + dc, x + dl)) || grade.has(chave(y - dc, x - dl))) return -1;
    }
    return cruz;
  }
  function colocar(grade, letras, l, c, dir, lim) {
    const dl = dir === 'V' ? 1 : 0, dc = 1 - dl;
    letras.forEach((ch, i) => {
      const k = chave(l + dl * i, c + dc * i), g = grade.get(k);
      if (g) g.dirs += dir; else grade.set(k, { ch, dirs: dir });
    });
    lim.l0 = Math.min(lim.l0, l); lim.c0 = Math.min(lim.c0, c);
    lim.l1 = Math.max(lim.l1, l + dl * (letras.length - 1)); lim.c1 = Math.max(lim.c1, c + dc * (letras.length - 1));
  }

  function tentar(palavras, rnd, larg, alt) {
    const grade = new Map(), postas = [], lim = { l0: 99, l1: 0, c0: 99, c1: 0, larg, alt };
    /* O sorteio acontece ANTES de ordenar. Sortear dentro do sort() daria tabuleiros diferentes
       para a mesma semente, porque cada motor chama a comparação em uma ordem. */
    const peso = palavras.map((p) => p.length + rnd() * 3);
    let fila = embaralhar(palavras.map((_, i) => i), rnd).sort((a, b) => peso[b] - peso[a]);
    const p0 = fila.shift(), dir0 = palavras[p0].length > larg ? 'V' : palavras[p0].length > alt ? 'H' : rnd() < 0.6 ? 'H' : 'V';
    if (palavras[p0].length > (dir0 === 'H' ? larg : alt)) return null;
    colocar(grade, palavras[p0], 45, 45, dir0, lim); postas.push({ i: p0, l: 45, c: 45, d: dir0 });
    let cruzTotal = 0;
    while (fila.length) {
      let melhor = null;
      for (const i of fila) {
        const letras = palavras[i];
        for (const [k, g] of grade) {
          if (g.dirs.length > 1) continue;
          const d = g.dirs === 'H' ? 'V' : 'H', y = Math.floor(k / 100), x = k % 100;
          for (let j = 0; j < letras.length; j++) {
            if (letras[j] !== g.ch) continue;
            const l = d === 'V' ? y - j : y, c = d === 'H' ? x - j : x;
            const cruz = podeColocar(grade, letras, l, c, d, lim);
            if (cruz < 1) continue;
            const n = letras.length - 1;
            const h = Math.max(lim.l1, d === 'V' ? l + n : l) - Math.min(lim.l0, l), w = Math.max(lim.c1, d === 'H' ? c + n : c) - Math.min(lim.c0, c);
            const nota = cruz * 6 - (h * 1.3 + w) * 0.9 + rnd() * 4;
            if (!melhor || nota > melhor.nota) melhor = { nota, i, l, c, d, cruz };
          }
        }
      }
      if (!melhor) return null;
      colocar(grade, palavras[melhor.i], melhor.l, melhor.c, melhor.d, lim);
      postas.push(melhor); cruzTotal += melhor.cruz;
      fila = fila.filter((i) => i !== melhor.i);
    }
    return { postas, lim, cruzTotal };
  }

  /* respostas: ['MAÇÃ', ...] -> { larg, alt, itens:[{i,l,c,d}], cruzamentos } ou null */
  function montar(respostas, opc) {
    const o = Object.assign({ larg: 9, alt: 9, semente: 1, tentativas: 300 }, opc);
    const rnd = sorteador(o.semente), palavras = respostas.map((r) => [...CL.texto.maiuscula(r)]);
    let melhor = null;
    for (let t = 0; t < o.tentativas; t++) {
      const r = tentar(palavras, rnd, o.larg, o.alt);
      if (!r) continue;
      const alt = r.lim.l1 - r.lim.l0 + 1, larg = r.lim.c1 - r.lim.c0 + 1;
      const nota = r.cruzTotal * 5 - Math.max(larg / 9, alt / 7.5) * 30   /* telas são baixas: prefere grade larga */ - (larg + alt) * 0.5;
      if (!melhor || nota > melhor.nota) melhor = { nota, alt, larg, cruzamentos: r.cruzTotal, itens: r.postas.map((p) => ({ i: p.i, l: p.l - r.lim.l0, c: p.c - r.lim.c0, d: p.d })) };
    }
    if (melhor) melhor.itens.sort((a, b) => a.i - b.i);
    return melhor;
  }

  /* ---------- Torre de perguntas ----------
     Todas as respostas têm o mesmo tamanho e ficam uma por linha. Uma "ligação" junta
     duas casas de linhas diferentes que têm exatamente a mesma letra: quando uma das
     respostas é acertada, a casa ligada acende na outra pergunta.
     respostas: ['CHAVE', ...] -> { larg, alt, itens:[{i,l,c,d}], ligas:[[[l,c],[l,c]], ...] } ou null */
  function montarTorre(respostas, opc) {
    const o = Object.assign({ ligacoes: 2, semente: 1, tentativas: 200 }, opc);
    const rnd = sorteador(o.semente), pal = respostas.map((r) => [...CL.texto.maiuscula(r)]);
    const n = pal[0].length, R = pal.length;
    if (pal.some((p) => p.length !== n)) return null;
    const itens = pal.map((_, i) => ({ i, l: i, c: 0, d: 'H' }));
    /* Pares possíveis entre duas linhas: posições com a mesma letra (acento igual também). */
    const pares = (a, b, usadas) => {
      const v = [];
      for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) if (pal[a][x] === pal[b][y] && !usadas.has(a * 100 + x) && !usadas.has(b * 100 + y)) v.push([x, y]);
      return v;
    };
    let melhor = null;
    for (let t = 0; t < o.tentativas; t++) {
      const usadas = new Set(), ligas = [], grau = Array(R).fill(0), ligado = new Set();
      const ligar = (a, b) => {
        const v = pares(a, b, usadas); if (!v.length) return false;
        const [x, y] = v[Math.floor(rnd() * v.length)];
        usadas.add(a * 100 + x); usadas.add(b * 100 + y); grau[a]++; grau[b]++;
        ligas.push([[a, x], [b, y]]); return true;
      };
      /* 1. Árvore: toda linha fica ligada à torre, para que um acerto sempre ajude outra pergunta. */
      const ordem = embaralhar(itens.map((x) => x.i), rnd); ligado.add(ordem[0]);
      let fila = ordem.slice(1), travou = false;
      while (fila.length && !travou) {
        travou = true;
        for (const b of fila) {
          const alvos = embaralhar([...ligado], rnd).sort((x, y) => grau[x] - grau[y]);
          if (alvos.some((a) => ligar(a, b))) { ligado.add(b); fila = fila.filter((x) => x !== b); travou = false; break; }
        }
      }
      if (fila.length) continue;
      /* 2. Completa até "ligacoes" por linha, sem repetir o mesmo par de linhas. */
      const juntos = new Set(ligas.map(([[a], [b]]) => Math.min(a, b) * 100 + Math.max(a, b)));
      for (let volta = 0; volta < 3; volta++) {
        for (const a of embaralhar(itens.map((x) => x.i), rnd)) {
          if (grau[a] >= o.ligacoes) continue;
          const outros = embaralhar(itens.map((x) => x.i).filter((b) => b !== a && grau[b] < o.ligacoes && !juntos.has(Math.min(a, b) * 100 + Math.max(a, b))), rnd);
          for (const b of outros) if (ligar(a, b)) { juntos.add(Math.min(a, b) * 100 + Math.max(a, b)); break; }
        }
      }
      /* Nota: perto da meta em todas as linhas, e as casas ligadas bem espalhadas pelas colunas. */
      const colunas = new Set(ligas.flat().map(([, x]) => x)).size;
      const nota = -grau.reduce((s, g) => s + Math.abs(o.ligacoes - g), 0) * 10 + colunas + rnd();
      if (!melhor || nota > melhor.nota) melhor = { nota, ligas };
    }
    if (!melhor) return null;
    /* Numera as ligações de cima para baixo, da esquerda para a direita. */
    const ligas = melhor.ligas.map((par) => par.sort((p, q) => p[0] - q[0] || p[1] - q[1]))
      .sort((p, q) => p[0][0] - q[0][0] || p[0][1] - q[0][1]);
    return { larg: n, alt: R, itens, ligas };
  }

  /* Escolhe uma célula para cada letra da secreta, variando as palavras de origem. */
  function marcarSecreta(respostas, disp, secreta, semente) {
    const rnd = sorteador(semente || 7), cel = new Map();
    disp.itens.forEach((p) => [...CL.texto.maiuscula(respostas[p.i])].forEach((ch, j) => {
      const l = p.l + (p.d === 'V' ? j : 0), c = p.c + (p.d === 'H' ? j : 0), k = chave(l, c);
      if (!cel.has(k)) cel.set(k, { l, c, b: CL.texto.semAcento(ch), donos: [] });
      cel.get(k).donos.push(p.i);
    }));
    const uso = {}, saida = [];
    for (const b of CL.texto.semAcento(secreta)) {
      const op = embaralhar([...cel.values()].filter((x) => x.b === b && !x.usada), rnd);
      if (!op.length) return null;
      op.sort((x, y) => x.donos.reduce((s, d) => s + (uso[d] || 0), 0) - y.donos.reduce((s, d) => s + (uso[d] || 0), 0));
      op[0].usada = true; op[0].donos.forEach((d) => { uso[d] = (uso[d] || 0) + 1; });
      saida.push([op[0].l, op[0].c]);
    }
    return saida;
  }
  CL.gerador = { sorteador, hash, embaralhar, montar, montarTorre, marcarSecreta };
})(globalThis.CL = globalThis.CL || {});
