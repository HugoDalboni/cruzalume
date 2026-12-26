/* Lê conteudo-fonte/*.txt, valida as perguntas, monta os tabuleiros
   e grava jogo/conteudo/*.js. Uso: node ferramentas/gerar.js */
const fs = require('fs'), path = require('path');
const CL = require('./base');
const raiz = path.join(__dirname, '..'), fonte = path.join(raiz, 'conteudo-fonte'), saida = path.join(raiz, 'jogo', 'conteudo');
const erros = [], avisos = [], T = CL.texto;
const campos = (s) => s.split('|').map((x) => x.trim());
const palavrasDe = (s) => T.semAcento(s).split(/[^A-Z0-9]+/).filter(Boolean);
const linhas = (f) => fs.readFileSync(path.join(fonte, f), 'utf8').normalize('NFC').split(/\r?\n/).map((l, n) => ({ l: l.trim(), n: n + 1 })).filter((x) => x.l && x.l[0] !== '#');

function conferirPergunta(onde, r, p, x, m, vistas) {
  if (!/^\p{Lu}{3,10}$/u.test(r)) erros.push(`${onde}: resposta inválida "${r}" (3 a 10 letras maiúsculas, sem espaço ou hífen)`);
  if (!p) erros.push(`${onde}: ${r} sem pista`);
  if (!x) erros.push(`${onde}: ${r} sem pista extra`);
  if (!m) erros.push(`${onde}: ${r} sem pista esperta`);
  const b = T.semAcento(r);
  if (palavrasDe([p, x, m].join(' ')).some((w) => w === b || (b.length > 4 && w.startsWith(b)))) erros.push(`${onde}: a pista entrega a resposta ${r}`);
  [p, m].forEach((q) => { if ((q || '').length > 78) avisos.push(`${onde}: pista longa (${q.length}) em ${r}`); });
  if (vistas.has(b)) erros.push(`${onde}: ${r} já usada em ${vistas.get(b)}`); else vistas.set(b, onde);
}

