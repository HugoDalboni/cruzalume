/* Regras de uma partida. Não conhece tela, moedas nem salvamento.
   Cada célula existe uma única vez; as palavras só apontam para células.
   Por isso uma letra compartilhada nunca fica diferente entre duas palavras. */
(function (CL) {
  'use strict';
  const T = CL.texto;
  class Tabuleiro {
    constructor(fase, salvo, nivel) {
      /* nivel: o que está valendo agora; menor: o mais fácil usado na partida, que define o prêmio */
      this.nivel = (salvo && salvo.n) || nivel || 1; this.menor = (salvo && salvo.m) || this.nivel;
      this.fase = fase; this.celulas = []; this.mapa = {}; this.palavras = [];
      fase.palavras.forEach((p) => {
        const cel = [...p.r].map((ch, j) => {
          const l = p.l + (p.d === 'V' ? j : 0), c = p.k + (p.d === 'H' ? j : 0), k = l + ',' + c;
          if (this.mapa[k] === undefined) { this.mapa[k] = this.celulas.length; this.celulas.push({ l, c, ch, firme: false, rasc: '', donos: [] }); }
          const cl = this.celulas[this.mapa[k]];
          if (cl.ch !== ch) throw new Error('Conflito em ' + fase.id + ' na célula ' + k);
          cl.donos.push(p.id);
          return this.mapa[k];
        });
        this.palavras.push({ id: p.id, r: p.r, p: p.p, x: p.x, m: p.m, cat: p.c, d: p.d, cel, pronta: false });
      });
      /* Torre: cada ligação junta casas com a mesma letra em perguntas diferentes. */
      this.torre = fase.tipo === 'torre'; this.ligas = [];
      (fase.ligas || []).forEach((par, n) => {
        const cel = par.map(([l, c]) => this.mapa[l + ',' + c]);
        cel.forEach((i) => { this.celulas[i].liga = n + 1; });
        this.ligas.push(cel);
      });
      const s = fase.secreta;
      this.secreta = { id: 'secreta', r: s.r, p: s.p, cel: s.celulas.map(([l, c]) => this.mapa[l + ',' + c]), pronta: false, secreta: true };
      this.secreta.cel.forEach((i, n) => { this.celulas[i].ordem = n + 1; });
      this.numerar();
      this.completa = false; this.extras = {}; this.dicas = 0; this.erros = 0; this.antecipada = false;
      if (salvo) this.restaurar(salvo);
      const aberta = this.palavras.find((p) => !p.pronta);
      this.sel = salvo && this.palavra(salvo.s) ? salvo.s : (aberta || this.palavras[0]).id;
      this.cursor = salvo && this.palavra(this.sel).cel.includes(salvo.u) ? salvo.u : this.primeiraVaga();
    }
    /* Fácil usa a pista direta; Médio e Difícil usam a pista esperta. */
    pista(p) { return p.secreta || this.nivel === 1 ? p.p : p.m; }
    pistaExtra(p) { return this.nivel === 1 ? p.x : p.p; }
    mudarNivel(n) { this.nivel = n; this.menor = Math.min(this.menor, n); }
    numerar() {
      if (this.torre) { this.palavras.forEach((p) => { p.num = this.celulas[p.cel[0]].l + 1; }); return; }   // na torre, o número é a linha
      let n = 0; const vistos = {};
      this.palavras.slice().sort((a, b) => this.celulas[a.cel[0]].l - this.celulas[b.cel[0]].l || this.celulas[a.cel[0]].c - this.celulas[b.cel[0]].c)
        .forEach((p) => { const i = p.cel[0]; if (!vistos[i]) { vistos[i] = ++n; this.celulas[i].num = n; } p.num = vistos[i]; });
    }
    palavra(id) { return id === 'secreta' ? this.secreta : this.palavras.find((p) => p.id === id); }
    todas() { return this.palavras.concat(this.secreta); }
    letraDe(p, j) { return [...p.r][j]; }
    atual() { return this.palavra(this.sel); }

    selecionar(id, cel) {
      const p = this.palavra(id); if (!p) return;
      this.sel = id; this.refazer = false; this.cursor = cel !== undefined && p.cel.includes(cel) ? cel : this.primeiraVaga();
    }
    /* Toque numa célula: alterna entre as palavras que passam por ela. */
    tocar(cel) {
      const donos = this.celulas[cel].donos; let id = donos[0];
      if (donos.length > 1) {
        if (this.cursor === cel && donos.includes(this.sel)) id = donos.find((d) => d !== this.sel);
        else if (donos.includes(this.sel)) id = this.sel;
        else id = donos.find((d) => !this.palavra(d).pronta) || donos[0];
      }
      this.selecionar(id, cel);
    }
    primeiraVaga() {
      const p = this.atual();
      const v = p.cel.find((i) => !this.celulas[i].firme && !this.celulas[i].rasc);
      return v !== undefined ? v : (p.cel.find((i) => !this.celulas[i].firme) ?? p.cel[0]);
    }
    vizinha(passo, semSecreta) {            // próxima palavra ainda aberta
      const v = this.todas().filter((p) => !semSecreta || !p.secreta || p.id === this.sel), n = v.length; let i = v.findIndex((p) => p.id === this.sel);
      for (let k = 0; k < n; k++) { i = (i + passo + n) % n; if (!v[i].pronta && !(semSecreta && v[i].secreta)) break; }
      this.selecionar(v[i].id);
    }
    digitar(ch) {
      const p = this.atual();
      if (p.pronta || !T.ehLetra(ch)) return [];
      if (this.refazer) { p.cel.forEach((i) => { this.celulas[i].rasc = ''; }); this.cursor = this.primeiraVaga(); this.refazer = false; }
      if (this.celulas[this.cursor].firme || !p.cel.includes(this.cursor)) this.avancar();
      const c = this.celulas[this.cursor]; if (c.firme) return [];
      c.rasc = T.maiuscula(ch); this.ultima = this.cursor;
      this.avancar();
      return this.conferir(true);
    }
    acentuar() {                            // muda o acento da última letra digitada
      const i = this.ultima, c = this.celulas[i];
      if (i === undefined || !c || c.firme || !c.rasc || !this.atual().cel.includes(i)) return [];
      c.rasc = T.proximoAcento(c.rasc);
      return this.conferir(true);
    }
    avancar() {
      const cel = this.atual().cel, i = cel.indexOf(this.cursor);
      const ordem = cel.slice(i + 1).concat(cel.slice(0, i + 1));
      const livre = (k) => !this.celulas[k].firme;
      const vaga = ordem.find((k) => livre(k) && !this.celulas[k].rasc);
      this.cursor = vaga !== undefined ? vaga : (cel.slice(i + 1).find(livre) ?? cel.find(livre) ?? this.cursor);
    }
    apagar() {
      const p = this.atual(); if (p.pronta) return;
      this.refazer = false;
      const c = this.celulas[this.cursor];
      if (!c.firme && c.rasc) { c.rasc = ''; return; }
      const cel = p.cel, i = cel.indexOf(this.cursor);
      const antes = cel.slice(0, i).reverse().find((k) => !this.celulas[k].firme);
      const alvo = antes !== undefined ? antes : cel.slice().reverse().find((k) => !this.celulas[k].firme && this.celulas[k].rasc);
      if (alvo !== undefined) { this.celulas[alvo].rasc = ''; this.cursor = alvo; }
    }
    /* Confere todas as palavras cheias; devolve a lista de acontecimentos. */
    conferir(avisarErro) {
      const ev = []; let mudou = true;
      const certa = (p) => p.cel.every((i, j) => {
        const c = this.celulas[i]; if (c.firme) return true;
        return !!c.rasc && (T.letraConfere(c.rasc, this.letraDe(p, j)) || (p.secreta && T.letraConfere(c.rasc, c.ch)));
      });
      while (mudou) {
        mudou = false;
        for (const p of this.todas()) {
          if (p.pronta || !certa(p)) continue;
          p.pronta = true; mudou = true;
          p.cel.forEach((i) => { this.celulas[i].firme = true; this.celulas[i].rasc = ''; });
          if (!p.secreta) { const lib = this.liberar(p); if (lib.length) ev.push({ t: 'liberou', id: p.id, cel: lib }); }
          if (p.secreta) { /* só vale bônus se o jogador digitou a própria secreta */ this.antecipada = !!avisarErro && this.sel === 'secreta' && this.palavras.some((q) => !q.pronta); ev.push({ t: 'secreta', id: p.id, antecipada: this.antecipada }); }
          else ev.push({ t: 'palavra', id: p.id });
        }
      }
      const a = this.atual();
      if (avisarErro && !a.pronta && a.cel.every((i) => this.celulas[i].firme || this.celulas[i].rasc)) { this.erros++; this.refazer = true;    /* digitar de novo recomeça a palavra; apagar corrige do fim */
        this.cursor = a.cel.filter((i) => !this.celulas[i].firme).pop(); ev.push({ t: 'erro', id: a.id }); }
      if (!this.completa && this.palavras.every((p) => p.pronta)) { this.completa = true; ev.push({ t: 'fim' }); }
      return ev;
    }
    /* Resposta certa na torre: acende a casa ligada nas outras perguntas. */
    liberar(p) {
      const lib = [];
      p.cel.forEach((i) => { const n = this.celulas[i].liga; if (!n) return;
        this.ligas[n - 1].forEach((j) => { const c = this.celulas[j]; if (j !== i && !c.firme) { c.firme = true; c.rasc = ''; lib.push(j); } }); });
      return lib;
    }
    vagas(p) { return (p || this.atual()).cel.filter((i) => !this.celulas[i].firme); }
    /* Dica 1: sorteia uma letra. Dica 2: o jogador indica a célula. */
    revelar(cel) {
      const v = this.vagas(); if (!v.length) return null;
      let i = cel;
      if (i === undefined) i = v[Math.floor(Math.random() * v.length)];
      if (!v.includes(i)) return null;
      const c = this.celulas[i]; c.firme = true; c.rasc = ''; this.dicas++;
      const ev = [{ t: 'letra', cel: i }].concat(this.conferir(false));
      this.cursor = this.primeiraVaga();
      return ev;
    }
    resolver() {
      const p = this.atual(); if (p.pronta) return null;
      p.cel.forEach((i) => { this.celulas[i].firme = true; this.celulas[i].rasc = ''; }); this.dicas++;
      return this.conferir(false);
    }
    abrirExtra() { const p = this.atual(); if (p.secreta || p.pronta || this.extras[p.id] || this.nivel === 3) return false; this.extras[p.id] = 1; this.dicas++; return true; }

    salvar() {
      const f = [], r = {};
      this.celulas.forEach((c, i) => { if (c.firme) f.push(i); else if (c.rasc) r[i] = c.rasc; });
      return { f, r, x: Object.keys(this.extras), h: this.dicas, e: this.erros, a: this.antecipada ? 1 : 0, s: this.sel, u: this.cursor, n: this.nivel, m: this.menor };
    }
    restaurar(s) {
      (s.f || []).forEach((i) => { if (this.celulas[i]) this.celulas[i].firme = true; });
      Object.keys(s.r || {}).forEach((i) => { const c = this.celulas[i]; if (c && !c.firme) c.rasc = s.r[i]; });
      (s.x || []).forEach((id) => { this.extras[id] = 1; });
      this.dicas = s.h || 0; this.erros = s.e || 0;
      this.todas().forEach((p) => { p.pronta = p.cel.every((i) => this.celulas[i].firme); });
      this.antecipada = !!s.a; this.completa = this.palavras.every((p) => p.pronta);
    }
    progresso() { return { prontas: this.palavras.filter((p) => p.pronta).length, total: this.palavras.length }; }
  }
  CL.Tabuleiro = Tabuleiro;
})(globalThis.CL = globalThis.CL || {});
