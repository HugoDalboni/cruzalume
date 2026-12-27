/* Desafio diário, prêmios e ajustes. */
(function (CL) {
  'use strict';
  const U = CL.ui, A = CL.arte, t = CL.t, C = CL.config;
  const dataCurta = (k) => { const [, m, d] = k.split('-'); return d + '/' + m; };

  U.telas.diario = {
    cena: () => 'oficina',
    montar(r) {
      const J = CL.jogador, h = J.hoje(), feito = J.d.diarios[h], f = J.faseDiaria(h), meio = J.d.partidas['d' + h];
      const dias = Array.from({ length: 14 }, (_, i) => CL.datas.diaMais(h, i - 13));
      const passados = dias.filter((k) => J.d.diarios[k]).reverse();
      r.innerHTML = `${U.topo(t('diario'))}<main class="rolar"><section class="bloco destaque"><span>${t('diarioTema')}, ${dataCurta(h)}</span><h1>${U.esc(f.titulo)}</h1><p>${feito ? t('diarioConcluido') : t('diarioSobre')}</p>
        ${feito ? `<div class="fichas parado">${[...feito.s].map((x) => `<i>${x}</i>`).join('')}</div>` : `<button class="bt grande" id="jogarD"><b>${meio ? t('diarioContinuar') : t('diarioJogar')}</b><span>${t('diarioChamada', { n: C.premios.diario[J.d.cfg.nivel - 1] })}</span></button>`}</section>
        <section class="bloco"><h2>${t('diarioHistorico')}</h2><div class="dias">${dias.map((k) => `<i class="${J.d.diarios[k] ? 'on' : ''} ${k === h ? 'hoje' : ''}" aria-label="${dataCurta(k)}${J.d.diarios[k] ? ', ' + t('diarioFeito') : ''}"><b>${+k.slice(8)}</b>${J.d.diarios[k] ? A.icone('certo') : ''}</i>`).join('')}</div>
        ${passados.length ? `<ul class="linhas">${passados.map((k) => `<li><span>${dataCurta(k)}, ${U.esc(J.d.diarios[k].tema)}</span><b>${U.esc(J.d.diarios[k].s)}</b></li>`).join('')}</ul>` : ''}</section></main>`;
      const b = U.$('#jogarD'); if (b) b.onclick = () => { CL.som.tocar('selecionar'); U.ir('jogo', { diario: h }); };
    }
  };

  U.telas.premios = {
    montar(r) {
      const J = CL.jogador, d = J.d, seq = J.sequenciaAtual(), P = C.premios, hojeFeito = !!d.dias[J.hoje()];
      const base = seq ? Math.floor((hojeFeito ? seq - 1 : seq) / 7) * 7 : 0;
      const ln = (a, b, m) => `<li><span>${U.esc(a)}</span><b>${m ? A.moeda() : ''}${b}</b></li>`;
      const est = { fases: J.feitasTotal(), palavras: d.est.palavras, secretasAntes: d.est.secretasAntes, semDicas: d.est.semDicas, dicas: d.est.dicas, melhor: d.seq.melhor };
      r.innerHTML = `${U.topo(t('premios'))}<main class="rolar"><section class="bloco destaque"><span>${t('sequencia')}</span><h1>${seq === 0 ? t('sequencia0') : seq === 1 ? t('sequencia1') : t('sequenciaN', { n: seq })}</h1>
        <div class="semana">${P.sequencia.map((n, i) => { const k = base + i + 1, on = k <= seq; return `<i class="${on ? 'on' : ''}"><small>${t('diaN', { n: k })}</small>${on ? A.icone('certo') : A.moeda()}<b>${n}</b></i>`; }).join('')}</div></section>
        <section class="bloco"><h2>${t('presentes')}</h2><p>${t('presentesSobre', { n: C.presentes.cada })}</p><p class="falta-presente">${A.presente()}${J.faltaPresente() === 1 ? t('presenteFalta1') : t('presenteFalta', { n: J.faltaPresente() })}</p>
          <ul class="linhas">${Object.keys(d.gratis).map((k) => `<li><span>${t('presenteItens.' + k, { n: '' }).replace(/^\s*×\s*/, '')}</span><b>${d.gratis[k]}</b></li>`).join('')}</ul></section>
        <section class="bloco"><h2>${t('numeros')}</h2><div class="nums">${Object.keys(est).map((k) => `<div><b>${est[k]}</b><span>${t('est.' + k)}</span></div>`).join('')}</div></section>
        <section class="bloco"><h2>${t('historico')}</h2>${d.historico.length ? `<ul class="linhas">${d.historico.slice(0, 12).map((x) => ln(t('motivo.' + x.m) + ', ' + dataCurta(CL.datas.dia(new Date(x.q))), '+' + x.n, 1)).join('')}</ul>` : `<p>${t('historicoVazio')}</p>`}</section>
        <section class="bloco"><h2>${t('comoGanhar')}</h2><ul class="linhas">${['fase', 'secreta', 'secretaAntes', 'semDicas', 'capitulo', 'mundo', 'diario', 'semanal', 'missao', 'bau'].map((k) => ln(t('motivo.' + k), Array.isArray(P[k]) ? P[k].join(' / ') : P[k], 1)).join('')}</ul></section>
        <section class="bloco"><h2>${t('precos')}</h2><ul class="linhas">${[['dExtra', 'extra'], ['dLetra', 'letra'], ['dEscolher', 'escolher'], ['dResolver', 'resolver']].map(([a, b]) => ln(t(a), C.pesoDica.map((x) => x * C.custos[b]).filter((x, i, v) => v.indexOf(x) === i).join(' / '), 1)).join('')}</ul></section></main>`;
    }
  };

  const texto = (titulo, ps) => U.folha(`<h2>${titulo}</h2>${ps.map((x) => `<p>${U.esc(x)}</p>`).join('')}<button class="bt" data-fechar>${t('fechar')}</button>`);
  CL.mostrarAjuda = () => U.folha(`${A.lume('mini')}<h2>${t('comoJogar')}</h2><ul class="ajuda">${t('ajuda').map(([a, b]) => `<li><b>${U.esc(a)}</b><span>${U.esc(b)}</span></li>`).join('')}</ul><button class="bt" data-fechar>${t('entendi')}</button>`);

  /* Escolha de dificuldade: vale para as próximas partidas; quem chama decide sobre a atual. */
  CL.escolherNivel = function (atual, pronto, nota) {
    const p = U.folha(`<h2>${t('nivelTitulo')}</h2><p>${nota || t('nivelAjuda')}</p><div class="niveis">${[1, 2, 3].map((n) => `<button class="op-nivel ${n === atual ? 'on' : ''}" data-n="${n}" aria-pressed="${n === atual}"><span class="pinos">${[1, 2, 3].map((q) => `<u class="${q <= n ? 'on' : ''}"></u>`).join('')}</span><span><b>${t('nomesNivel')[n - 1]}</b><small>${t('sobreNivel')[n - 1]}</small></span><strong>${A.moeda()}${C.premios.fase[n - 1]}</strong></button>`).join('')}</div>`, () => pronto(atual));
    p.querySelectorAll('[data-n]').forEach((b) => { b.onclick = () => { const n = +b.dataset.n; CL.jogador.d.cfg.nivel = n; CL.jogador.d.visto.nivel = 1; CL.jogador.salvar(); CL.som.tocar('selecionar'); U.fecharFolha(true); pronto(n); }; });
  };

  U.telas.ajustes = {
    montar(r) {
      const cfg = CL.jogador.d.cfg;
      const chave = (k, n) => `<button class="item" role="switch" aria-checked="${cfg[k]}" data-c="${k}"><b>${t(n)}</b><span class="chave"><small>${cfg[k] ? t('ligado') : t('desligado')}</small><i></i></span></button>`;
      const acao = (id, n) => `<button class="item" id="${id}"><b>${t(n)}</b>${A.icone('dir')}</button>`;
      r.innerHTML = `${U.topo(t('ajustes'))}<main class="rolar"><section class="bloco lista">${chave('som', 'som')}${chave('musica', 'musica')}${chave('vibra', 'vibracao')}
        <label class="item"><b>${t('idioma')}</b><select id="idioma">${Object.keys(CL.idiomas).map((k) => `<option value="${k}" ${k === cfg.idioma ? 'selected' : ''}>${CL.idiomas[k].nomeIdioma}</option>`).join('')}</select></label></section>
        <section class="bloco lista"><button class="item" id="nv"><b>${t('nivel')}</b><span class="chave">${t('nomesNivel')[cfg.nivel - 1]}${A.icone('dir')}</span></button>${acao('aj', 'comoJogar')}${CL.atualizacao && CL.atualizacao.disponivel() ? acao('atu', 'atuProcurar') : ''}${acao('cr', 'creditos')}${acao('pv', 'privacidade')}</section>
        <section class="bloco lista">${acao('ap', 'apagarTudo')}</section><p class="rodape">${t('versao', { v: C.versao })}. ${t('maisIdiomas')}</p></main>`;
      r.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { const k = b.dataset.c; cfg[k] = !cfg[k]; CL.jogador.salvar(); b.setAttribute('aria-checked', cfg[k]); U.$('small', b).textContent = cfg[k] ? t('ligado') : t('desligado'); CL.som.musica(); if (k === 'som') CL.som.tocar('palavra'); if (k === 'vibra') CL.som.vibrar(40); }; });
      U.$('#idioma').onchange = (e) => { cfg.idioma = e.target.value; CL.definirIdioma(cfg.idioma); CL.jogador.salvar(); U.ir('ajustes'); };
      U.$('#nv').onclick = () => CL.escolherNivel(cfg.nivel, () => U.ir('ajustes'));
      U.$('#aj').onclick = CL.mostrarAjuda;
      if (U.$('#atu')) U.$('#atu').onclick = () => CL.atualizacao.procurar(true);
      U.$('#cr').onclick = () => texto(t('creditos'), t('textoCreditos'));
      U.$('#pv').onclick = () => texto(t('privacidade'), t('textoPrivacidade'));
      U.$('#ap').onclick = () => U.confirmar({ titulo: t('apagarPergunta'), texto: t('apagarSobre'), sim: t('apagarSim'), perigo: true, acao: () => { CL.jogador.apagarTudo(); U.ir('inicio'); U.avisar(t('apagado')); } });
    }
  };
})(globalThis.CL = globalThis.CL || {});
