/* Sons e música sintetizados na hora (Web Audio): nenhum arquivo de áudio, tudo original. */
(function (CL) {
  'use strict';
  let ctx = null, geral = null, relogio = null, passo = 0;
  const cfg = () => CL.jogador.d.cfg;
  function iniciar() {
    if (!ctx) {
      const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (!C) return false;
      try { ctx = new C(); geral = ctx.createGain(); geral.gain.value = 0.5; geral.connect(ctx.destination); } catch (e) { ctx = null; return false; }
    }
    if (ctx.state === 'suspended' && !document.hidden) ctx.resume();
    return true;
  }
  function nota(f, t, dur, vol, tipo) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(geral); o.start(t); o.stop(t + dur + 0.03);
  }
  const F = {
    tecla: (t) => nota(520, t, 0.05, 0.10, 'triangle'),
    selecionar: (t) => nota(660, t, 0.07, 0.10),
    apagar: (t) => nota(300, t, 0.06, 0.10, 'triangle'),
    erro: (t) => { nota(220, t, 0.16, 0.18, 'triangle'); nota(185, t + 0.12, 0.22, 0.18, 'triangle'); },
    palavra: (t) => [523, 659, 784].forEach((f, i) => nota(f, t + i * 0.07, 0.25, 0.2)),
    secreta: (t) => [587, 740, 880, 1175].forEach((f, i) => nota(f, t + i * 0.09, 0.4, 0.2)),
    letra: (t) => { nota(880, t, 0.18, 0.18); nota(1320, t + 0.06, 0.25, 0.12); },
    moeda: (t) => { nota(988, t, 0.08, 0.14, 'square'); nota(1319, t + 0.07, 0.2, 0.10, 'square'); },
    vitoria: (t) => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => nota(f, t + i * 0.11, 0.42, 0.2)),
    abrir: (t) => [392, 523, 659].forEach((f, i) => nota(f, t + i * 0.1, 0.5, 0.18)),
    /* Letra liberada na torre: um "plim" de cristal que sobe meio tom a cada letra da mesma jogada. */
    libera: (t, k) => { const f = 1047 * Math.pow(2, Math.min(k || 0, 12) / 12); nota(f, t, 0.16, 0.16, 'triangle'); nota(f * 1.5, t + 0.045, 0.22, 0.09); nota(f * 2, t + 0.09, 0.3, 0.05); },
    /* Presente aberto: brilhos subindo e um acorde que fica no ar. */
    presente: (t) => { [784, 988, 1175, 1568, 1976].forEach((f, i) => nota(f, t + i * 0.06, 0.25, 0.12, 'triangle')); [523, 659, 784].forEach((f) => nota(f, t + 0.32, 0.9, 0.09)); }
  };
  function tocar(n, x) { if (cfg().som && iniciar()) F[n](ctx.currentTime + 0.005, x); }

  /* Música: caixinha de música lenta em escala pentatônica, com baixo suave */
  const ACORDES = [[196, 294, 392, 494], [165, 247, 330, 392], [131, 262, 330, 392], [147, 294, 370, 440]];
  const DESENHO = [1, 3, 2, 3, 1, 2, 3, 0];
  function tique() {
    if (!ctx || ctx.state !== 'running') return;
    const a = ACORDES[Math.floor(passo / 8) % 4], i = passo % 8, t = ctx.currentTime + 0.05;
    if (i === 0) nota(a[0], t, 2.6, 0.075);
    if (!(passo % 32 > 27 && i % 2)) nota(a[DESENHO[i]] * (i === 6 ? 2 : 1), t, 1.1, 0.036, 'triangle');
    passo++;
  }
  function musica() {
    const quer = cfg().musica && !document.hidden;
    if (quer && !relogio && iniciar()) relogio = setInterval(tique, 420);
    if (!quer && relogio) { clearInterval(relogio); relogio = null; }
  }
  function vibrar(p) { if (cfg().vibra && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { /* aparelho sem vibração */ } } }
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else ctx.resume(); musica(); });
  document.addEventListener('pointerdown', () => { if (iniciar()) musica(); });
  CL.som = { tocar, musica, vibrar };
})(globalThis.CL = globalThis.CL || {});
