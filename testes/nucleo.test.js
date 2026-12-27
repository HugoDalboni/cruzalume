/* node --test testes/nucleo.test.js   (não precisa instalar nada) */
const { test } = require('node:test'), a = require('node:assert/strict'), path = require('path');
const CL = require('../ferramentas/base');
['n1', 'n2', 'n3', 'n4', 'diario'].forEach((f) => require(path.join('..', 'jogo', 'conteudo', f + '.js')));
const T = CL.texto, todas = CL.conteudo.ordem.map((id) => CL.conteudo.achar(id).fase);
const disco = () => { const m = {}; return { m, ler: (k) => m[k] || null, gravar: (k, v) => { m[k] = v; return true; } }; };
const jog = (d, hoje) => new CL.Jogador(new CL.Cofre(d || disco()), hoje || (() => '2026-12-21'));
const digitar = (tab, id, txt) => { tab.selecionar(id); let ev = []; const p = tab.palavra(id); [...txt].forEach((ch, j) => { if (!tab.celulas[p.cel[j]].firme) { tab.cursor = p.cel[j]; ev = ev.concat(tab.digitar(ch)); } }); return ev; };
const resolver = (tab) => tab.palavras.reduce((ev, p) => ev.concat(p.pronta ? [] : digitar(tab, p.id, T.semAcento(p.r))), []);

