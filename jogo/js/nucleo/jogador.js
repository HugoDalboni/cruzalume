/* Estado do jogador: moedas, prêmios, progresso, sequência e estatísticas.
   Todo prêmio tem uma chave única em "pagos": a mesma recompensa nunca é paga duas vezes.
   Cada operação altera tudo e grava uma vez só (funciona como uma transação). */
(function (CL) {
  'use strict';
  const VERSAO = 5;
  const novo = () => ({
    v: VERSAO, criado: Date.now(), moedas: CL.config.moedasIniciais, pagos: {}, historico: [],
    fases: {}, partidas: {}, atual: null, dias: {}, seq: { n: 0, ultimo: null, melhor: 0 }, diarios: {},
    semana: null, semanas: {},                             // desafios da semana: contadores da semana atual e torres feitas
    cfg: { som: true, musica: true, vibra: true, idioma: 'pt-BR', nivel: 2 }, visto: {},
    gratis: { letra: 0, escolher: 0, resolver: 0 },        // dicas ganhas de presente, que não gastam moedas
    est: { palavras: 0, secretasAntes: 0, dicas: 0, gastas: 0, ganhas: 0, semDicas: 0 }
  });
  /* Migrações futuras: acrescente aqui { 1: d => {...; d.v = 2} } sem apagar as antigas. */
  /* Campanha refeita: moedas, estatísticas, sequência e diários continuam; fases e prêmios de fase recomeçam. */
  function reiniciarCampanha(d) {
    d.campanhaNova = d.campanhaNova || Object.keys(d.fases || {}).length > 0;
    d.fases = {}; d.partidas = {}; d.atual = null; delete d.diarioFase;
    Object.keys(d.pagos || {}).forEach((k) => { if (/^(fase|cap|mundo|presente):|^(sec|limpa):[mn]\d/.test(k)) delete d.pagos[k]; });
  }
  const migracoes = {
    1: (d) => { reiniciarCampanha(d); d.v = 2; },          // 1.1: temas variados e níveis
    2: (d) => { reiniciarCampanha(d); d.v = 3; },          // 1.2: assuntos misturados dentro da fase
    3: (d) => { reiniciarCampanha(d); delete d.diarioFase; Object.keys(d.partidas || {}).forEach((k) => { delete d.partidas[k]; }); d.v = 4; },  // 2.0: torre de perguntas
    /* 2.0.1: torres maiores e 4 capítulos por mundo. Fases concluídas e prêmios ficam; partidas pela metade
       e o 5º capítulo de cada mundo saem, porque as casas mudaram de lugar. */
    4: (d) => {
      d.partidas = {}; d.atual = null; delete d.diarioFase;
      Object.keys(d.fases || {}).forEach((k) => { if (/c5f\d$/.test(k)) delete d.fases[k]; });
      d.v = 5;
    }
  };
  /* Torre do dia e torre da semana não entram no mapa nem na fase em aberto. */
  const especial = (f) => !!(f.diario || f.semanal);
  const dia = (d) => { const x = d || new Date(); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  const diaMais = (k, n) => { const [a, m, d] = k.split('-').map(Number); return dia(new Date(a, m - 1, d + n)); };

  class Jogador {
    constructor(cofre, hoje) {
      this.cofre = cofre; this.hoje = hoje || (() => dia());
      let d = cofre.carregar();
      while (d && d.v < VERSAO && migracoes[d.v]) migracoes[d.v](d);
      const base = novo();
      if (d) { ['cfg', 'est', 'seq', 'gratis'].forEach((k) => { d[k] = Object.assign(base[k], d[k]); }); }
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
    /* Prêmio que cresce com o nível: paga a diferença para o que já foi recebido. */
    _pagarAte(chave, n, motivo) {
      const ja = this.d.pagos[chave] || 0; if (n <= ja) return 0;
      delete this.d.pagos[chave]; this._pagar(chave, n - ja, motivo); this.d.pagos[chave] = n;
      return n - ja;
    }
    custo(tipo, nivel) { return CL.config.custos[tipo] * CL.config.pesoDica[nivel - 1]; }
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
    /* Dica de presente: não gasta moedas; só desconta se a ação der certo. */
    usarGratis(tipo, acao, tab) {
      if (!(this.d.gratis[tipo] > 0)) return { ok: false };
      const r = acao();
      if (!r) return { ok: false };
      this.d.gratis[tipo]--; this.d.est.dicas++;
      this.d.partidas[tab.fase.id] = tab.salvar(); this.salvar();
      return { ok: true, r };
    }
    /* Quantas fases novas faltam para o próximo presente. */
    faltaPresente() { const c = CL.config.presentes.cada; return c - (this.feitasTotal() % c); }
    _presente() {
      const P = CL.config.presentes, n = this.feitasTotal();
      if (!n || n % P.cada || this.d.pagos['presente:' + n]) return null;
      this.d.pagos['presente:' + n] = 1;
      const itens = P.itens[(n / P.cada - 1) % P.itens.length];
      Object.keys(itens).forEach((k) => { this.d.gratis[k] = (this.d.gratis[k] || 0) + itens[k]; });
      return { n, itens };
    }
    guardarPartida(tab) { this.d.partidas[tab.fase.id] = tab.salvar(); if (!especial(tab.fase)) this.d.atual = tab.fase.id; this.salvar(); }
    registrarPalavra(n) { this.d.est.palavras += n || 1; this.semana().c.palavras += n || 1; }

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
      const f = tab.fase, P = CL.config.premios, itens = [], id = f.id, nv = tab.menor;
      const antes = this._abertos();
      const add = (k, n, m, ate) => { const g = ate ? this._pagarAte(k, n, m) : this._pagar(k, n, m); if (g) itens.push({ m, n: g }); };
      const sem = this.semana(), c = sem.c;
      c.torres++; if (!tab.dicas) c.semDicas++; if (tab.antecipada) c.secretasAntes++; if (nv === 3) c.dificil++;
      if (f.diario) {
        if (!this.d.diarios[f.diario]) { this.d.diarios[f.diario] = { q: Date.now(), tema: f.titulo, s: f.secreta.r, dicas: tab.dicas, n: nv }; c.diarios++; }
        add('diario:' + f.diario, P.diario[nv - 1], 'diario');
      } else if (f.semanal) {
        if (!this.d.semanas[f.semanal]) this.d.semanas[f.semanal] = { q: Date.now(), s: f.secreta.r, dicas: tab.dicas, n: nv };
        add('semana:' + f.semanal, P.semanal[nv - 1], 'semanal');
      } else {
        const antes = this.d.fases[id];
        if (!antes) c.novas++;
        if (!antes || antes.n < nv) this.d.fases[id] = { q: antes ? antes.q : Date.now(), dicas: tab.dicas, n: nv };
        add('fase:' + id, P.fase[nv - 1], 'fase', true);
        const p = CL.conteudo.achar(id);
        if (p.capitulo.fases.every((x) => this.feita(x.id))) add('cap:' + p.capitulo.id, P.capitulo, 'capitulo');
        if (this.feitasNoMundo(p.mundo) === CL.conteudo.fasesDoMundo(p.mundo)) add('mundo:' + p.mundo.id, P.mundo, 'mundo');
      }
      const presente = especial(f) ? null : this._presente();
      const nova = itens.length > 0;
      if (tab.antecipada) { add('sec:' + id, P.secretaAntes, 'secretaAntes'); if (nova) this.d.est.secretasAntes++; } else add('sec:' + id, P.secreta, 'secreta');
      if (!tab.dicas) { const n = itens.length; add('limpa:' + id, P.semDicas, 'semDicas'); if (itens.length > n) this.d.est.semDicas++; }
      itens.push(...this._marcarDia());
      sem.dias[this.hoje()] = 1; c.dias = Object.keys(sem.dias).length;
      const semana = this._pagarSemana(); itens.push(...semana.itens);
      delete this.d.partidas[id];
      if (!especial(f)) this.d.atual = this.proxima(id) || id;
      this.salvar();
      const abertos = this._abertos().filter((x) => !antes.includes(x));
      return { itens, total: itens.reduce((s, x) => s + x.n, 0), abertos, presente, bau: semana.bau, falta: especial(f) ? null : this.faltaPresente() };
    }

    /* ---------- desafios da semana ---------- */
    /* Contadores da semana atual; numa semana nova, zeram. */
    semana() {
      const k = CL.semanal.chave(this.hoje()); let s = this.d.semana;
      if (!s || s.k !== k) {
        s = this.d.semana = { k, c: { torres: 0, novas: 0, diarios: 0, semDicas: 0, secretasAntes: 0, palavras: 0, dias: 0, dificil: 0 }, dias: {} };
        Object.keys(this.d.semanas).sort().slice(0, -8).forEach((x) => { delete this.d.semanas[x]; });   // guarda só as últimas semanas
      }
      return s;
    }
    /* Estado para a tela: missões com progresso, torre e baú. */
    estadoSemana() {
      const s = this.semana(), pg = this.d.pagos;
      const missoes = CL.semanal.missoes(s.k).map((m) => {
        const paga = !!pg['missao:' + s.k + ':' + m.id], pronta = paga || (s.c[m.conta] || 0) >= m.meta;   // missão paga continua cumprida
        return { id: m.id, meta: m.meta, feito: pronta ? m.meta : Math.min(m.meta, s.c[m.conta] || 0), pronta, paga };
      });
      const torre = !!this.d.semanas[s.k], prontas = missoes.filter((m) => m.pronta).length + (torre ? 1 : 0);
      return { k: s.k, fim: CL.semanal.fim(s.k), missoes, torre, prontas, total: missoes.length + 1, bau: !!pg['bau:' + s.k] };
    }
    /* Paga missões cumpridas e o baú, uma vez cada. Quem chama grava. */
    _pagarSemana() {
      const e = this.estadoSemana(), P = CL.config.premios, itens = []; let bau = null;
      e.missoes.forEach((m) => { if (m.pronta && !m.paga) { const n = this._pagar('missao:' + e.k + ':' + m.id, P.missao, 'missao'); if (n) itens.push({ m: 'missao', n, id: m.id }); } });
      if (e.prontas === e.total && !e.bau) {
        const n = this._pagar('bau:' + e.k, P.bau, 'bau'); if (n) itens.push({ m: 'bau', n });
        const B = CL.config.semanal.bau; Object.keys(B).forEach((x) => { this.d.gratis[x] = (this.d.gratis[x] || 0) + B[x]; }); bau = { itens: B };
      }
      return { itens, bau };
    }
    /* Ao abrir a tela da semana: paga o que ficou pronto fora de uma torre (por exemplo, palavras). */
    conferirSemana() { const r = this._pagarSemana(); if (r.itens.length) this.salvar(); return r; }
    faseSemanal(k) {
      const g = this.d.semanaFase; if (g && g.semanal === k) return g;
      this.d.semanaFase = CL.semanal.gerar(k); this.salvar(); return this.d.semanaFase;
    }
    semanalFeita(k) { return !!this.d.semanas[k || this.semana().k]; }
    _abertos() {
      const v = [];
      CL.conteudo.mundos.forEach((m, i) => { if (this.mundoAberto(i)) v.push(m.id); m.capitulos.forEach((c, j) => { if (this.capituloAberto(i, j)) v.push(c.id); }); });
      return v;
    }
    /* Tabuleiro do dia: gerado uma vez e guardado, para a partida não mudar nem se o jogo for atualizado. */
    faseDiaria(k) {
      const g = this.d.diarioFase; if (g && g.diario === k) return g;
      this.d.diarioFase = CL.diario.gerar(k); this.salvar(); return this.d.diarioFase;
    }
    diarioFeito(k) { return !!this.d.diarios[k || this.hoje()]; }
    limparDiariosVelhos() {                   // partidas diárias de outros dias não voltam
      const h = 'd' + this.hoje(), s = 's' + CL.semanal.chave(this.hoje()); let mudou = false;
      Object.keys(this.d.partidas).forEach((k) => { if ((k[0] === 'd' && k !== h) || (k[0] === 's' && k !== s)) { delete this.d.partidas[k]; mudou = true; } });
      if (mudou) this.salvar();
    }
    apagarTudo() { const cfg = this.d.cfg; this.d = novo(); this.d.cfg = cfg; this.salvar(); }
  }
  CL.Jogador = Jogador; CL.datas = { dia, diaMais };
})(globalThis.CL = globalThis.CL || {});
