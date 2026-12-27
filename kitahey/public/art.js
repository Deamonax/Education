/* ===== art.js: דמויות מקוריות (רובוט, מפלצות, אייקונים) ===== */
{
  const S = 'stroke="#1d1a2f" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"', I = '#1d1a2f';
  const eye = (x, y, r = 9, d = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${S}/><circle cx="${x + d}" cy="${y + 1}" r="${r * .45}" fill="${I}"/>`;
  const HEAD = {
    ant: `<path d="M70 22V8" ${S}/><circle cx="70" cy="7" r="6" fill="#f2503b" ${S}/>`,
    cap: `<path d="M44 26Q46 4 72 5T98 26Z" fill="#2f7de1" ${S}/><path d="M22 27H60" ${S} stroke-width="8"/>`,
    crown: `<path d="M46 26L42 3L57 14L70 0L83 14L98 3L94 26Z" fill="#ffb800" ${S}/>`,
    horns: `<path d="M48 26Q30 18 34 2Q48 6 58 24M92 26Q110 18 106 2Q92 6 82 24" fill="#fff" ${S}/>`,
    phones: `<path d="M38 44Q38 6 70 6T102 44" fill="none" ${S} stroke-width="7"/><rect x="28" y="36" width="15" height="25" rx="7" fill="#f2503b" ${S}/><rect x="97" y="36" width="15" height="25" rx="7" fill="#f2503b" ${S}/>`,
    wiz: `<path d="M44 26L76 -6L96 26Z" fill="#7a3fd1" ${S}/><circle cx="74" cy="12" r="3" fill="#ffd447"/>`
  };
  const PET = {
    none: '',
    cat: `<g transform="translate(118 104)"><path d="M0 40V12L4 0L12 9H24L32 0L36 12V40Z" fill="#ff9a3d" ${S} stroke-width="3"/><circle cx="12" cy="20" r="2.5"/><circle cx="25" cy="20" r="2.5"/><path d="M15 27Q18 31 22 27" fill="none" ${S} stroke-width="2.5"/></g>`,
    drone: `<g transform="translate(112 18)"><path d="M0 4H18M26 4H44" ${S}/><path d="M9 5V14M35 5V14" ${S}/><rect x="4" y="13" width="36" height="20" rx="9" fill="#58d0c0" ${S} stroke-width="3"/><circle cx="22" cy="23" r="5" fill="#fff" ${S} stroke-width="3"/></g>`,
    dino: `<g transform="translate(114 98)"><path d="M2 46V26Q2 2 22 2Q40 2 40 14Q40 22 24 22V46H16V38H10V46Z" fill="#6cc24a" ${S} stroke-width="3"/><circle cx="26" cy="11" r="2.5"/></g>`
  };
  const SHOT = {
    bolt: `<path d="M20 2L6 20H16L12 34L30 14H19L24 2Z" fill="#ffe27a" ${S} stroke-width="3"/>`,
    fire: `<path d="M18 2Q32 14 28 24Q25 34 17 34T6 24Q5 16 12 12Q14 18 17 16Q20 10 18 2Z" fill="#ff7a1f" ${S} stroke-width="3"/>`,
    ice: `<path d="M18 2L30 18L18 34L6 18Z" fill="#a5ecff" ${S} stroke-width="3"/>`,
    star: `<path d="M18 2L23 13L34 14L26 22L28 33L18 27L8 33L10 22L2 14L13 13Z" fill="#ffb800" ${S} stroke-width="3"/>`,
    pie: `<circle cx="18" cy="18" r="15" fill="#ff9ec2" ${S} stroke-width="3"/><path d="M18 18V3M18 18L31 25M18 18L5 25" ${S} stroke-width="3"/>`
  };
  const bot = (w = {}, mood) => { const c = w.color || '#f2503b'; return `<svg viewBox="0 -10 160 162" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <path d="M52 122V144H40M88 122V144H100" fill="none" ${S} stroke-width="8"/><path d="M34 88Q14 92 16 112M106 88Q126 78 118 60" fill="none" ${S} stroke-width="8"/><circle cx="16" cy="114" r="8" fill="#fff" ${S}/><circle cx="118" cy="58" r="8" fill="#fff" ${S}/>
    <rect x="36" y="74" width="68" height="52" rx="14" fill="${c}" ${S}/><path d="M90 74H92Q104 76 104 88V112Q104 126 90 126Z" fill="${I}" opacity=".16"/><rect x="52" y="88" width="36" height="22" rx="6" fill="#fff" ${S}/><path d="M58 99H65M75 99H82M61.500 95.500V102.500" ${S} stroke-width="3"/>
    <rect x="34" y="24" width="72" height="48" rx="16" fill="${c}" ${S}/><rect x="43" y="33" width="54" height="30" rx="11" fill="${I}"/>${mood === 'win' ? '<path d="M52 50Q58 40 64 50M76 50Q82 40 88 50" fill="none" stroke="#7df5c6" stroke-width="4" stroke-linecap="round"/>' : '<circle cx="58" cy="46" r="5" fill="#7df5c6"/><circle cx="82" cy="46" r="5" fill="#7df5c6"/>'}<path d="M62 56Q70 ${mood === 'sad' ? 51 : 62} 78 56" fill="none" stroke="#7df5c6" stroke-width="3" stroke-linecap="round"/>
    ${HEAD[w.head || 'ant']}${PET[w.pet || 'none']}</svg>`; };
  const MON = {
    golem: `<path d="M18 128V66L34 58V34L62 24L104 30L112 58L130 70V128Z" fill="#a9a3bd" ${S}/><path d="M104 30L112 58L130 70V128H104V74L92 60Z" fill="${I}" opacity=".16"/><path d="M18 96H60M60 66V128M34 58H60" fill="none" ${S} stroke-width="3"/>${eye(56, 46)}${eye(86, 46)}<path d="M52 78H98L92 92H58Z" fill="#fff" ${S}/><path d="M66 78V92M78 78V92M88 78V92" ${S} stroke-width="3"/><text x="38" y="117" font-size="20" font-weight="900" fill="${I}" font-family="Rubik">7</text><text x="78" y="118" font-size="20" font-weight="900" fill="${I}" font-family="Rubik">×</text>`,
    pizza: `<path d="M14 36Q74 2 134 36L78 134Q74 138 70 134Z" fill="#ffd76a" ${S}/><path d="M12 38Q74 -4 136 38L130 50Q74 14 18 50Z" fill="#c9702b" ${S}/><circle cx="50" cy="92" r="9" fill="#e2452f" ${S}/><circle cx="96" cy="88" r="8" fill="#e2452f" ${S}/><circle cx="74" cy="114" r="6" fill="#e2452f" ${S}/>${eye(58, 58, 10)}${eye(90, 58, 10)}<path d="M56 76Q74 94 94 76Z" fill="${I}"/><path d="M64 78L68 84L72 79M78 79L82 84L86 78" fill="#fff"/><path d="M26 58L6 74M122 58L142 74" ${S}/>`,
    crystal: `<path d="M74 6L126 62L74 134L22 62Z" fill="#8fd3ff" ${S}/><path d="M74 6L126 62L74 134Z" fill="${I}" opacity=".14"/><path d="M22 62H126M74 6L56 62L74 134L92 62Z" fill="none" ${S} stroke-width="2.500" opacity=".5"/>${eye(58, 60)}${eye(90, 60)}<path d="M60 84L68 78L76 84L84 78L90 84" fill="none" ${S}/><path d="M22 62L4 44M126 62L144 44M4 44L2 56M144 44L146 56" fill="none" ${S}/><path d="M38 22L48 8M112 22L102 8" ${S}/>`,
    tile: `<path d="M20 112Q20 34 78 34T136 112Z" fill="#ffcf5c" ${S}/><path d="M40 112V62M66 112V36M92 112V36M118 112V62M26 86H130M36 60H122" fill="none" ${S} stroke-width="2.500"/><path d="M8 112H138V126H8Z" fill="#6cc24a" ${S}/><path d="M22 112Q4 110 6 88Q8 70 26 72Q42 74 40 96V112Z" fill="#6cc24a" ${S}/>${eye(17, 84, 7, -2)}${eye(32, 84, 7, -2)}<path d="M14 100H30" ${S}/><path d="M36 126V136M110 126V136" ${S} stroke-width="8"/>`,
    octo: `<path d="M30 74Q26 14 74 14T118 74Q118 96 130 112Q138 124 126 128Q112 130 106 108Q104 134 92 134T80 110Q76 136 66 134T56 108Q46 132 34 130T24 114Q30 100 30 74Z" fill="#c58bff" ${S}/>${eye(56, 58, 12)}${eye(92, 58, 12)}<path d="M62 84Q74 94 86 84" fill="none" ${S}/><circle cx="74" cy="30" r="5" fill="${I}"/><circle cx="46" cy="36" r="4" fill="#fff"/><circle cx="104" cy="38" r="4" fill="#fff"/>`,
    duo: `<path d="M14 128Q8 84 30 74Q22 26 50 26T72 66H78Q74 18 102 18T122 70Q144 84 136 128Z" fill="#ff8fb1" ${S}/><path d="M122 70Q144 84 136 128H106Q122 100 104 74Z" fill="${I}" opacity=".14"/>${eye(42, 50, 8)}${eye(60, 50, 8)}${eye(92, 44, 8)}${eye(110, 44, 8)}<path d="M44 66Q51 73 58 66M94 60Q101 54 108 60" fill="none" ${S}/><path d="M36 102H60M48 90V114M90 102H114" ${S} stroke-width="8"/>`,
    book: `<path d="M20 26Q50 14 74 30Q98 14 128 26V120Q98 108 74 124Q50 108 20 120Z" fill="#7fd6c2" ${S}/><path d="M74 30V124" ${S}/>${eye(50, 60)}${eye(98, 60)}<path d="M48 86Q74 104 100 86" fill="none" ${S}/>`
  };
  const mon = k => `<svg viewBox="-2 0 152 142" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${MON[k] || MON.book}</svg>`;
  const star = on => `<svg viewBox="0 0 24 24" class="${on ? 'on' : ''}" aria-hidden="true"><path d="M12 2l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8z"/></svg>`;
  const ic = { say: '<path d="M4 9v6h4l5 4V5L8 9zM16 8q3 4 0 8M19 5q5 7 0 14"/>', pen: '<path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/>', home: '<path d="M3 11l9-8 9 8M6 9v11h12V9"/>', coin: '<circle cx="12" cy="12" r="9" fill="#ffb800"/><path d="M12 8v8"/>', bulb: '<path d="M9 18h6M10 21h4M8 15q-3-3-3-6a7 7 0 0 1 14 0q0 3-3 6z"/>' };
  const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic[k]}</svg>`;
  const scene = w => { const g = (s, x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${s.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`; return `<svg viewBox="0 0 800 340" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="800" height="340" fill="#2aa7d8"/><circle cx="235" cy="70" r="46" fill="#ffd447"/><g fill="#fff" opacity=".9"><rect x="290" y="52" width="110" height="24" rx="12"/><rect x="318" y="36" width="54" height="30" rx="15"/><rect x="560" y="106" width="120" height="24" rx="12"/></g><path d="M0 250Q130 150 280 230T560 200T800 240V340H0Z" fill="#1fa67a"/><path d="M300 340V214H330V190H350V214H450V190H470V214H500V340Z" fill="#f4eee0" ${S}/><path d="M300 214V190H318M500 214V190H482M340 246H366V274H340ZM434 246H460V274H434Z" fill="#8fd3ff" ${S}/><path d="M380 340V286Q400 262 420 286V340Z" fill="#f2603c" ${S}/><path d="M400 190V150H436L426 162L436 174H400" fill="#f2503b" ${S}/><path d="M0 300Q200 268 420 304T800 292V340H0Z" fill="#137a58"/>${g(mon('golem'), 240, 206, .62)}${g(mon('pizza'), 318, 246, .56)}${g(mon('octo'), 175, 262, .5)}${g(bot(w), 420, 148, 1.16)}</svg>`; };
  Kita.art = { bot, mon, star, icon, scene, SHOT, shot: k => `<svg viewBox="0 0 36 36">${SHOT[k || 'bolt']}</svg>`, swatch: k => `<svg viewBox="-6 -8 48 50">${SHOT[k]}</svg>` };
}
