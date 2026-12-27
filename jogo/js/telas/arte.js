/* Ilustrações originais em SVG: leves, nítidas em qualquer tela e sem arquivos externos. */
(function (CL) {
  'use strict';
  const svg = (vb, c, x) => `<svg viewBox="${vb}" aria-hidden="true" ${x || ''}>${c}</svg>`;

  /* Lume, o vaga-lume que acende letras */
  function lume(cls) {
    return svg('0 0 120 120', `
      <circle class="halo" cx="60" cy="84" r="34" fill="#FFD54A" opacity=".28"/>
      <g class="asa-e"><ellipse cx="33" cy="52" rx="24" ry="13" fill="#D9F1EA" stroke="#17323A" stroke-width="3" transform="rotate(24 33 52)"/></g>
      <g class="asa-d"><ellipse cx="87" cy="52" rx="24" ry="13" fill="#D9F1EA" stroke="#17323A" stroke-width="3" transform="rotate(-24 87 52)"/></g>
      <path d="M60 58c17 0 24 12 24 26 0 15-11 26-24 26S36 99 36 84c0-14 7-26 24-26z" fill="#FFD54A" stroke="#17323A" stroke-width="3.5"/>
      <path d="M38.500 78c13 5 30 5 43 0M37.500 91c14 5 31 5 45 0" fill="none" stroke="#E79A1F" stroke-width="3.500" stroke-linecap="round"/>
      <path d="M48 18C46 9 40 6 34 8M72 18c2-9 8-12 14-10" fill="none" stroke="#17323A" stroke-width="3.500" stroke-linecap="round"/>
      <circle cx="33" cy="8" r="4" fill="#EC5B45"/><circle cx="87" cy="8" r="4" fill="#EC5B45"/>
      <ellipse cx="60" cy="40" rx="28" ry="25" fill="#1F6168" stroke="#17323A" stroke-width="3.500"/>
      <path d="M36 31c5-9 15-13 24-13" fill="none" stroke="#4FA39C" stroke-width="4" stroke-linecap="round"/>
      <circle cx="50" cy="41" r="9.500" fill="#fff"/><circle cx="71" cy="41" r="9.500" fill="#fff"/>
      <circle cx="52" cy="42" r="5" fill="#17323A"/><circle cx="69" cy="42" r="5" fill="#17323A"/><circle cx="54" cy="40" r="1.800" fill="#fff"/><circle cx="71" cy="40" r="1.800" fill="#fff"/>
      <path d="M53 54c4 5 11 5 15 0" fill="none" stroke="#FFF8EA" stroke-width="3" stroke-linecap="round"/>`, `class="lume ${cls || ''}"`);
  }

  const I = {
    voltar: '<path d="M15 5l-7 7 7 7"/>', esq: '<path d="M15 6l-6 6 6 6"/>', dir: '<path d="M9 6l6 6-6 6"/>',
    lampada: '<path d="M9 18h6M10 21h4M8 14.500A6 6 0 1 1 16 14.500c-.8.7-1 1.500-1 2.500H9c0-1-.2-1.800-1-2.500z"/>',
    mapa: '<path d="M9 4L3 6.500v13L9 17l6 3 6-2.500v-13L15 7 9 4zM9 4v13M15 7v13"/>',
    ajustes: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    trofeu: '<path d="M8 4h8v6a4 4 0 0 1-8 0V4zM8 6H4c0 3 1.500 5 4 5M16 6h4c0 3-1.500 5-4 5M12 14v4M8 20h8"/>',
    dia: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    semana: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4M12 12.300l1.200 2.400 2.600.3-1.900 1.800.5 2.600-2.400-1.300-2.400 1.300.5-2.600-1.900-1.800 2.600-.3z"/>',
    apagar: '<path d="M9 6h11v12H9l-6-6 6-6zM12.500 9.500l5 5M17.500 9.500l-5 5"/>',
    cadeado: '<rect x="5" y="11" width="14" height="9" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', certo: '<path d="M5 13l4.500 4.500L19 7"/>', fechar: '<path d="M6 6l12 12M18 6L6 18"/>'
  };
  const icone = (n) => svg('0 0 24 24', I[n], 'class="ic" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"');
  const moeda = () => svg('0 0 24 24', '<circle cx="12" cy="13" r="10" fill="#C77812"/><circle cx="12" cy="11.500" r="10" fill="#FFC93C"/><circle cx="12" cy="11.500" r="7" fill="none" stroke="#E79A1F" stroke-width="1.800"/><path d="M12 6.500l1.500 3.300 3.500.4-2.600 2.400.7 3.500-3.100-1.800-3.100 1.800.7-3.500L7 10.200l3.500-.4z" fill="#FFF3C4"/>', 'class="moeda"');
  /* Caixinha de presente, para as dicas grátis */
  const presente = () => svg('0 0 24 24', '<rect x="3" y="10" width="18" height="11" rx="2" fill="#EC5B45"/><rect x="2" y="7" width="20" height="5" rx="1.500" fill="#F27A63"/><rect x="10.500" y="7" width="3" height="14" fill="#FFD54A"/><path d="M12 7C9 2 5 3 6 6c.6 1.400 3.500 1 6 1zM12 7c3-5 7-4 6-1-.6 1.400-3.500 1-6 1z" fill="#FFD54A" stroke="#E79A1F" stroke-width="1"/>', 'class="presente"');
  const estrela = () => svg('0 0 24 24', '<path d="M12 2l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8z" fill="currentColor"/>', 'class="ic"');

  /* ---------- cenários em camadas ---------- */
  const pinheiro = (x, y, e, c1, c2) => `<g transform="translate(${x} ${y}) scale(${e})"><rect x="-3" y="-8" width="6" height="12" fill="#6B3B2A"/><path d="M0-62L20-28H-20z" fill="${c1}"/><path d="M0-46L25-6H-25z" fill="${c1}"/><path d="M0-62L20-28H0zM0-46L25-6H0z" fill="${c2}"/></g>`;
  const redonda = (x, y, e, c1, c2) => `<g transform="translate(${x} ${y}) scale(${e})"><path d="M-3 4V-22h6V4z" fill="#6B3B2A"/><circle cx="0" cy="-36" r="21" fill="${c1}"/><path d="M0-57a21 21 0 0 1 0 42c9-9 9-33 0-42z" fill="${c2}"/></g>`;
  const janela = (x, y) => `<rect x="${x}" y="${y}" width="9" height="12" rx="2" fill="#FFD54A"/>`;
  const engr = (x, y, r, c, furo) => {
    let d = ''; const n = 10;
    for (let i = 0; i < n * 2; i++) { const a0 = (i - 0.3) * Math.PI / n, a1 = (i + 0.3) * Math.PI / n, R = i % 2 ? r : r * 1.24; d += (i ? 'L' : 'M') + (x + R * Math.cos(a0)).toFixed(1) + ' ' + (y + R * Math.sin(a0)).toFixed(1) + 'L' + (x + R * Math.cos(a1)).toFixed(1) + ' ' + (y + R * Math.sin(a1)).toFixed(1); }
    return `<path d="${d}z" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * 0.42}" fill="${furo}"/>`;
  };
  const CENAS = {
    floresta: () => `<rect width="400" height="300" fill="#FFC79A"/><circle cx="292" cy="112" r="46" fill="#FFF0C2"/><circle cx="292" cy="112" r="66" fill="#FFF0C2" opacity=".35"/>
      <path d="M0 150l52-46 40 30 58-62 62 66 48-36 58 48 82-58v210H0z" fill="#F28F6C"/><path d="M150 72l24 26-14 4-10-8-12 10-12-6z" fill="#FFE3C7"/>
      <path d="M0 190c60-40 120-30 190-8s140 6 210-20v140H0z" fill="#3E9488"/><path d="M0 222c80-34 150-16 220 0s120 8 180-14v92H0z" fill="#226A6A"/>
      ${pinheiro(40, 226, 1, '#2A7F76', '#1D6460')}${pinheiro(82, 232, .75, '#2A7F76', '#1D6460')}${redonda(338, 226, 1, '#4FA37B', '#3A8B6B')}${redonda(376, 234, .8, '#5BB083', '#3A8B6B')}
      <path d="M196 214c-20 24 34 30 6 86h72c10-50-60-52-52-82z" fill="#8FD3CC"/><path d="M0 256c80-20 160 0 212 44H0zM400 252c-70-14-110 10-134 30l-6 18h140z" fill="#17505A"/>`,
    ceu: () => `<rect width="400" height="300" fill="#1B2F6B"/><rect y="120" width="400" height="180" fill="#28468A"/><path d="M0 130c90-30 120 30 210 6s120-24 190-4v60H0z" fill="#3A63AC"/>
      ${[[30, 40], [76, 92], [120, 28], [168, 74], [214, 24], [250, 96], [352, 40], [380, 100], [318, 132], [20, 130], [140, 120]].map(([x, y], i) => `<path d="M${x} ${y - 5}l1.600 3.400 3.400 1.600-3.400 1.600L${x} ${y + 5}l-1.600-3.400L${x - 5} ${y}l3.400-1.600z" fill="${i % 3 ? '#FFF3C4' : '#F7A9B8'}"/>`).join('')}
      <circle cx="292" cy="82" r="34" fill="#F7A9B8"/><path d="M292 48a34 34 0 0 1 0 68c16-14 16-54 0-68z" fill="#DE7F98"/><path d="M244 96c-14 14 24 14 56 2s56-32 40-36c12 8-14 22-46 32s-50 10-50 2z" fill="#FFD9A8"/>
      <path d="M0 226c70-40 140-24 200-6s130 4 200-22v102H0z" fill="#142552"/>
      <g transform="translate(96 214)"><rect x="-32" y="-26" width="64" height="40" fill="#EFE6D2"/><rect x="0" y="-26" width="32" height="40" fill="#CFC6B6"/><path d="M-38-26a38 34 0 0 1 76 0z" fill="#EC5B45"/><path d="M0-60a38 34 0 0 1 38 34H0z" fill="#C8422F"/><path d="M6-56l10-4 20 34H16z" fill="#142552"/><path d="M14-46l28-22 8 9-30 24z" fill="#FFD54A"/><rect x="-8" y="-6" width="14" height="20" rx="7" fill="#142552"/></g>
      <path d="M0 266c100-34 220 6 400-16v50H0z" fill="#0F1C40"/>`,
    oficina: () => `<rect width="400" height="300" fill="#F8D795"/><circle cx="96" cy="84" r="38" fill="#FFF1C9"/>
      ${engr(322, 92, 50, '#EDB45F', '#F8D795')}${engr(252, 138, 26, '#E2994A', '#F8D795')}
      <path d="M0 176h38v-34h44v20h34v-52h30v60h52v-26h46v36h54v-46h42v40h60v120H0z" fill="#D9764A"/>
      <path d="M0 214l44-30v30l44-30v30l44-30v116H0z" fill="#A83F2B"/><path d="M178 300v-94h70v-26h24v-40h20v40h16v26h92v94z" fill="#8C3324"/><path d="M272 180h36v26h-36z" fill="#6E2419"/>
      ${[14, 58, 102].map((x) => janela(x, 226)).join('')}${[194, 218, 324, 348, 372].map((x) => janela(x, 226)).join('')}
      <path d="M283 128c-8-12 8-16 2-28 18 6 14 20 8 28z" fill="#FFF1C9"/><path d="M0 262h400v38H0z" fill="#4A1C16"/><path d="M0 270h400" stroke="#8C5A3A" stroke-width="4" stroke-dasharray="14 8"/>`
  };
  const cena = (n) => svg('0 0 400 300', (CENAS[n] || CENAS.floresta)(), 'class="cena" preserveAspectRatio="xMidYMax slice"');

  /* Enfeites da trilha no mapa */
  const ENF = {
    floresta: [() => svg('-30 -70 60 78', pinheiro(0, 0, 1, '#2A7F76', '#17505A')), () => svg('-30 -62 60 70', redonda(0, 0, 1, '#5BB083', '#3A8B6B')), () => svg('0 0 60 50', '<path d="M16 48V30h12v18z" fill="#FFF0DC"/><path d="M2 32a20 20 0 0 1 40 0z" fill="#EC5B45"/><circle cx="15" cy="23" r="3.500" fill="#fff"/><circle cx="28" cy="20" r="4" fill="#fff"/>')],
    ceu: [() => svg('0 0 60 60', '<circle cx="30" cy="30" r="17" fill="#F7A9B8"/><path d="M30 13a17 17 0 0 1 0 34c8-8 8-26 0-34z" fill="#DE7F98"/><path d="M4 38c-6 12 50-4 52-16-6 8-46 22-52 16z" fill="#FFD9A8"/>'), () => svg('0 0 60 60', '<path d="M30 4c12 10 12 26 8 38H22C18 30 18 14 30 4z" fill="#FFF8EA"/><path d="M30 4c12 10 12 26 8 38h-8z" fill="#D8CDB8"/><circle cx="30" cy="22" r="5" fill="#3A63AC"/><path d="M21 30l-9 14 10-2zM39 30l9 14-10-2z" fill="#EC5B45"/><path d="M25 44h10l-5 14z" fill="#FFD54A"/>'), () => svg('0 0 60 60', '<circle cx="28" cy="32" r="18" fill="#FFF0C2"/><circle cx="22" cy="27" r="4" fill="#E3CF95"/><circle cx="34" cy="38" r="5" fill="#E3CF95"/><circle cx="34" cy="23" r="2.500" fill="#E3CF95"/>')],
    oficina: [() => svg('0 0 60 60', engr(30, 30, 20, '#B4532F', '#EDB45F')), () => svg('0 0 60 60', '<path d="M22 40a16 16 0 1 1 16 0v6H22z" fill="#FFF1C9"/><path d="M26 28l4 5 4-5v14h-8z" fill="none" stroke="#E2994A" stroke-width="2.500"/><path d="M23 47h14v5H23zM26 53h8v4h-8z" fill="#6E2419"/>'), () => svg('0 0 60 60', '<path d="M27 22h7v34h-7z" fill="#8C5A3A"/><path d="M12 8h30l6 8-6 8H12z" fill="#5E7480"/><path d="M12 16h36l-6 8H12z" fill="#465963"/>')]
  };
  const enfeite = (c, i) => (ENF[c] || ENF.floresta)[i % 3]();

  /* Logotipo em torre: três andares numerados, como no jogo. CRUZA e LUME em cima, e no terceiro andar
     o U acende, ligado (número 1) aos dois U de cima: é a regra da torre em miniatura. */
  function logo() {
    const casa = (l, c, x, k, n) => `<i style="--l:${l};--c:${c}" class="${k || ''}">${n ? `<small>${n}</small>` : ''}${x}</i>`;
    const andar = (l) => `<b class="andar-logo" style="--l:${l}">${l + 1}</b>`;
    return `<h1 class="logo" aria-label="Cruzalume">${andar(0)}${andar(1)}${andar(2)}
      ${[...'CRUZA'].map((x, i) => casa(0, i, x, '', i === 2 ? 1 : 0)).join('')}
      ${[...'LUME'].map((x, i) => casa(1, i, x, 'v', i === 1 ? 1 : 0)).join('')}${casa(1, 4, '★', 'v estrela')}
      ${[0, 1, 2, 3, 4].map((i) => casa(2, i, i === 2 ? 'U' : '', i === 2 ? 'luz' : 'vazia', i === 2 ? 1 : 0)).join('')}</h1>`;
  }
  CL.arte = { lume, icone, moeda, presente, estrela, cena, enfeite, logo };
})(globalThis.CL = globalThis.CL || {});