/* ---------- campanha ---------- */
const vistas = new Map(), secretas = new Map(), pistas = new Set(); let total = 0; const resumo = [];
const arquivos = fs.readdirSync(fonte).filter((f) => /^mundo\d+\.txt$/.test(f)).sort((a, b) => parseInt(a.slice(5)) - parseInt(b.slice(5)));
for (const arq of arquivos) {
  let m, c, f;
  for (const { l, n } of linhas(arq)) {
    const onde = `${arq}:${n}`;
    if (l.startsWith('mundo ')) { const [id, nome, sobre, cena] = campos(l.slice(6)); m = { id, nome, sobre, cena, capitulos: [] }; }
    else if (l.startsWith('capitulo ')) { const [nome] = campos(l.slice(9)); c = { id: `${m.id}c${m.capitulos.length + 1}`, nome, fases: [] }; m.capitulos.push(c); }
    else if (l.startsWith('fase ')) {
      const [r, p] = campos(l.slice(5)); f = { id: `${c.id}f${c.fases.length + 1}`, bruto: [], sec: { r, p }, onde }; c.fases.push(f);
      if (!p) erros.push(`${onde}: secreta sem pista`);
      const b = T.semAcento(r); if (secretas.has(b)) erros.push(`${onde}: secreta ${r} repetida`); secretas.set(b, onde);
      if (palavrasDe(p || '').includes(b)) erros.push(`${onde}: a pista entrega a secreta ${r}`);
    } else {
      const [r, p, x, m2, cat] = campos(l); if (!cat) erros.push(`${onde}: ${r} sem assunto`);
      if (f.bruto.some((q) => q.c === cat)) erros.push(`${onde}: assunto "${cat}" repetido na fase (as palavras de uma fase devem ser de assuntos diferentes)`); conferirPergunta(onde, r, p, x, m2, vistas);
      [p, m2].forEach((q) => { if (pistas.has(q)) erros.push(`${onde}: pista repetida`); pistas.add(q); });
      f.bruto.push({ r, p, x, m: m2, c: cat, onde }); total++;
    }
  }
  m.capitulos.forEach((cap, j) => {
    if (cap.fases.length !== 5) erros.push(`${cap.id}: esperava 5 fases, tem ${cap.fases.length}`);
    cap.fases = cap.fases.map((fa) => {
      const resp = fa.bruto.map((x) => x.r);
      /* Uma pista não pode citar outra resposta da mesma fase, nem a secreta. */
      const alvo = resp.concat(fa.sec.r);
      fa.bruto.forEach((x) => alvo.forEach((o) => { if (o !== x.r && palavrasDe([x.p, x.x, x.m].join(' ')).includes(T.semAcento(o))) erros.push(`${x.onde}: pista de ${x.r} cita ${o}, da mesma fase`); }));
      resp.forEach((o) => { if (palavrasDe(fa.sec.p).includes(T.semAcento(o))) erros.push(`${fa.onde}: pista da secreta cita ${o}`); });
      if (secretas.has(T.semAcento(resp.join('')))) erros.push(fa.id);
      /* Torre: respostas do mesmo tamanho, uma por linha, ligadas por letras iguais. */
      const tam = [...new Set(resp.map((r) => [...r].length))], [minL, maxL] = CL.config.torre.linhas;
      if (tam.length > 1) { erros.push(`${fa.id} (${fa.onde}): as respostas precisam ter o mesmo número de letras (${resp.map((r) => r + ' ' + [...r].length).join(', ')})`); return null; }
      if (resp.length < minL || resp.length > maxL) { erros.push(`${fa.id} (${fa.onde}): a torre precisa de ${minL} a ${maxL} perguntas, tem ${resp.length}`); return null; }
      if (tam[0] < 4) { erros.push(`${fa.id} (${fa.onde}): respostas de 3 letras não servem para a torre`); return null; }
      let disp = null, sec = null;
      for (let t = 0; t < 8 && !sec; t++) {
        disp = CL.gerador.montarTorre(resp, { ligacoes: CL.config.torre.ligacoes, semente: CL.gerador.hash(fa.id) + t });
        if (disp) sec = CL.gerador.marcarSecreta(resp, disp, fa.sec.r, 7 + t);
      }
      if (!disp) { erros.push(`${fa.id} (${fa.onde}): alguma resposta não tem letra em comum com as outras (${resp.join(', ')})`); return null; }
      if (!sec) { erros.push(`${fa.id}: faltam letras para a secreta ${fa.sec.r}`); return null; }
      resumo.push({ id: fa.id, n: resp.length, larg: disp.larg, alt: disp.alt, x: disp.ligas.length });
      return { id: fa.id, tipo: 'torre', dif: Math.min(5, j + 1), larg: disp.larg, alt: disp.alt,
        palavras: disp.itens.map((p) => { const o = fa.bruto[p.i]; return { id: 'p' + (p.i + 1), r: o.r, p: o.p, x: o.x, m: o.m, c: o.c, l: p.l, k: p.c, d: p.d }; }),
        ligas: disp.ligas,
        secreta: { r: fa.sec.r, p: fa.sec.p, celulas: sec } };
    });
  });
  const corpo = m.capitulos.map((cap) => ` {"id":"${cap.id}","nome":${JSON.stringify(cap.nome)},"fases":[\n` + cap.fases.map((x) => '  ' + JSON.stringify(x)).join(',\n') + '\n ]}').join(',\n');
  m.arq = `${m.id}.js`; m.texto = `/* Gerado por ferramentas/gerar.js a partir de conteudo-fonte/${arq}. Não edite aqui. */\nCL.conteudo.registrar({"id":"${m.id}","nome":${JSON.stringify(m.nome)},"sobre":${JSON.stringify(m.sobre)},"cena":"${m.cena}","capitulos":[\n${corpo}\n]});\n`;
  if (!erros.length) fs.writeFileSync(path.join(saida, m.arq), m.texto);
}

/* ---------- desafio diário ---------- */
const temas = []; let tema;
for (const { l, n } of linhas('diario.txt')) {
  const onde = `diario.txt:${n}`;
  if (l.startsWith('tema ')) { const [id, titulo, categoria] = campos(l.slice(5)); tema = { id, titulo, categoria, secretas: [], palavras: [] }; temas.push(tema); }
  else if (/^s\s/.test(l)) { const [r, p] = campos(l.slice(2)); tema.secretas.push({ r, p }); }
  else { const [r, p, x, m] = campos(l); conferirPergunta(onde, r, p, x, m, vistas); tema.palavras.push({ r, p, x, m }); }
}
temas.forEach((t) => { if (t.palavras.length < 12) erros.push(`tema ${t.id}: mínimo de 12 palavras`); });
if (!erros.length) fs.writeFileSync(path.join(saida, 'diario.js'), '/* Gerado por ferramentas/gerar.js a partir de conteudo-fonte/diario.txt. Não edite aqui. */\nCL.conteudo.registrarDiario([\n' + temas.map((t) => JSON.stringify(t)).join(',\n') + '\n]);\n');

avisos.forEach((a) => console.log('aviso  ' + a));
if (erros.length) { erros.forEach((e) => console.log('ERRO   ' + e)); console.log(`\n${erros.length} erro(s). Nada incompleto foi publicado.`); process.exit(1); }
const med = (k) => (resumo.reduce((s, r) => s + r[k], 0) / resumo.length).toFixed(1), mx = (k) => Math.max(...resumo.map((r) => r[k]));
console.log(`${resumo.length} fases, ${total} perguntas; ${temas.length} temas diários com ${temas.reduce((s, t) => s + t.palavras.length, 0)} perguntas`);
console.log(`torre máxima ${mx('larg')} letras x ${mx('alt')} perguntas, média ${med('larg')}x${med('alt')}, ligações por fase ${med('x')}`);
