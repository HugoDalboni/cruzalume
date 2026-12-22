/* Peças comuns das telas: navegação, folha inferior, avisos e saldo. */
(function (CL) {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const app = () => $('#app'), A = CL.arte, t = CL.t;
  const telas = {}; let atual = null, focoAntes = null, aoFechar = null;

  /* Cada tela é { montar(raiz, dados), cena?, voltar?, sair? } */
  function ir(nome, dados) {
    if (atual && atual.tela.sair) atual.tela.sair();
    fecharFolha(true);
    atual = { nome, dados: dados || {}, tela: telas[nome] };
    const r = app(); r.className = 't-' + (atual.tela.cena ? atual.tela.cena(atual.dados) : 'floresta') + ' tela-' + nome;
    r.innerHTML = ''; r.scrollTop = 0; atual.tela.montar(r, atual.dados);
  }
  function voltar() {                         // também é chamado pelo botão Voltar do Android
    if (!$('#folha').hidden) { fecharFolha(); return true; }
    if (atual.tela.voltar) return atual.tela.voltar() !== false;
    if (atual.nome !== 'inicio') { ir('inicio'); return true; }
    return false;
  }
  const saldo = () => `<button class="saldo" data-ir="premios" aria-label="${esc(t('saldo', { n: CL.jogador.d.moedas }))}">${A.moeda()}<b data-saldo>${CL.jogador.d.moedas}</b></button>`;
  const topo = (titulo, sub) => `<header class="topo"><button class="redondo" data-voltar aria-label="${t('voltar')}">${A.icone('voltar')}</button><div class="topo-t"><b>${esc(titulo)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>${saldo()}</header>`;
  function atualizarSaldo() {
    document.querySelectorAll('[data-saldo]').forEach((e) => { if (e.textContent !== String(CL.jogador.d.moedas)) { e.textContent = CL.jogador.d.moedas; const p = e.parentNode; p.classList.remove('pulo'); void p.offsetWidth; p.classList.add('pulo'); } });
  }
  let rel;
  function avisar(txt, tipo) {
    const e = $('#aviso'); e.textContent = txt; e.className = 'on ' + (tipo || '');
    clearTimeout(rel); rel = setTimeout(() => { e.className = ''; }, 2600);
  }
  function folha(html, aoFecharFn) {
    const f = $('#folha'); if (f.hidden) focoAntes = document.activeElement;
    f.innerHTML = `<div class="fundo" data-fechar></div><div class="painel" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`;
    f.hidden = false; aoFechar = aoFecharFn || null; $('.painel', f).focus({ preventScroll: true });
    return $('.painel', f);
  }
  function fecharFolha(quieto) {
    const f = $('#folha'); if (f.hidden) return;
    f.hidden = true; f.innerHTML = ''; const a = aoFechar; aoFechar = null;
    if (!quieto) { if (a) a(); if (focoAntes && focoAntes.isConnected) focoAntes.focus({ preventScroll: true }); }
  }
  function confirmar(o) {
    const p = folha(`<h2>${esc(o.titulo)}</h2><p>${esc(o.texto)}</p><div class="dupla"><button class="bt claro" data-fechar>${t('cancelar')}</button><button class="bt ${o.perigo ? 'perigo' : ''}" id="sim">${esc(o.sim)}</button></div>`);
    $('#sim', p).onclick = () => { fecharFolha(true); o.acao(); };
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ir],[data-voltar],[data-fechar]'); if (!b) return;
    if (b.dataset.fechar !== undefined) { fecharFolha(); return; }
    CL.som.tocar('selecionar');
    if (b.dataset.voltar !== undefined) voltar(); else if (!(atual && atual.nome === b.dataset.ir)) ir(b.dataset.ir);
  });
  const salvarOuAvisar = () => { if (CL.jogador.cofre.falhou) avisar(t('falhaSalvar'), 'ruim'); };
  CL.ui = { $, esc, telas, ir, voltar, topo, saldo, atualizarSaldo, avisar, folha, fecharFolha, confirmar, salvarOuAvisar, atual: () => atual };
})(globalThis.CL = globalThis.CL || {});
