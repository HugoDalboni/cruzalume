/* Salvamento local com proteção contra encerramento inesperado.
   São duas gavetas (A e B) usadas em rodízio, cada uma com número de série e soma de verificação.
   Se o app morrer no meio de uma gravação, a gaveta anterior continua íntegra.
   No Android grava pela ponte nativa (SharedPreferences.commit, síncrono); no navegador, em localStorage. */
(function (CL) {
  'use strict';
  const PREFIXO = 'cruzalume.';
  function discoPadrao() {
    const n = globalThis.CruzalumeNativo;
    if (n && n.ler) return { ler: (k) => n.ler(PREFIXO + k) || null, gravar: (k, v) => n.gravar(PREFIXO + k, v) };
    return {
      ler: (k) => { try { return localStorage.getItem(PREFIXO + k); } catch (e) { return null; } },
      gravar: (k, v) => { try { localStorage.setItem(PREFIXO + k, v); return true; } catch (e) { return false; } }
    };
  }
  class Cofre {
    constructor(disco) { this.disco = disco || discoPadrao(); this.serie = 0; this.falhou = false; }
    abrir(txt) {
      try { const g = JSON.parse(txt); return g && CL.gerador.hash(g.d) === g.h ? { n: g.n, dados: JSON.parse(g.d) } : null; } catch (e) { return null; }
    }
    carregar() {
      const v = ['A', 'B'].map((g) => this.abrir(this.disco.ler(g))).filter(Boolean).sort((a, b) => b.n - a.n);
      if (!v.length) return null;
      this.serie = v[0].n; return v[0].dados;
    }
    gravar(dados) {
      const d = JSON.stringify(dados), n = this.serie + 1;
      const ok = this.disco.gravar(n % 2 ? 'A' : 'B', JSON.stringify({ n, h: CL.gerador.hash(d), d }));
      if (ok !== false) this.serie = n;
      this.falhou = ok === false; return !this.falhou;
    }
  }
  CL.Cofre = Cofre;
})(globalThis.CL = globalThis.CL || {});
