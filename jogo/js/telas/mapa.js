/* Mapa: uma trilha por mundo, com 5 capítulos de 5 fases. */
(function (CL) {
  'use strict';
  const U = CL.ui, A = CL.arte, t = CL.t;
  let mundo = null;
  const X = [22, 50, 78, 62, 32], PASSO = 78, TOPO = 104;
  const fases = (n) => (n === 1 ? t('fase1') : t('faseN', { n }));
  function abrirFase(id, n) {
    const J = CL.jogador;
    if (J.feita(id) && !J.d.partidas[id]) U.confirmar({ titulo: t('rejogar'), texto: t('rejogarSobre', { t: t('fase', { n }), n: t('nomesNivel')[(J.d.fases[id].n || 1) - 1].toLowerCase() }), sim: t('rejogarSim'), acao: () => U.ir('jogo', { id }) });
    else U.ir('jogo', { id });
  }
  U.telas.mapa = {
    cena(d) {
      const M = CL.conteudo.mundos;
      if (d.mundo !== undefined) mundo = d.mundo;
      if (mundo === null || d.id) { const p = CL.conteudo.achar(d.id || CL.jogador.faseContinuar()); mundo = p ? p.i : 0; }
      return M[mundo].cena;
    },
    montar(r) {
      const J = CL.jogador, M = CL.conteudo.mundos, m = M[mundo], aberto = J.mundoAberto(mundo), prox = J.faseContinuar();
      /* Com mais de 3 mundos, a aba mostra só a primeira palavra do nome; o nome inteiro fica na faixa do mundo. */
      const curto = (x) => (M.length > 3 ? x.nome.split(' ')[0] : x.nome);
      const abas = M.map((x, i) => `<button role="tab" aria-selected="${i === mundo}" aria-label="${U.esc(x.nome)}" data-m="${i}">${J.mundoAberto(i) ? `<b>${i + 1}</b>` : A.icone('cadeado')}<span>${U.esc(curto(x))}</span><i><u style="width:${100 * J.feitasNoMundo(x) / CL.conteudo.fasesDoMundo(x)}%"></u></i></button>`).join('');
      let n = 0;
      const caps = m.capitulos.map((c, j) => {
        const ab = J.capituloAberto(mundo, j), feitas = J.feitasNoCapitulo(c), H = TOPO + PASSO * 5, inv = j % 2;
        const pts = c.fases.map((f, k) => [inv ? 100 - X[k] : X[k], TOPO + 20 + k * PASSO]);
        const cheio = [[50, 60], ...pts, [50, H + 60]];
        const d = cheio.map(([x, y], i) => i ? `C${cheio[i - 1][0]} ${y - PASSO * .45} ${x} ${cheio[i - 1][1] + PASSO * .45} ${x} ${y}` : `M${x} ${y}`).join('');
        const falta = j ? CL.config.fasesParaCapitulo - J.feitasNoCapitulo(m.capitulos[j - 1]) : 0;
        return `<section class="cap ${ab ? '' : 'fechado'}" style="height:${H}px"><svg class="trilha" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/><path class="risca" d="${d}"/></svg>
          <div class="placa"><h2>${U.esc(c.nome)}</h2><p>${ab ? t('progressoGeral', { a: feitas, b: c.fases.length }) : A.icone('cadeado') + (aberto ? (falta === 1 ? t('fechadoCap1') : t('fechadoCap', { n: falta })) : t('capitulo', { n: j + 1 }))}</p></div>
          ${c.fases.map((f, k) => {
            n++; const feita = J.feita(f.id), meio = !!J.d.partidas[f.id], [x, y] = pts[k];
            return `<button class="no ${feita ? 'feita' : ''} ${f.id === prox ? 'agora' : ''} ${meio ? 'meio' : ''}" style="left:${x}%;top:${y}px" data-f="${f.id}" data-q="${n}" ${ab ? '' : 'disabled'} aria-label="${t('fase', { n })}">${f.id === prox ? A.lume() : ''}<b>${ab ? n : A.icone('cadeado')}</b>${feita ? `<i>${A.icone('certo')}</i><em aria-label="${t('nomesNivel')[(J.d.fases[f.id].n || 1) - 1]}">${[1, 2, 3].map((q) => `<u class="${q <= (J.d.fases[f.id].n || 1) ? 'on' : ''}"></u>`).join('')}</em>` : ''}</button>`;
          }).join('')}
          ${[0, 1, 2].map((q) => `<div class="enf" style="left:${(q + inv) % 2 ? 6 : 82}%;top:${TOPO + 40 + q * 130 + (inv ? 40 : 0)}px">${A.enfeite(m.cena, q + j)}</div>`).join('')}</section>`;
      }).join('');
      const ant = M[mundo - 1], falta = ant ? CL.config.fasesParaMundo - J.feitasNoMundo(ant) : 0;
      r.innerHTML = `${U.topo(t('mapa'), t('progressoGeral', { a: J.feitasTotal(), b: CL.conteudo.ordem.length }))}
        <nav class="abas${M.length > 3 ? ' muitas' : ''}" role="tablist">${abas}</nav>
        <main class="mundo"><div class="faixa">${A.cena(m.cena)}<div><h1>${U.esc(m.nome)}</h1><p>${U.esc(m.sobre)}</p></div></div>
        <button class="nivel" id="nv"><span>${t('nivel')}</span><b>${t('nomesNivel')[J.d.cfg.nivel - 1]}</b>${A.icone('dir')}</button>
        ${aberto ? '' : `<div class="trava">${A.icone('cadeado')}<b>${U.esc(t('fechadoMundo', { n: fases(falta), m: ant.nome }))}</b></div>`}${caps}<div class="fim-mapa"></div></main>`;
      U.$('#nv', r).onclick = () => CL.escolherNivel(J.d.cfg.nivel, () => U.ir('mapa', { mundo }));
      r.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => { CL.som.tocar('selecionar'); U.ir('mapa', { mundo: +b.dataset.m }); }; });
      r.querySelectorAll('[data-f]').forEach((b) => { b.onclick = () => { CL.som.tocar('selecionar'); abrirFase(b.dataset.f, b.dataset.q); }; });
      const alvo = U.$('.no.agora', r), cx = U.$('.mundo', r);
      if (alvo && (alvo.closest('.cap').previousElementSibling.classList.contains('cap') || alvo.offsetTop > 260)) cx.scrollTop = alvo.closest('.cap').offsetTop + alvo.offsetTop - cx.clientHeight * .45;
    }
  };
})(globalThis.CL = globalThis.CL || {});
