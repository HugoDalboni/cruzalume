/* Tela da partida: desenha o Tabuleiro e repassa toques e teclas para ele. */
(function (CL) {
  'use strict';
  const U = CL.ui, A = CL.arte, t = CL.t;
  let tab = null, r = null, el = [], escolhendo = false, info = null, obs = null, travado = false, ultimaCerta = 0;
  const J = () => CL.jogador;

  function abrir(d) {
    if (d.diario) { const fase = CL.jogador.faseDiaria(d.diario); return { fase, nome: t('diario'), rotulo: fase.titulo, cena: 'oficina' }; }
    const p = CL.conteudo.achar(d.id), n = CL.conteudo.ordem.filter((x) => x.startsWith(p.mundo.id + 'c')).indexOf(d.id) + 1;
    return { fase: p.fase, nome: p.mundo.nome, rotulo: t('fase', { n }) + ', ' + p.capitulo.nome, cena: p.mundo.cena };
  }
  const LINHAS = ['QWERTYUIOP', 'ASDFGHJKL', '´ZXCVBNM<'];
  const tecla = (k) => k === '<' ? `<button class="tc fn" data-k="<" aria-label="${t('apagar')}">${A.icone('apagar')}</button>` : k === '´' ? `<button class="tc fn" data-k="´" aria-label="${t('acento')}">Á</button>` : `<button class="tc" data-k="${k}">${k}</button>`;

  U.telas.jogo = {
    cena(d) { info = abrir(d); return info.cena; },
    montar(raiz) {
      r = raiz; escolhendo = false; travado = false;
      const f = info.fase; tab = new CL.Tabuleiro(f, J().d.partidas[f.id], J().d.cfg.nivel);
      let casas = '';
      for (let l = 0; l < f.alt; l++) for (let c = 0; c < f.larg; c++) {
        const i = tab.mapa[l + ',' + c];
        casas += i === undefined ? '<i class="bloq"></i>' : `<button class="casa" data-i="${i}">${tab.celulas[i].num ? `<small>${tab.celulas[i].num}</small>` : ''}<b></b>${tab.celulas[i].ordem ? `<em>${tab.celulas[i].ordem}</em>` : ''}</button>`;
      }
      r.innerHTML = `${U.topo(info.nome, info.rotulo)}
        <div class="lampadas" role="img">${tab.palavras.map((p) => `<i data-p="${p.id}"></i>`).join('')}</div>
        <button class="secreta" data-sec><span>${A.estrela()}${t('secreta')}</span><div>${tab.secreta.cel.map((i, k) => `<i data-s="${k}"></i>`).join('')}</div></button>
        <div class="palco"><div class="grade" style="grid-template-columns:repeat(${f.larg},minmax(0,1fr));grid-template-rows:repeat(${f.alt},minmax(0,1fr))">${casas}</div></div>
        <section class="pista"><button class="seta" data-passo="-1" aria-label="${t('pistaAnterior')}">${A.icone('esq')}</button><div id="pista" aria-live="polite"></div><button class="seta" data-passo="1" aria-label="${t('proximaPista')}">${A.icone('dir')}</button><button class="bt-dica" id="dica">${A.icone('lampada')}<span>${t('dica')}</span></button></section>
        <div class="teclado">${LINHAS.map((x) => `<div>${[...x].map(tecla).join('')}</div>`).join('')}</div>`;
      el = []; r.querySelectorAll('[data-i]').forEach((b) => { el[+b.dataset.i] = b; b.onclick = () => tocarCasa(+b.dataset.i); });
      U.$('[data-sec]', r).onclick = () => { if (bloqueado()) return; cancelarEscolha(); tab.selecionar('secreta'); CL.som.tocar('selecionar'); guardar(); pintar(); };
      r.querySelectorAll('[data-passo]').forEach((b) => { b.onclick = () => { if (bloqueado()) return; cancelarEscolha(); tab.vizinha(+b.dataset.passo); CL.som.tocar('selecionar'); guardar(); pintar(); }; });
      U.$('.teclado', r).addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-k]'); if (!b) return; e.preventDefault(); b.classList.add('ap'); setTimeout(() => b.classList.remove('ap'), 110); apertar(b.dataset.k); });
      U.$('.teclado', r).addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b && e.detail === 0) apertar(b.dataset.k); });   // leitor de tela e teclado físico
      U.$('#dica').onclick = menuDicas;
      medir(); obs = new ResizeObserver(medir); obs.observe(U.$('.palco', r));
      document.addEventListener('keydown', fisico);
      pintar(); J().guardarPartida(tab);
      const v = J().d.visto, ajuda = () => { if (!v.ajuda) { v.ajuda = 1; J().salvar(); CL.mostrarAjuda(); } };
      if (!v.nivel) { v.nivel = 1; J().salvar(); trocarNivel(ajuda); } else ajuda();
    },
    sair() { if (obs) obs.disconnect(); document.removeEventListener('keydown', fisico); if (tab && !tab.completa) J().guardarPartida(tab); tab = null; },
    voltar() { if (escolhendo) { cancelarEscolha(true); return; } if (info.fase.diario) U.ir('diario'); else U.ir('mapa', { id: info.fase.id }); }
  };

  function medir() {
    const p = U.$('.palco', r), g = U.$('.grade', r); if (!p || !g) return;
    const f = info.fase, lado = Math.floor(Math.min((p.clientWidth - 12) / f.larg, (p.clientHeight - 12) / f.alt, 52));
    g.style.width = lado * f.larg + 'px'; g.style.height = lado * f.alt + 'px'; g.style.setProperty('--lado', lado + 'px');
  }
  const bloqueado = () => travado || !tab;
  function guardar() { J().guardarPartida(tab); U.salvarOuAvisar(); }

  function pintar() {
    const a = tab.atual(), naSel = new Set(a.cel);
    tab.celulas.forEach((c, i) => {
      const b = el[i], pronta = c.donos.some((d) => tab.palavra(d).pronta);
      b.className = 'casa' + (naSel.has(i) ? ' sel' : '') + (i === tab.cursor && !a.pronta ? ' cur' : '') + (c.firme ? ' firme' : c.rasc ? ' rasc' : '') + (pronta ? ' pronta' : '') + (c.ordem ? ' sec' : '');
      const l = c.firme ? c.ch : c.rasc; b.children[c.num ? 1 : 0].textContent = l;
      b.setAttribute('aria-label', `${c.num ? c.num + ', ' : ''}${l || 'vazia'}${c.firme ? ', certa' : ''}${c.ordem ? ', secreta ' + c.ordem : ''}`);
    });
    const s = tab.secreta;
    r.querySelectorAll('[data-s]').forEach((e) => { const k = +e.dataset.s, c = tab.celulas[s.cel[k]]; e.textContent = c.firme ? tab.letraDe(s, k) : (a.secreta ? c.rasc : ''); e.className = (c.firme ? 'firme' : '') + (a.secreta && s.cel[k] === tab.cursor && !s.pronta ? ' cur' : ''); });
    U.$('[data-sec]', r).classList.toggle('ativa', !!a.secreta); U.$('[data-sec]', r).classList.toggle('pronta', s.pronta);
    const g = tab.progresso(), lp = U.$('.lampadas', r); lp.setAttribute('aria-label', `${g.prontas} / ${g.total}`);
    lp.querySelectorAll('i').forEach((e) => { e.className = tab.palavra(e.dataset.p).pronta ? 'on' : ''; });
    U.$('.pista', r).classList.toggle('mais', !!tab.extras[a.id]);
    const cab = a.secreta ? t('secreta') + ', ' + t('letras', { n: a.cel.length }) : `Nº ${a.num}, ${t('letras', { n: a.cel.length })}`;
    U.$('#pista').innerHTML = `<small>${a.secreta ? '' : `<u class="${a.d}" role="img" aria-label="${t(a.d === 'H' ? 'horizontal' : 'vertical')}"></u>`}<span>${U.esc(cab)}</span>${!a.secreta && tab.nivel < 3 && !info.fase.diario ? `<b class="assunto">${U.esc(a.cat)}</b>` : ''}${a.pronta ? A.icone('certo') : ''}</small><p>${U.esc(tab.pista(a))}</p>${tab.extras[a.id] ? `<p class="extra">${U.esc(tab.pistaExtra(a))}</p>` : ''}`;
    CL.ajustarPista();
  }

  /* Pista longa em tela estreita: diminui a letra em vez de cortar. */
  CL.ajustarPista = () => { const e = U.$('#pista'), c = e.parentNode; c.classList.remove('mini'); if (e.scrollHeight > c.clientHeight - 8) c.classList.add('mini'); };

  function tocarCasa(i) {
    if (bloqueado()) return;
    if (escolhendo) {
      if (!tab.vagas().includes(i)) { U.avisar(t('casaInvalida')); return; }
      escolhendo = false; r.classList.remove('escolhendo');
      comprar(J().custo('escolher', tab.nivel), () => tab.revelar(i)); return;
    }
    tab.tocar(i); CL.som.tocar('selecionar'); guardar(); pintar();
  }
  function apertar(k) {
    if (bloqueado() || !U.$('#folha').hidden) return;
    cancelarEscolha();
    if (tab.atual().pronta) { if (Date.now() - ultimaCerta > 900) U.avisar(t('jaPronta')); return; }
    if (k === '<') { tab.apagar(); CL.som.tocar('apagar'); guardar(); pintar(); return; }
    CL.som.tocar('tecla'); CL.som.vibrar(8);
    reagir(k === '´' ? tab.acentuar() : tab.digitar(k));
  }
  function fisico(e) {
    if (e.ctrlKey || e.altKey || e.metaKey || !tab || !U.$('#folha').hidden) return;
    if (e.key === 'Backspace') { e.preventDefault(); apertar('<'); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { if (!bloqueado()) { tab.vizinha(e.key === 'ArrowRight' ? 1 : -1); guardar(); pintar(); } }
    else if (e.key.length === 1 && CL.texto.ehLetra(e.key)) apertar(e.key);
  }

  function reagir(ev) {
    const pal = ev.filter((x) => x.t === 'palavra'), sec = ev.find((x) => x.t === 'secreta'), fim = ev.some((x) => x.t === 'fim');
    if (pal.length) J().registrarPalavra(pal.length);
    if (fim) travado = true;
    const id = tab.sel, seg = !fim && tab.atual().pronta; if (seg) ultimaCerta = Date.now();
    pintar();
    if (ev.some((x) => x.t === 'erro')) { CL.som.tocar('erro'); CL.som.vibrar([30, 40, 30]); U.avisar(t('errou'), 'ruim'); agitar(tab.atual(), 'treme'); }
    pal.concat(sec || []).forEach((x) => agitar(tab.palavra(x.id), 'acende'));
    if (sec && sec.antecipada) { CL.som.tocar('secreta'); CL.som.vibrar(40); U.avisar(t('secretaAntes'), 'bom'); }
    else if (pal.length) { CL.som.tocar('palavra'); CL.som.vibrar(25); if (!fim) U.avisar(t('acertou'), 'bom'); }
    else if (ev.some((x) => x.t === 'letra')) CL.som.tocar('letra');
    if (fim) { concluir(); return; }
    guardar();
    if (seg) setTimeout(() => { if (tab && tab.sel === id && tab.atual().pronta && !escolhendo) { tab.vizinha(1, true); guardar(); pintar(); } }, 700);
  }
  function agitar(p, cls) { p.cel.forEach((i, k) => { const e = el[i]; e.style.setProperty('--at', k * 45 + 'ms'); e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); }); }
  /* O prêmio é gravado antes da animação: fechar o app aqui não perde nada. */
  function concluir() {
    const feito = tab, fase = info.fase, res = J().concluir(feito); U.salvarOuAvisar();
    setTimeout(() => { if (U.atual().nome === 'jogo' && tab === feito) U.ir('vitoria', { fase, res, nome: info.rotulo, cena: info.cena, palavras: feito.palavras.length }); }, 1300);
  }

  /* Nada foi jogado ainda? Então a partida assume o nível novo por inteiro. */
  function trocarNivel(depois) {
    CL.escolherNivel(tab.nivel, (n) => {
      if (!tab) return;
      const virgem = !tab.dicas && !tab.celulas.some((c) => c.firme);
      tab.mudarNivel(n); if (virgem) tab.menor = n; guardar(); pintar(); if (depois) depois();
    }, tab.celulas.some((c) => c.firme) ? t('nivelMenor') : '');
  }

  /* ---------- dicas ---------- */
  function menuDicas() {
    if (bloqueado()) return; cancelarEscolha();
    const a = tab.atual(); if (a.pronta) { U.avisar(t('jaPronta')); return; }
    const preco = (k) => J().custo(k, tab.nivel), op = [['extra', tab.nivel === 1 ? 'dExtra' : 'dDireta', tab.nivel === 3 ? 'semExtraDificil' : a.secreta ? 'semExtraSecreta' : tab.extras[a.id] ? 'extraAberta' : ''], ['letra', 'dLetra'], ['escolher', 'dEscolher'], ['resolver', 'dResolver']];
    const p = U.folha(`<h2>${t('dicasTitulo')}</h2><p>${t('dicasPara')}. ${t('saldo', { n: J().d.moedas })}.</p><div class="lista">${op.map(([k, n, imp]) => {
      const falta = preco(k) - J().d.moedas, nao = imp || falta > 0;
      return `<button class="item" data-d="${k}" ${nao ? 'aria-disabled="true"' : ''}><span><b>${t(n)}</b><small>${imp ? t(imp) : t(n + 'Sobre')}</small></span><strong>${A.moeda()}${preco(k)}</strong></button>`;
    }).join('')}</div><button class="item linha" id="mudaN"><b>${t('mudarNivel', { n: t('nomesNivel')[tab.nivel - 1] })}</b>${A.icone('dir')}</button><button class="bt claro" data-fechar>${t('fechar')}</button>`);
    U.$('#mudaN', p).onclick = () => trocarNivel();
    p.querySelectorAll('[data-d]').forEach((b) => { b.onclick = () => {
      const k = b.dataset.d, o = op.find((x) => x[0] === k), custo = preco(k), s = J().d.moedas;
      if (o[2]) { U.avisar(t(o[2])); return; }
      if (s < custo) { U.avisar(t('semSaldo', { n: custo - s }), 'ruim'); return; }
      U.confirmar({ titulo: t('gastarPergunta', { d: t(o[1]) }), texto: t('gastarConta', { a: s, b: s - custo }), sim: t('gastar', { n: custo }), acao: () => usar(k) });
    }; });
  }
  function usar(k) {
    if (k === 'escolher') { escolhendo = true; r.classList.add('escolhendo'); U.avisar(t('toqueCasa')); return; }
    comprar(J().custo(k, tab.nivel), k === 'extra' ? () => (tab.abrirExtra() ? [] : null) : k === 'letra' ? () => tab.revelar() : () => tab.resolver());
  }
  function comprar(custo, acao) {
    const x = J().comprar(custo, acao, tab); U.atualizarSaldo();
    if (!x.ok) { if (x.falta) U.avisar(t('semSaldo', { n: x.falta }), 'ruim'); return; }
    CL.som.tocar('letra'); reagir(x.r);
  }
  function cancelarEscolha(avisa) { if (!escolhendo) return; escolhendo = false; r.classList.remove('escolhendo'); if (avisa) U.avisar(t('escolhaCancelada')); }
})(globalThis.CL = globalThis.CL || {});
