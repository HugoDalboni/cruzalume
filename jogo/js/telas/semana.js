/* Desafios da semana: torre especial, missões e baú. Tudo montado no aparelho, sem internet. */
(function (CL) {
  'use strict';
  const U = CL.ui, A = CL.arte, t = CL.t, C = CL.config;
  const dataCurta = (k) => { const [, m, d] = k.split('-'); return d + '/' + m; };
  const nDias = (a, b) => { const [x, y, z] = a.split('-').map(Number), [p, q, r] = b.split('-').map(Number); return Math.round((Date.UTC(p, q - 1, r) - Date.UTC(x, y - 1, z)) / 864e5); };

  U.telas.semana = {
    cena: () => 'ceu',
    montar(r) {
      const J = CL.jogador, pago = J.conferirSemana(), e = J.estadoSemana(), h = J.hoje(), nv = J.d.cfg.nivel;
      const feita = J.d.semanas[e.k], meio = J.d.partidas['s' + e.k], resta = nDias(h, e.fim);
      const torre = feita
        ? `<p>${t('semanaTorreFeita')}</p><div class="fichas parado">${[...feita.s].map((x) => `<i>${x}</i>`).join('')}</div>`
        : `<p>${t('semanaTorreSobre')}</p><button class="bt grande" id="jogarS"><b>${meio ? t('semanaContinuar') : t('semanaJogar')}</b><span>${t('semanaVale', { n: C.premios.semanal[nv - 1] })}</span></button>`;
      const missoes = e.missoes.map((m) => `<li class="${m.pronta ? 'ok' : ''}"><div><b>${U.esc(t('missaoTexto.' + m.id, { n: m.meta }))}</b><i class="barra" role="progressbar" aria-valuemin="0" aria-valuemax="${m.meta}" aria-valuenow="${m.feito}"><u style="width:${100 * m.feito / m.meta}%"></u></i><small>${m.feito} / ${m.meta}</small></div><strong>${m.pronta ? A.icone('certo') : A.moeda() + '+' + C.premios.missao}</strong></li>`).join('');
      r.innerHTML = `${U.topo(t('semana'), t('semanaPeriodo', { a: dataCurta(e.k), b: dataCurta(e.fim) }))}<main class="rolar">
        <section class="bloco destaque semanal"><span>${resta ? t('semanaFimN', { n: resta + 1 }) : t('semanaFimHoje')}</span><h1>${t('semanaTorre')}</h1>${torre}</section>
        <section class="bloco"><h2>${t('missoesTitulo')}</h2><p>${t('missoesSobre', { n: C.premios.missao })}</p><ul class="missoes">${missoes}</ul></section>
        <section class="bloco bau ${e.bau ? 'aberto' : ''}">${A.presente()}<div><h2>${t('bauTitulo')}</h2><p>${e.bau ? t('bauAberto') : t('bauSobre', { n: e.missoes.length, m: C.premios.bau })}</p>
          ${e.bau ? '' : `<i class="barra"><u style="width:${100 * e.prontas / e.total}%"></u></i><small>${t('bauFalta', { a: e.prontas, b: e.total })}</small>`}</div></section></main>`;
      const b = U.$('#jogarS'); if (b) b.onclick = () => { CL.som.tocar('selecionar'); U.ir('jogo', { semanal: e.k }); };
      /* Missão cumprida fora de uma torre (por exemplo, respostas acertadas numa fase deixada pela metade). */
      if (pago.itens.length) { U.atualizarSaldo(); CL.som.tocar('moeda'); U.avisar(pago.bau ? t('bauGanhou') : t('motivo.missao') + ' +' + pago.itens.reduce((s, x) => s + x.n, 0), 'bom'); }
    }
  };
})(globalThis.CL = globalThis.CL || {});