test('acentuação: aceita sem acento, recusa acento errado', () => {
  for (const [d, c, ok] of [['MACA', 'MAÇÃ', 1], ['maçã', 'MAÇÃ', 1], ['AVIAO', 'AVIÃO', 1], ['CORACAO', 'CORAÇÃO', 1], ['CORAÇAO', 'CORAÇÃO', 1], ['AVO', 'AVÔ', 1], ['AVÓ', 'AVÔ', 0], ['COCÔ', 'COCO', 0], ['ÇASA', 'CASA', 0], ['MACAS', 'MAÇÃ', 0], ['MAPA', 'MAÇÃ', 0]]) a.equal(T.palavraConfere(d, c), !!ok, d + ' x ' + c);
  let c = 'A', v = ''; for (let i = 0; i < 5; i++) { c = T.proximoAcento(c); v += c; } a.equal(v, 'ÁÀÂÃA');
});
test('conteúdo: 4 mundos, capítulos de 5 fases, sem resposta nem pista repetida', () => {
  a.equal(CL.conteudo.mundos.length, 4); CL.conteudo.mundos.forEach((m, i) => { if (i < 3) a.equal(m.capitulos.length, 4); a.ok(m.capitulos.length >= 1); m.capitulos.forEach((c) => a.equal(c.fases.length, 5)); });
  const r = todas.flatMap((f) => f.palavras.map((p) => p.r)), p = todas.flatMap((f) => f.palavras.flatMap((x) => [x.p, x.m]));
  todas.forEach((f) => f.palavras.forEach((x) => a.ok(x.p && x.x && x.m && x.c, x.r)));
  a.equal(new Set(r).size, r.length); a.equal(new Set(p).size, p.length);
});
test('todas as torres: mesmo tamanho, ligações com a mesma letra, tudo conectado, secreta correta', () => {
  todas.forEach((f) => {
    const tab = new CL.Tabuleiro(f); a.equal(f.tipo, 'torre', f.id); a.ok(f.palavras.length >= 6 && f.palavras.length <= 8, f.id);
    f.palavras.forEach((p, i) => { a.equal([...p.r].length, f.larg, f.id + ' ' + p.r); a.equal(p.l, i); a.equal(p.k, 0); a.equal(p.d, 'H'); });
    a.ok(f.palavras.every((p) => tab.palavra(p.id).cel.some((i) => tab.celulas[i].liga)), f.id + ' pergunta sem ligação');
    const usadas = new Set(); tab.ligas.forEach((g) => { a.equal(g.length, 2); a.equal(tab.celulas[g[0]].ch, tab.celulas[g[1]].ch, f.id + ' ligação com letras diferentes'); a.notEqual(tab.celulas[g[0]].l, tab.celulas[g[1]].l); g.forEach((i) => { a.ok(!usadas.has(i), f.id + ' casa em duas ligações'); usadas.add(i); }); });
    const vis = new Set([0]); for (let k = 0; k < 10; k++) tab.ligas.forEach(([x, y]) => { const lx = tab.celulas[x].l, ly = tab.celulas[y].l; if (vis.has(lx) || vis.has(ly)) { vis.add(lx); vis.add(ly); } });
    a.equal(vis.size, f.palavras.length, f.id + ' torre desconectada');
    a.equal(tab.secreta.cel.map((i) => T.semAcento(tab.celulas[i].ch)).join(''), T.semAcento(f.secreta.r)); a.equal(new Set(tab.secreta.cel).size, tab.secreta.cel.length);
  });
});
test('todas as fases terminam digitando sem acento', () => todas.forEach((f) => { const t = new CL.Tabuleiro(f), ev = resolver(t); a.ok(t.completa && t.secreta.pronta, f.id); a.equal(ev.filter((e) => e.t === 'fim').length, 1); }));
test('resposta certa acende a casa ligada na outra pergunta, e palavra pronta não muda', () => {
  const t = new CL.Tabuleiro(todas[0]), p = t.palavras[0], ev = digitar(t, p.id, T.semAcento(p.r)); a.ok(p.pronta);
  const lib = ev.find((e) => e.t === 'liberou'); a.ok(lib && lib.cel.length >= 1, 'avisa quais casas acenderam');
  lib.cel.forEach((i) => { a.ok(t.celulas[i].firme); const n = t.celulas[i].liga, par = t.ligas[n - 1].find((j) => j !== i); a.ok(p.cel.includes(par)); a.equal(t.celulas[i].ch, t.celulas[par].ch); });
  const outra = t.palavra(t.celulas[lib.cel[0]].donos[0]); a.equal(t.vagas(outra).includes(lib.cel[0]), false);
  const antes = JSON.stringify(t.celulas); t.selecionar(p.id); t.digitar('Z'); t.apagar(); a.equal(JSON.stringify(t.celulas), antes);
  t.selecionar(outra.id); for (let i = 0; i < 15; i++) t.apagar(); a.ok(t.celulas[lib.cel[0]].firme);
});
test('dica de letra não acende as ligações; só a resposta certa acende', () => {
  const t = new CL.Tabuleiro(todas[0]), p = t.palavras[0]; t.selecionar(p.id);
  const i = p.cel.find((x) => t.celulas[x].liga), par = t.ligas[t.celulas[i].liga - 1].find((j) => j !== i);
  t.revelar(i); a.ok(t.celulas[i].firme); a.ok(!t.celulas[par].firme || t.palavra(t.celulas[par].donos[0]).pronta);
});
test('salvar e voltar mantém as letras acesas pelas ligações', () => {
  const t = new CL.Tabuleiro(todas[2]), p = t.palavras[1], ev = digitar(t, p.id, T.semAcento(p.r)), lib = ev.find((e) => e.t === 'liberou').cel;
  const u = new CL.Tabuleiro(todas[2], t.salvar()); lib.forEach((i) => a.ok(u.celulas[i].firme)); a.deepEqual(u.salvar(), t.salvar());
});
test('resposta errada não trava e pode ser corrigida', () => {
  const t = new CL.Tabuleiro(todas[0]), p = t.palavras[0], ev = digitar(t, p.id, 'X'.repeat(p.cel.length));
  a.equal(ev.at(-1).t, 'erro'); a.ok(!p.pronta); [...T.semAcento(p.r)].forEach((c) => t.digitar(c)); a.ok(p.pronta, 'digitar por cima recomeça');
});
test('toque: casa seleciona a pergunta do andar', () => { const t = new CL.Tabuleiro(todas[0]); t.palavras.forEach((p) => { t.tocar(p.cel[2]); a.equal(t.sel, p.id); a.equal(t.cursor, p.cel[2]); }); a.deepEqual(t.palavras.map((p) => p.num), t.palavras.map((_, i) => i + 1)); });
test('secreta adivinhada antes acende letras na grade e dá bônus', () => {
  const J = jog(), t = new CL.Tabuleiro(todas[0]), ev = digitar(t, 'secreta', T.semAcento(todas[0].secreta.r));
  a.ok(ev.some((e) => e.t === 'secreta' && e.antecipada)); t.secreta.cel.forEach((i) => a.ok(t.celulas[i].firme)); resolver(t);
  a.ok(J.concluir(t).itens.some((x) => x.m === 'secretaAntes'));
});
test('dicas: preço certo, funcionam em palavra parcial, sem saldo negativo', () => {
  const J = jog(), t = new CL.Tabuleiro(todas[5]), p = t.palavras[0], C = CL.config.custos; t.selecionar(p.id); t.digitar(p.r[0]);
  a.ok(J.comprar(C.letra, () => t.revelar(), t).ok); a.equal(J.d.moedas, 90); a.equal(t.vagas(p).length, p.cel.length - 1);
  const alvo = t.vagas(p).at(-1); a.ok(J.comprar(C.escolher, () => t.revelar(alvo), t).ok); a.ok(t.celulas[alvo].firme); a.equal(J.d.moedas, 75);
  a.equal(J.comprar(C.escolher, () => t.revelar(alvo), t).ok, false); a.equal(J.d.moedas, 75, 'dica inválida não cobra');
  a.ok(J.comprar(C.extra, () => t.abrirExtra(), t).ok); a.equal(J.comprar(C.extra, () => t.abrirExtra(), t).ok, false); a.equal(J.d.moedas, 70);
  a.ok(J.comprar(C.resolver, () => t.resolver(), t).ok); a.ok(p.pronta); a.equal(J.d.moedas, 30);
  t.selecionar(t.palavras.find((x) => !x.pronta).id); const r = J.comprar(C.resolver, () => t.resolver(), t); a.equal(r.falta, 10); a.equal(J.d.moedas, 30);
});
test('dicas em todas as fases: dá para terminar só revelando letras', () => todas.forEach((f) => { const t = new CL.Tabuleiro(f); let n = 0; while (!t.completa && n++ < 100) { if (t.atual().pronta) t.vizinha(1); else t.revelar(); } a.ok(t.completa, f.id); }));
test('prêmio não é pago duas vezes', () => {
  const J = jog(), jogar = () => { const t = new CL.Tabuleiro(todas[0]); resolver(t); return J.concluir(t); };
  const r = jogar(), m = J.d.moedas; a.equal(m, 100 + r.total); a.deepEqual(r.itens.map((x) => x.m), ['fase', 'secreta', 'semDicas', 'sequencia']); a.equal(jogar().total, 0); a.equal(J.d.moedas, m);
});
test('desbloqueio de capítulos e mundos', () => {
  const J = jog(), jogar = (id) => { const t = new CL.Tabuleiro(CL.conteudo.achar(id).fase); resolver(t); return J.concluir(t); };
  a.ok(J.capituloAberto(0, 0)); a.ok(!J.capituloAberto(0, 1)); a.ok(!J.mundoAberto(1)); jogar('n1c1f1'); jogar('n1c1f2'); a.ok(!J.capituloAberto(0, 1));
  a.deepEqual(jogar('n1c1f3').abertos, ['n1c2']); let r;
  for (const id of CL.conteudo.ordem.slice(3, CL.config.fasesParaMundo)) r = jogar(id); a.ok(J.mundoAberto(1)); a.deepEqual(r.abertos, ['n2', 'n2c1']); a.ok(!J.capituloAberto(1, 1)); a.ok(!J.mundoAberto(2));
  a.ok(J.d.historico.some((h) => h.m === 'capitulo'));
  for (const id of CL.conteudo.ordem.slice(CL.config.fasesParaMundo)) jogar(id); a.equal(J.feitasTotal(), CL.conteudo.ordem.length); a.equal(J.proxima(null), null); a.equal(J.faseContinuar(), null); a.equal(J.d.historico.length, CL.config.historicoMax);
});
test('salva e retoma exatamente: letras firmes, rascunho, pista extra, seleção', () => {
  const d = disco(), J = jog(d), t = new CL.Tabuleiro(todas[7]); digitar(t, 'p1', T.semAcento(t.palavras[0].r)); t.selecionar('p2'); const c = t.cursor; t.digitar('Q'); t.abrirExtra(); J.guardarPartida(t);
  const K = jog(d), u = new CL.Tabuleiro(todas[7], K.d.partidas[todas[7].id]); a.deepEqual(u.salvar(), t.salvar()); a.equal(u.celulas[c].rasc, 'Q'); a.ok(u.palavras[0].pronta && u.extras.p2); a.equal(K.d.atual, todas[7].id);
});
test('gravação interrompida: volta para a cópia íntegra anterior', () => {
  const d = disco(), J = jog(d); J.d.moedas = 111; J.salvar(); J.d.moedas = 222; J.salvar(); const ult = J.cofre.serie % 2 ? 'A' : 'B';
  a.equal(jog(d).d.moedas, 222); d.m[ult] = d.m[ult].slice(0, 40); a.equal(jog(d).d.moedas, 111); d.m[ult] = '{"n":99,"h":1,"d":"{}"}'; a.equal(jog(d).d.moedas, 111);
  d.gravar = () => false; const K = jog(d); a.equal(K.salvar(), false); a.ok(K.cofre.falhou);
});
test('sequência de dias soma, quebra e paga uma vez por dia', () => {
  let h = '2026-12-30'; const J = jog(disco(), () => h); let i = 0; const jogar = () => { const t = new CL.Tabuleiro(todas[i++]); resolver(t); return J.concluir(t).itens.filter((x) => x.m === 'sequencia'); };
  a.equal(jogar()[0].n, 5); a.equal(jogar().length, 0); h = '2026-12-31'; a.equal(jogar()[0].n, 10); h = '2027-01-01'; a.equal(jogar()[0].n, 15); a.equal(J.sequenciaAtual(), 3); h = '2027-01-02'; a.equal(J.sequenciaAtual(), 3); h = '2027-01-04'; a.equal(J.sequenciaAtual(), 0); a.equal(jogar()[0].n, 5); a.equal(J.d.seq.melhor, 3);
});
test('desafio diário: dois anos de tabuleiros válidos, iguais no mesmo dia', () => {
  let k = '2026-12-21', max = 0, pior = 0; const vistos = new Set();
  for (let i = 0; i < 731; i++, k = CL.datas.diaMais(k, 1)) { const q = Date.now(), f = CL.diario.gerar(k); pior = Math.max(pior, Date.now() - q); a.ok(f, k); max = Math.max(max, f.alt, f.larg); const t = new CL.Tabuleiro(f); resolver(t); a.ok(t.completa && t.secreta.pronta, k); vistos.add(f.palavras.map((p) => p.r).sort().join()); if (i < 5) a.deepEqual(CL.diario.gerar(k), f); }
  a.ok(max <= 10); console.log('   conjuntos diferentes de palavras em 731 dias:', vistos.size, '| pior tempo de geração:', pior, 'ms');
});
test('desafio diário: tabuleiro começado fica guardado', () => {
  const d = disco(), J = jog(d), f = J.faseDiaria('2026-12-21'), t = new CL.Tabuleiro(f, null, 2); t.digitar('Q'); J.guardarPartida(t);
  const g = CL.diario.gerar; CL.diario.gerar = () => { throw new Error('não devia gerar de novo'); };
  try { const K = jog(d), h = K.faseDiaria('2026-12-21'); a.deepEqual(h, f); a.deepEqual(new CL.Tabuleiro(h, K.d.partidas[h.id]).salvar(), t.salvar()); } finally { CL.diario.gerar = g; }
});
test('desafio diário paga uma vez e partida velha é descartada', () => {
  const J = jog(), f = CL.diario.gerar('2026-12-21'); const go = () => { const t = new CL.Tabuleiro(f); resolver(t); return J.concluir(t); };
  a.ok(go().itens.some((x) => x.m === 'diario')); a.equal(go().total, 0); a.ok(J.diarioFeito()); a.equal(J.d.atual, null); J.d.partidas['d2026-12-20'] = {}; J.limparDiariosVelhos(); a.ok(!J.d.partidas['d2026-12-20']);
});
test('assuntos: nenhuma fase repete assunto e há pelo menos 25 no jogo', () => {
  todas.forEach((f) => a.equal(new Set(f.palavras.map((p) => p.c)).size, f.palavras.length, f.id)); a.ok(new Set(todas.flatMap((f) => f.palavras.map((p) => p.c))).size >= 25);
});
test('níveis: pista muda, difícil não vende pista extra, dica custa o dobro', () => {
  const J = jog(), t = new CL.Tabuleiro(todas[0], null, 1), p = t.palavras[0], o = todas[0].palavras[0];
  a.equal(t.pista(p), o.p); a.equal(t.pistaExtra(p), o.x); t.mudarNivel(2); a.equal(t.pista(p), o.m); a.equal(t.pistaExtra(p), o.p); t.mudarNivel(3); a.equal(t.pista(p), o.m); a.equal(t.abrirExtra(), false);
  a.equal(J.custo('letra', 2), 10); a.equal(J.custo('letra', 3), 20);
  const u = new CL.Tabuleiro(todas[0], t.salvar(), 2); a.equal(u.nivel, 3); a.equal(u.menor, 1, 'prêmio segue o nível mais fácil usado');
});
test('níveis: rejogar mais difícil paga só a diferença, mais fácil não paga', () => {
  const J = jog(), go = (n) => { const t = new CL.Tabuleiro(todas[0], null, n); resolver(t); const r = J.concluir(t).itens.find((x) => x.m === 'fase'); return r ? r.n : 0; };
  a.equal(go(1), 20); a.equal(go(3), 30); a.equal(go(2), 0); a.equal(go(3), 0); a.equal(J.d.fases[todas[0].id].n, 3);
});
test('atualização da 1.0: mantém moedas, sequência e estatísticas; recomeça a campanha', () => {
  const d = disco(), c = new CL.Cofre(d);
  c.gravar({ v: 1, moedas: 345, pagos: { 'fase:m1c1f1': 1, 'diario:2026-12-21': 1 }, historico: [], fases: { m1c1f1: { q: 1 } }, partidas: { m1c1f2: {} }, atual: 'm1c1f2', dias: { '2026-12-20': 1 }, seq: { n: 4, ultimo: '2026-12-20', melhor: 4 }, diarios: {}, cfg: { som: false }, visto: { ajuda: 1 }, est: { palavras: 50 } });
  const J = jog(d); a.equal(J.d.moedas, 345); a.equal(J.sequenciaAtual(), 4); a.equal(J.d.est.palavras, 50); a.equal(J.d.cfg.som, false); a.equal(J.d.cfg.nivel, 2); a.equal(J.feitasTotal(), 0); a.ok(J.d.campanhaNova); a.equal(J.faseContinuar(), 'n1c1f1'); J.salvar(); a.equal(jog(d).d.v, 5);
  const e = disco(); new CL.Cofre(e).gravar({ v: 2, moedas: 80, pagos: { 'fase:n1c1f1': 30, 'sec:n1c1f1': 1, 'sec:d2026-12-21': 1, 'diario:2026-12-21': 1 }, fases: { n1c1f1: { q: 1, n: 2 } }, partidas: {}, atual: null, dias: {}, seq: {}, diarios: {}, cfg: { nivel: 3 }, visto: {}, est: {}, historico: [] });
  const K = jog(e); a.deepEqual(Object.keys(K.d.pagos), ['sec:d2026-12-21', 'diario:2026-12-21']); a.deepEqual(K.d.gratis, { letra: 0, escolher: 0, resolver: 0 }); a.equal(K.d.cfg.nivel, 3); a.equal(K.d.moedas, 80); a.ok(K.d.campanhaNova);
});
test('config de som sobrevive ao apagar progresso', () => { const J = jog(); J.d.cfg.som = false; J.d.moedas = 5; J.apagarTudo(); a.equal(J.d.moedas, 100); a.equal(J.d.cfg.som, false); });
test('atualização da 1.2 para a torre: campanha recomeça, moedas e diários ficam', () => {
  const d = disco(); new CL.Cofre(d).gravar({ v: 3, moedas: 250, pagos: { 'fase:n1c1f1': 30, 'cap:n1c1': 1, 'diario:2026-12-21': 1 }, fases: { n1c1f1: { q: 1, n: 2 } }, partidas: { n1c1f2: { f: [1, 2] }, 'd2026-12-25': {} }, atual: 'n1c1f2', diarioFase: { diario: '2026-12-25' }, dias: {}, seq: {}, diarios: { '2026-12-21': {} }, cfg: {}, visto: {}, est: {}, historico: [] });
  const J = jog(d); a.equal(J.d.v, 5); a.equal(J.d.moedas, 250); a.equal(J.feitasTotal(), 0); a.deepEqual(J.d.partidas, {}); a.equal(J.d.diarioFase, undefined); a.deepEqual(Object.keys(J.d.pagos), ['diario:2026-12-21']); a.ok(J.d.campanhaNova); a.ok(J.diarioFeito('2026-12-21'));
});
test('presente a cada 5 fases novas: dicas grátis que não gastam moedas', () => {
  const J = jog(), P = CL.config.presentes, jogar = (f) => { const t = new CL.Tabuleiro(f); resolver(t); return J.concluir(t); };
  for (let i = 0; i < P.cada - 1; i++) { const r = jogar(todas[i]); a.equal(r.presente, null); a.equal(r.falta, P.cada - 1 - i); }
  const r = jogar(todas[P.cada - 1]); a.deepEqual(r.presente, { n: P.cada, itens: P.itens[0] }); a.equal(r.falta, P.cada);
  Object.keys(P.itens[0]).forEach((k) => a.equal(J.d.gratis[k], P.itens[0][k]));
  a.equal(jogar(todas[0]).presente, null, 'rejogar não conta');
  const moedas = J.d.moedas, t = new CL.Tabuleiro(todas[10]); t.selecionar(t.palavras[0].id);
  a.ok(J.usarGratis('letra', () => t.revelar(), t).ok); a.equal(J.d.moedas, moedas); a.equal(J.d.gratis.letra, P.itens[0].letra - 1);
  a.equal(J.usarGratis('resolver', () => t.resolver(), t).ok, false, 'sem estoque não usa');
  for (let i = P.cada; i < 2 * P.cada; i++) jogar(todas[i]); a.equal(J.d.gratis.escolher, P.itens[1].escolher || 0);
});
test('a versão atual tem novidades escritas para publicar', () => {
  const fs = require('fs'); a.match(CL.config.versao, /^\d+\.\d+\.\d+$/); a.ok(fs.existsSync(path.join(__dirname, '..', 'novidades', 'v' + CL.config.versao + '.md')), 'escreva novidades/v' + CL.config.versao + '.md');
});
test('atualização da 2.0.0 para a 2.0.1: fases feitas e presentes ficam, partida pela metade e 5º capítulo saem', () => {
  const d = disco(); new CL.Cofre(d).gravar({ v: 4, moedas: 300, pagos: { 'fase:n1c1f1': 30, 'presente:5': 1 }, fases: { n1c1f1: { q: 1, n: 2 }, n1c5f2: { q: 1, n: 2 } }, partidas: { n1c1f2: { f: [1, 2] } }, atual: 'n1c1f2', dias: {}, seq: {}, diarios: {}, cfg: {}, visto: {}, est: {}, historico: [], gratis: { letra: 1, escolher: 0, resolver: 0 } });
  const J = jog(d); a.equal(J.d.v, 5); a.equal(J.d.moedas, 300); a.ok(J.feita('n1c1f1')); a.ok(!J.d.fases.n1c5f2); a.deepEqual(J.d.partidas, {}); a.equal(J.d.gratis.letra, 1); a.ok(J.d.pagos['presente:5']); a.ok(!J.d.campanhaNova);
});
test('cada pergunta acende letras em até 3 outras', () => todas.forEach((f) => { const t = new CL.Tabuleiro(f); t.palavras.forEach((p) => { const n = p.cel.filter((i) => t.celulas[i].liga).length; a.ok(n >= 1 && n <= CL.config.torre.ligacoes, f.id + ' ' + p.r + ': ' + n); }); }));

