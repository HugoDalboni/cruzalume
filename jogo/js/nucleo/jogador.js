/* Estado do jogador: moedas, prêmios, progresso, sequência e estatísticas.
   Todo prêmio tem uma chave única em "pagos": a mesma recompensa nunca é paga duas vezes.
   Cada operação altera tudo e grava uma vez só (funciona como uma transação). */
(function (CL) {
  'use strict';
  const VERSAO = 1;
  const novo = () => ({
    v: VERSAO, criado: Date.now(), moedas: CL.config.moedasIniciais, pagos: {}, historico: [],
    fases: {}, partidas: {}, atual: null, dias: {}, seq: { n: 0, ultimo: null, melhor: 0 }, diarios: {},
    cfg: { som: true, musica: true, vibra: true, idioma: 'pt-BR' }, visto: {},
    est: { palavras: 0, secretasAntes: 0, dicas: 0, gastas: 0, ganhas: 0, semDicas: 0 }
  });
  /* Migrações futuras: acrescente aqui { 1: d => {...; d.v = 2} } sem apagar as antigas. */
  const migracoes = {};
  const dia = (d) => { const x = d || new Date(); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  const diaMais = (k, n) => { const [a, m, d] = k.split('-').map(Number); return dia(new Date(a, m - 1, d + n)); };

  class Jogador {
    constructor(cofre, hoje) {
      this.cofre = cofre; this.hoje = hoje || (() => dia());
      let d = cofre.carregar();
      while (d && d.v < VERSAO && migracoes[d.v]) migracoes[d.v](d);
      const base = novo();
      if (d) { ['cfg', 'est', 'seq'].forEach((k) => { d[k] = Object.assign(base[k], d[k]); }); }
      this.d = Object.assign(base, d);
    }
    salvar() { return this.cofre.gravar(this.d); }
    _pagar(chave, n, motivo) {
      if (this.d.pagos[chave]) return 0;
      this.d.pagos[chave] = 1; this.d.moedas += n; this.d.est.ganhas += n;
      this.d.historico.unshift({ q: Date.now(), n, m: motivo });
      this.d.historico.length = Math.min(this.d.historico.length, CL.config.historicoMax);
      return n;
    }
    podePagar(custo) { return this.d.moedas >= custo; }

    /* Compra de dica: só cobra se a ação der certo; saldo e tabuleiro são gravados juntos. */
    comprar(custo, acao, tab) {
      if (!this.podePagar(custo)) return { ok: false, falta: custo - this.d.moedas };
      const r = acao();
      if (!r) return { ok: false };
      this.d.moedas -= custo; this.d.est.gastas += custo; this.d.est.dicas++;
      this.d.partidas[tab.fase.id] = tab.salvar(); this.salvar();
      return { ok: true, r };
    }
    guardarPartida(tab) { this.d.partidas[tab.fase.id] = tab.salvar(); if (!tab.fase.diario) this.d.atual = tab.fase.id; this.salvar(); }
    registrarPalavra(n) { this.d.est.palavras += n || 1; }

    feita(id) { return !!this.d.fases[id]; }
    feitasNoCapitulo(c) { return c.fases.filter((f) => this.feita(f.id)).length; }
    feitasNoMundo(m) { return m.capitulos.reduce((s, c) => s + this.feitasNoCapitulo(c), 0); }
    feitasTotal() { return CL.conteudo.mundos.reduce((s, m) => s + this.feitasNoMundo(m), 0); }
    mundoAberto(i) { return i === 0 || this.feitasNoMundo(CL.conteudo.mundos[i - 1]) >= CL.config.fasesParaMundo; }
    capituloAberto(i, j) { return this.mundoAberto(i) && (j === 0 || this.feitasNoCapitulo(CL.conteudo.mundos[i].capitulos[j - 1]) >= CL.config.fasesParaCapitulo); }
    faseAberta(id) { const p = CL.conteudo.achar(id); return !!p && this.capituloAberto(p.i, p.j); }
    /* Fase do botão Continuar: a última em aberto; senão, a próxima pendente. */
    faseContinuar() {
      const a = this.d.atual;
      if (a && CL.conteudo.achar(a) && !this.feita(a) && this.faseAberta(a)) return a;
      return this.proxima(a);
    }
    proxima(depoisDe) {
      const v = CL.conteudo.ordem, i = depoisDe ? v.indexOf(depoisDe) : -1;
      const ok = (id) => !this.feita(id) && this.faseAberta(id);
      return v.slice(i + 1).find(ok) || v.find(ok) || null;
    }

    _marcarDia() {                            // sequência de dias; paga uma vez por dia
      const h = this.hoje(), s = this.d.seq, P = CL.config.premios.sequencia;
      if (this.d.dias[h]) return [];
      this.d.dias[h] = 1;
      s.n = s.ultimo === diaMais(h, -1) ? s.n + 1 : 1; s.ultimo = h; s.melhor = Math.max(s.melhor, s.n);
      const n = this._pagar('dia:' + h, P[(s.n - 1) % P.length], 'sequencia');
      return n ? [{ m: 'sequencia', n, dia: s.n }] : [];
    }
    sequenciaAtual() { const s = this.d.seq, h = this.hoje(); return s.ultimo === h || s.ultimo === diaMais(h, -1) ? s.n : 0; }

    concluir(tab) {
      const f = tab.fase, P = CL.config.premios, itens = [], id = f.id;
      const antes = this._abertos();
      const add = (k, n, m) => { const g = this._pagar(k, n, m); if (g) itens.push({ m, n: g }); };
      if (f.diario) {
        if (!this.d.diarios[f.diario]) this.d.diarios[f.diario] = { q: Date.now(), tema: f.titulo, s: f.secreta.r, dicas: tab.dicas };
        add('diario:' + f.diario, P.diario, 'diario');
      } else {
        const primeira = !this.feita(id);
        if (primeira) this.d.fases[id] = { q: Date.now(), dicas: tab.dicas };
        add('fase:' + id, P.fase, 'fase');
        const p = CL.conteudo.achar(id);
        if (p.capitulo.fases.every((x) => this.feita(x.id))) add('cap:' + p.capitulo.id, P.capitulo, 'capitulo');
        if (this.feitasNoMundo(p.mundo) === CL.conteudo.fasesDoMundo(p.mundo)) add('mundo:' + p.mundo.id, P.mundo, 'mundo');
      }
      const nova = itens.length > 0;
      if (tab.antecipada) { add('sec:' + id, P.secretaAntes, 'secretaAntes'); if (nova) this.d.est.secretasAntes++; } else add('sec:' + id, P.secreta, 'secreta');
      if (!tab.dicas) { const n = itens.length; add('limpa:' + id, P.semDicas, 'semDicas'); if (itens.length > n) this.d.est.semDicas++; }
      itens.push(...this._marcarDia());
      delete this.d.partidas[id];
      if (!f.diario) this.d.atual = this.proxima(id) || id;
      this.salvar();
      const abertos = this._abertos().filter((x) => !antes.includes(x));
      return { itens, total: itens.reduce((s, x) => s + x.n, 0), abertos };
    }
    _abertos() {
      const v = [];
      CL.conteudo.mundos.forEach((m, i) => { if (this.mundoAberto(i)) v.push(m.id); m.capitulos.forEach((c, j) => { if (this.capituloAberto(i, j)) v.push(c.id); }); });
      return v;
    }
    diarioFeito(k) { return !!this.d.diarios[k || this.hoje()]; }
    limparDiariosVelhos() {                   // partidas diárias de outros dias não voltam
      const h = 'd' + this.hoje(); let mudou = false;
      Object.keys(this.d.partidas).forEach((k) => { if (k[0] === 'd' && k !== h) { delete this.d.partidas[k]; mudou = true; } });
      if (mudou) this.salvar();
    }
    apagarTudo() { const cfg = this.d.cfg; this.d = novo(); this.d.cfg = cfg; this.salvar(); }
  }
  CL.Jogador = Jogador; CL.datas = { dia, diaMais };
})(globalThis.CL = globalThis.CL || {});
