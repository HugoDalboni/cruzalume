/* Aviso de versão nova. Só roda no app Android, quando há internet: confere a última versão
   publicada no GitHub do Cruzalume, mostra as novidades e, se o jogador quiser, o app baixa o
   APK e abre a tela de instalação do Android. O jogo continua 100% offline; nada do progresso sai do aparelho. */
(function (CL) {
  'use strict';
  const U = CL.ui, A = CL.arte, t = CL.t, C = CL.config.atualizacao;
  const nativo = () => globalThis.CruzalumeNativo && globalThis.CruzalumeNativo.podeAtualizar ? globalThis.CruzalumeNativo : null;
  const partes = (v) => String(v || '').replace(/^v/, '').split('.').map((x) => parseInt(x, 10) || 0);
  /* true se a versão "a" é mais nova que a "b" (2.1.0 > 2.0.9) */
  function maisNova(a, b) { const x = partes(a), y = partes(b); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; }
  /* Novidades em texto simples: linhas da descrição da versão, sem marcação. */
  const novidades = (txt) => String(txt || '').split(/\r?\n/).filter((l) => !/^\s*#/.test(l)).map((l) => l.replace(/^[\s#>*-]+/, '').replace(/[*_`]/g, '').trim()).filter(Boolean).slice(0, 8);

  async function ultima() {
    const ctl = new AbortController(), rel = setTimeout(() => ctl.abort(), 9000);
    try {
      const r = await fetch(`https://api.github.com/repos/${C.repo}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' }, signal: ctl.signal, cache: 'no-store' });
      if (!r.ok) return null;
      const j = await r.json(), apk = (j.assets || []).find((a) => a.name === C.arquivo);
      return apk ? { versao: String(j.tag_name).replace(/^v/, ''), notas: novidades(j.body), url: apk.browser_download_url } : null;
    } catch (e) { return null; } finally { clearTimeout(rel); }
  }

  /* manual: vem do botão em Ajustes, então sempre responde algo. */
  async function procurar(manual) {
    const n = nativo(), J = CL.jogador; if (!n) return;
    const agora = Date.now(), visto = J.d.visto;
    if (!manual && (!navigator.onLine || agora - (visto.atualizacao || 0) < C.intervaloHoras * 36e5)) return;
    if (manual) U.avisar(t('atuProcurando'));
    const v = await ultima();
    visto.atualizacao = agora; J.salvar();
    if (!v) { if (manual) U.avisar(t('atuSemInternet'), 'ruim'); return; }
    if (!maisNova(v.versao, CL.config.versao)) { if (manual) U.avisar(t('atuEmDia')); return; }
    if (!manual && (U.atual().nome !== 'inicio' || !U.$('#folha').hidden)) return;   // não interrompe partida nem outro aviso
    mostrar(v);
  }

  let painel = null;
  function mostrar(v) {
    painel = U.folha(`${A.lume('mini')}<h2>${t('atuTitulo', { v: U.esc(v.versao) })}</h2>
      ${v.notas.length ? `<ul class="novidades">${v.notas.map((x) => `<li>${U.esc(x)}</li>`).join('')}</ul>` : ''}
      <p class="atu-estado" aria-live="polite">${t('atuSobre')}</p>
      <div class="dupla"><button class="bt claro" data-fechar>${t('atuDepois')}</button><button class="bt" id="atualizar">${t('atuAgora')}</button></div>`);
    U.$('#atualizar', painel).onclick = (e) => {
      e.target.disabled = true; estado(t('atuBaixando', { n: 0 }));
      try { nativo().atualizar(v.url); } catch (x) { fim(false); }
    };
  }
  function estado(txt) { const e = painel && U.$('.atu-estado', painel); if (e) e.textContent = txt; }
  function progresso(n) { estado(t('atuBaixando', { n })); }
  function fim(ok) {
    estado(ok ? t('atuInstalar') : t('atuFalhou'));
    const b = painel && U.$('#atualizar', painel); if (b && !ok) b.disabled = false;
  }

  CL.atualizacao = { procurar, progresso, fim, maisNova, novidades, disponivel: () => !!nativo() };
  /* Confere uns segundos depois de abrir, para não atrasar a tela inicial. */
  setTimeout(() => procurar(false), 2500);
})(globalThis.CL = globalThis.CL || {});
