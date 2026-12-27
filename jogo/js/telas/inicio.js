(function (CL) {
  'use strict';
  const U = CL.ui, A = CL.arte, t = CL.t;
  const cenaAtual = () => { const p = CL.conteudo.achar(CL.jogador.faseContinuar()); return p ? p.mundo.cena : 'floresta'; };
  U.telas.inicio = {
    cena: cenaAtual,
    montar(r) {
      const J = CL.jogador, id = J.faseContinuar(), p = id && CL.conteudo.achar(id), novo = !J.feitasTotal() && !Object.keys(J.d.partidas).length;
      const n = p ? CL.conteudo.ordem.filter((x) => x.startsWith(p.mundo.id + 'c')).indexOf(id) + 1 : 0, feito = J.diarioFeito(), sem = J.estadoSemana();
      r.innerHTML = `${A.cena(cenaAtual())}
      <header class="topo"><button class="redondo" data-ir="ajustes" aria-label="${t('ajustes')}">${A.icone('ajustes')}</button><button class="redondo" data-ir="premios" aria-label="${t('premios')}">${A.icone('trofeu')}</button><div class="topo-t"></div>${U.saldo()}</header>
      <div class="capa">${A.logo()}${A.lume('voa')}</div>
      <main class="menu">
        <button class="bt grande" id="cont" ${p ? '' : 'data-ir="mapa"'}><b>${novo ? t('jogar') : p ? t('continuar') : t('jogar')}</b><span>${novo ? t('primeiraFase') : p ? t('fase', { n }) : t('tudoFeito')}</span></button>
        <button class="bt claro larga" data-ir="mapa">${A.icone('mapa')}<b>${novo ? t('mapa') : t('jogar')}</b><span>${t('escolherFase')}</span></button>
        <div class="par">
          <button class="bt claro alto" data-ir="diario">${A.icone(feito ? 'certo' : 'dia')}<b>${t('diario')}</b><span>${feito ? t('diarioFeito') : t('diarioChamada', { n: CL.config.premios.diario[J.d.cfg.nivel - 1] })}</span></button>
          <button class="bt claro alto" data-ir="semana">${A.icone(sem.bau ? 'certo' : 'semana')}<b>${t('semana')}</b><span>${sem.bau ? t('bauTitulo') : t('semanaChamada', { a: sem.prontas, b: sem.total })}</span></button>
        </div>
      </main>`;
      if (J.d.campanhaNova) { J.d.campanhaNova = false; J.salvar(); U.folha(`${A.lume('mini')}<h2>${t('novaTitulo')}</h2>${t('novaTexto').map((x) => `<p>${x}</p>`).join('')}<button class="bt" data-fechar>${t('entendi')}</button>`); }
      if (p) U.$('#cont').onclick = () => U.ir('jogo', { id });
    }
  };
})(globalThis.CL = globalThis.CL || {});
