(function (CL) {
  'use strict';
  const U = CL.ui, A = CL.arte, t = CL.t;
  let destino = null, rel = null, rel2 = null;
  U.telas.vitoria = {
    cena: (d) => d.cena,
    montar(r, d) {
      const { fase, res } = d, prox = fase.diario || fase.semanal ? null : CL.jogador.proxima(fase.id);
      destino = fase.diario ? () => U.ir('inicio') : fase.semanal ? () => U.ir('semana') : () => U.ir('mapa', { id: prox || fase.id });
      const nomes = res.abertos.map((id) => { const m = CL.conteudo.mundos.find((x) => x.id === id); if (m) return t('abriuMundo', { n: m.nome }); const c = CL.conteudo.mundos.flatMap((x) => x.capitulos).find((x) => x.id === id); return t('abriuCapitulo', { n: c.nome }); });
      const pr = res.presente, itensP = pr ? Object.keys(pr.itens).map((k) => t('presenteItens.' + k, { n: pr.itens[k] })) : [];
      const blocoPresente = pr ? `<div class="caixa-presente" style="--at:1.1s">${A.presente()}<div><b>${t('presenteTitulo')}</b><span>${t('presenteSobre')}</span>${itensP.map((x) => `<span class="it">${U.esc(x)}</span>`).join('')}</div></div>`
        : res.falta ? `<p class="falta-presente">${A.presente()}${res.falta === 1 ? t('presenteFalta1') : t('presenteFalta', { n: res.falta })}</p>` : '';
      const bau = res.bau ? `<div class="caixa-presente" style="--at:1.3s">${A.presente()}<div><b>${t('bauGanhou')}</b><span>${t('bauItens')}</span>${Object.keys(res.bau.itens).map((k) => `<span class="it">${U.esc(t('presenteItens.' + k, { n: res.bau.itens[k] }))}</span>`).join('')}</div></div>` : '';
      const novoMundo = res.abertos.some((id) => CL.conteudo.mundos.some((m) => m.id === id));
      r.innerHTML = `${A.cena(d.cena)}<div class="lanternas" aria-hidden="true">${[8, 22, 38, 60, 76, 90].map((x, i) => `<i style="left:${x}%;--at:${i * .5}s"></i>`).join('')}</div>
        <main class="festa">${A.lume('feliz')}<div class="cartao"><h1>${t('vitoria')}</h1><p class="sub">${U.esc(d.nome)}</p>
        <p class="rot">${t('secreta')}</p><div class="fichas">${[...fase.secreta.r].map((x, i) => `<i style="--at:${.3 + i * .09}s">${x}</i>`).join('')}</div>
        <dl class="ganhos"><div><dt>${t('palavrasAchadas')}</dt><dd>${d.palavras}</dd></div>${res.itens.map((x) => `<div><dt>${t('motivo.' + x.m)}</dt><dd>+${x.n}</dd></div>`).join('')}</dl>
        ${res.total ? `<div class="total"><span>${t('recebidas')}</span><b>${A.moeda()}<u id="conta">0</u></b></div>` : `<p class="nota">${t('semPremio')}</p>`}
        ${nomes.filter((_, i) => !novoMundo || res.abertos[i].length === 2).map((x) => `<p class="abriu">${A.estrela()}${U.esc(x)}</p>`).join('')}${blocoPresente}${bau}</div>
        <div class="acoes">${prox ? `<button class="bt grande" id="prox"><b>${t('proximaFase')}</b></button>` : ''}<button class="bt claro" id="sair">${fase.diario ? t('inicio') : fase.semanal ? t('verSemana') : t('verMapa')}</button></div></main>`;
      if (prox) U.$('#prox').onclick = () => { CL.som.tocar('selecionar'); U.ir('jogo', { id: prox }); };
      U.$('#sair').onclick = () => { CL.som.tocar('selecionar'); destino(); };
      CL.som.tocar('vitoria'); CL.som.vibrar([40, 60, 40, 60, 90]);
      if (pr || res.bau) rel2 = setTimeout(() => { CL.som.tocar('presente'); CL.som.vibrar([20, 40, 20]); }, 1150);
      const c = U.$('#conta');
      if (c) { let v = 0; const p = Math.max(1, Math.round(res.total / 18)); rel = setInterval(() => { v = Math.min(res.total, v + p); c.textContent = v; if (v >= res.total) { clearInterval(rel); CL.som.tocar('moeda'); } }, 45); }
    },
    sair() { clearInterval(rel); clearTimeout(rel2); },
    voltar() { destino(); }
  };
})(globalThis.CL = globalThis.CL || {});