/* ---------- lote de 27/12/2026 e desafios da semana ---------- */
test('lote de 27/12: 5 torres novas no mundo 4, sem mexer nos mundos 1 a 3', () => {
  const m = CL.conteudo.mundos[3]; a.equal(m.id, 'n4'); a.equal(CL.conteudo.fasesDoMundo(m), 5);
  const r = m.capitulos.flatMap((c) => c.fases.flatMap((f) => f.palavras.map((p) => T.semAcento(p.r))));
  ['AGUA', 'ROSA', 'EGUA', 'VERDE', 'SENNA', 'HERTZ', 'ANDES', 'INVERNO', 'RELOGIO', 'JANEIRO', 'GONZAGA', 'AZEVEDO', 'RICHTER', 'COULOMB', 'PARAGUAI', 'TITICACA', 'POTASSIO', 'SALVADOR', 'ARGENTINA', 'MEIRELLES'].forEach((x) => a.ok(r.includes(x), x));
  a.equal(CL.conteudo.ordem.slice(0, 60).join(), CL.conteudo.mundos.slice(0, 3).flatMap((x) => x.capitulos.flatMap((c) => c.fases.map((f) => f.id))).join());
  const J = jog(); a.ok(!J.mundoAberto(3), 'o mundo 4 abre como os outros, depois de fases do mundo 3');
});
test('semana: começa na segunda-feira e a torre da semana é válida por 5 anos', () => {
  a.equal(CL.semanal.chave('2026-12-27'), '2026-12-21'); a.equal(CL.semanal.chave('2026-12-28'), '2026-12-28'); a.equal(CL.semanal.chave('2027-01-03'), '2026-12-28'); a.equal(CL.semanal.fim('2026-12-28'), '2027-01-03');
  let k = '2026-12-28'; const tam = new Set();
  for (let i = 0; i < 261; i++, k = CL.datas.diaMais(k, 7)) {
    const f = CL.semanal.gerar(k); a.ok(f, k); a.equal(f.palavras.length, CL.config.semanal.linhas); a.equal(f.semanal, k); a.equal(f.id, 's' + k); tam.add(f.larg);
    a.equal(new Set(f.palavras.map((p) => p.c)).size, f.palavras.length, k + ' temas repetidos');
    const t = new CL.Tabuleiro(f); resolver(t); a.ok(t.completa && t.secreta.pronta, k);
    if (i < 3) a.deepEqual(CL.semanal.gerar(k), f);
    const m = CL.semanal.missoes(k); a.equal(m.length, CL.config.semanal.missoes); a.equal(m.filter((x) => x.desafio).length, 1); a.equal(new Set(m.map((x) => x.id)).size, m.length); a.deepEqual(CL.semanal.missoes(k), m);
  }
  a.deepEqual([...tam].sort(), [6, 7, 8]);
});
test('semana: contadores andam com as torres e zeram na semana seguinte', () => {
  let h = '2026-12-28'; const J = jog(disco(), () => h), jogar = (f, n) => { const t = new CL.Tabuleiro(f, null, n || 2); resolver(t); return J.concluir(t); };
  jogar(todas[0]); jogar(todas[0], 3); const c = J.semana().c;
  a.equal(c.torres, 2); a.equal(c.novas, 1, 'rejogar não é fase nova'); a.equal(c.semDicas, 2); a.equal(c.dificil, 1); a.equal(c.dias, 1);
  h = '2026-12-29'; jogar(CL.jogador ? todas[1] : todas[1]); a.equal(J.semana().c.dias, 2);
  J.registrarPalavra(3); a.equal(J.semana().c.palavras, 3);
  jogar(CL.diario.gerar(h)); a.equal(J.semana().c.diarios, 1);
  h = '2027-01-04'; a.equal(J.semana().k, '2027-01-04'); a.equal(J.semana().c.torres, 0); a.ok(J.estadoSemana().missoes.every((m) => !m.paga));
});
test('semana: missões pagam uma vez, a torre paga uma vez, e o baú abre com tudo pronto', () => {
  const h = '2026-12-28', J = jog(disco(), () => h), P = CL.config.premios, e0 = J.estadoSemana();
  a.equal(e0.total, CL.config.semanal.missoes + 1); a.equal(e0.prontas, 0);
  e0.missoes.forEach((m) => { J.d.semana.c[CL.semanal.MISSOES.find((x) => x.id === m.id).conta] = m.meta; });
  const antes = J.d.moedas, r = J.conferirSemana(); a.equal(r.itens.length, e0.missoes.length); a.equal(r.bau, null, 'baú espera a torre da semana'); a.equal(J.d.moedas, antes + P.missao * e0.missoes.length);
  a.equal(J.conferirSemana().itens.length, 0, 'missão não paga duas vezes');
  const f = J.faseSemanal(J.semana().k), g = Object.assign({}, J.d.gratis), atual = J.d.atual, t = new CL.Tabuleiro(f, null, 2); resolver(t); const res = J.concluir(t);
  a.ok(res.itens.some((x) => x.m === 'semanal' && x.n === P.semanal[1])); a.ok(res.itens.some((x) => x.m === 'bau' && x.n === P.bau)); a.deepEqual(res.bau.itens, CL.config.semanal.bau);
  Object.keys(CL.config.semanal.bau).forEach((k) => a.equal(J.d.gratis[k], g[k] + CL.config.semanal.bau[k]));
  a.equal(res.presente, null); a.equal(res.falta, null); a.equal(J.d.atual, atual, 'torre da semana não mexe no mapa'); a.ok(J.semanalFeita()); a.ok(J.estadoSemana().bau);
  const t2 = new CL.Tabuleiro(f); resolver(t2); const r2 = J.concluir(t2); a.ok(!r2.itens.some((x) => ['semanal', 'bau', 'missao'].includes(x.m))); a.equal(r2.bau, null);
});
test('semana: torre começada fica guardada e a de semana passada é descartada', () => {
  let h = '2026-12-30'; const d = disco(), J = jog(d, () => h), k = J.semana().k, f = J.faseSemanal(k), t = new CL.Tabuleiro(f, null, 2); t.digitar('Q'); J.guardarPartida(t);
  a.equal(J.d.atual, null); const g = CL.semanal.gerar; CL.semanal.gerar = () => { throw new Error('não devia gerar de novo'); };
  try { const K = jog(d, () => h), u = K.faseSemanal(k); a.deepEqual(u, f); a.deepEqual(new CL.Tabuleiro(u, K.d.partidas[u.id]).salvar(), t.salvar()); } finally { CL.semanal.gerar = g; }
  h = '2027-01-05'; const K = jog(d, () => h); K.limparDiariosVelhos(); a.ok(!K.d.partidas['s' + k]);
});
test('atualização da 2.0.1 para a 2.1.0: progresso fica e os desafios da semana começam do zero', () => {
  const d = disco(); new CL.Cofre(d).gravar({ v: 5, moedas: 410, pagos: { 'fase:n1c1f1': 30, 'presente:5': 1 }, fases: { n1c1f1: { q: 1, n: 2 } }, partidas: { n1c1f2: { f: [] } }, atual: 'n1c1f2', dias: {}, seq: {}, diarios: {}, cfg: {}, visto: {}, est: {}, historico: [], gratis: { letra: 2, escolher: 0, resolver: 0 } });
  const J = jog(d); a.equal(J.d.v, 5); a.equal(J.d.moedas, 410); a.ok(J.feita('n1c1f1')); a.ok(J.d.partidas.n1c1f2); a.equal(J.d.atual, 'n1c1f2'); a.deepEqual(J.d.semanas, {});
  const e = J.estadoSemana(); a.equal(e.prontas, 0); a.equal(e.torre, false); a.equal(J.d.gratis.letra, 2);
});

