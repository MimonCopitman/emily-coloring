// Original line-art coloring pages.
// Every shape has a white fill so whatever is in front hides what is behind it.
// The app lays these over the painting with "multiply", so only the black lines show.
(function () {
  const f = (n) => Math.round(n * 10) / 10;
  const INK = '#1a1a1a';

  function doc(inner) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">` +
      `<rect width="800" height="1000" fill="#fff"/>` +
      `<g stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="#fff">${inner}</g></svg>`;
  }

  function snowflake(cx, cy, r, sw = 5) {
    let d = '';
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 - Math.PI / 2;
      d += `M${cx},${cy}L${f(cx + r * Math.cos(a))},${f(cy + r * Math.sin(a))}`;
      const bx = cx + r * 0.55 * Math.cos(a), by = cy + r * 0.55 * Math.sin(a);
      for (const s of [-1, 1]) {
        const b = a + (s * Math.PI) / 4;
        d += `M${f(bx)},${f(by)}L${f(bx + r * 0.3 * Math.cos(b))},${f(by + r * 0.3 * Math.sin(b))}`;
      }
    }
    return `<path d="${d}" fill="none" stroke-width="${sw}"/>`;
  }

  function heart(cx, cy, s) {
    return `<path d="M${cx},${f(cy + s * 0.9)}C${f(cx - s * 1.6)},${f(cy - s * 0.1)} ${f(cx - s * 0.6)},${f(cy - s * 1.1)} ${cx},${f(cy - s * 0.35)}` +
      `C${f(cx + s * 0.6)},${f(cy - s * 1.1)} ${f(cx + s * 1.6)},${f(cy - s * 0.1)} ${cx},${f(cy + s * 0.9)}Z"/>`;
  }

  function star(cx, cy, r) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? r * 0.45 : r;
      d += (i ? 'L' : 'M') + f(cx + rr * Math.cos(a)) + ',' + f(cy + rr * Math.sin(a));
    }
    return `<path d="${d}Z"/>`;
  }

  // An ellipse with a bumpy (fluffy / cloudy) edge.
  function bumpy(cx, cy, rx, ry, n, bump) {
    let d = '';
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * 2 * Math.PI;
      const x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a);
      if (i === 0) { d += `M${f(x)},${f(y)}`; continue; }
      const m = ((i - 0.5) / n) * 2 * Math.PI;
      d += `Q${f(cx + rx * bump * Math.cos(m))},${f(cy + ry * bump * Math.sin(m))} ${f(x)},${f(y)}`;
    }
    return d + 'Z';
  }

  // ---------- Ice Princess ----------
  function eye(cx, cy, s) {
    const p = (dx, dy) => `${f(cx + s * dx)},${f(cy + dy)}`;
    const top = `M${p(-50, 5)}Q${p(-5, -52)} ${p(48, 0)}`;
    return `<path d="${top}Q${p(0, 36)} ${p(-50, 5)}Z"/>` +
      `<circle cx="${f(cx + s * 2)}" cy="${cy - 3}" r="19" stroke-width="5"/>` +
      `<circle cx="${f(cx + s * 2)}" cy="${cy - 3}" r="9" fill="${INK}" stroke="none"/>` +
      `<circle cx="${f(cx + s * 5)}" cy="${cy - 7}" r="4" fill="#fff" stroke="none"/>` +
      `<path d="${top}" fill="none" stroke-width="11"/>` +
      `<path d="M${p(-48, 2)}L${p(-66, -8)}M${p(-40, -8)}L${p(-56, -24)}M${p(-28, -16)}L${p(-38, -34)}" fill="none" stroke-width="6"/>` +
      `<path d="M${p(-50, -50)}Q${p(-5, -80)} ${p(44, -56)}" fill="none" stroke-width="8"/>`;
  }

  function princess() {
    return [
      snowflake(110, 130, 55), snowflake(690, 120, 48), snowflake(250, 60, 26, 4),
      snowflake(560, 55, 24, 4), snowflake(80, 420, 34, 4), snowflake(720, 420, 34, 4),
      // hair (back)
      `<path d="M232,430 C205,250 300,126 410,124 C535,122 612,250 585,430 C580,480 570,520 555,560 L248,560 C238,520 234,480 232,430Z"/>`,
      // neck + shoulders
      `<path d="M100,1000 C112,815 180,702 312,668 C345,659 352,645 352,600 L352,480 L448,480 L448,600 C448,645 455,659 488,668 C620,702 688,815 700,1000Z"/>`,
      // sleeves
      `<path d="M100,1000 C112,815 175,705 285,675 C250,720 228,775 220,812 L196,1000Z"/>`,
      `<path d="M700,1000 C688,815 625,705 515,675 C550,720 572,775 580,812 L604,1000Z"/>`,
      // dress
      `<path d="M196,1000 L220,812 C268,768 345,772 374,810 L400,842 L426,810 C455,772 532,768 580,812 L604,1000Z"/>`,
      snowflake(400, 925, 30), snowflake(290, 900, 18, 4), snowflake(510, 900, 18, 4),
      snowflake(160, 900, 16, 4), snowflake(640, 900, 16, 4),
      // long hair locks in front of the shoulders
      `<path d="M275,400 C250,480 245,560 262,630 C250,690 222,735 190,770 C250,785 310,750 330,690 C318,630 306,560 300,480Z"/>`,
      `<path d="M525,400 C550,480 555,560 538,630 C550,690 578,735 610,770 C550,785 490,750 470,690 C482,630 494,560 500,480Z"/>`,
      `<path d="M270,560 C268,620 260,680 238,730 M530,560 C532,620 540,680 562,730" fill="none" stroke-width="5"/>`,
      // face
      `<path d="M272,370 C272,250 330,196 400,196 C470,196 528,250 528,370 C528,462 474,540 400,546 C326,540 272,462 272,370Z"/>`,
      // bangs
      `<path d="M262,382 C246,236 318,140 412,140 C508,140 566,232 548,372 C536,316 510,272 462,250 C420,290 340,302 296,316 C280,334 268,356 262,382Z"/>`,
      `<path d="M300,240 C350,262 400,258 450,240 M470,175 C505,200 528,240 535,288" fill="none" stroke-width="5"/>`,
      // tiara
      `<path d="M318,182 L338,118 L368,160 L400,88 L432,160 L462,118 L482,182 Q400,160 318,182Z"/>`,
      `<circle cx="400" cy="140" r="11"/><circle cx="345" cy="160" r="6"/><circle cx="455" cy="160" r="6"/>`,
      // face details
      eye(337, 388, 1), eye(463, 388, -1),
      `<path d="M396,430 Q408,446 392,454" fill="none" stroke-width="6"/>`,
      `<path d="M362,482 Q400,516 438,482 Q400,494 362,482Z"/>`,
      `<circle cx="312" cy="455" r="20" stroke-width="4" stroke-dasharray="2 9"/>`,
      `<circle cx="488" cy="455" r="20" stroke-width="4" stroke-dasharray="2 9"/>`,
    ].join('');
  }

  // ---------- Ice Castle ----------
  function cap(px, py, lx, ly, rx, ry) {
    const a = [px + (lx - px) * 0.28, py + (ly - py) * 0.28];
    const b = [px + (rx - px) * 0.28, py + (ry - py) * 0.28];
    const m1 = [a[0] + (b[0] - a[0]) * 0.33, a[1] + 18];
    const m2 = [a[0] + (b[0] - a[0]) * 0.66, b[1] + 10];
    return `<path d="M${f(a[0])},${f(a[1])}L${px},${py}L${f(b[0])},${f(b[1])}L${f(m2[0])},${f(m2[1])}L${f((a[0] + b[0]) / 2)},${f(Math.min(a[1], b[1]))}L${f(m1[0])},${f(m1[1])}Z"/>`;
  }
  function win(x, y) {
    return `<path d="M${x - 18},${y + 30}L${x - 18},${y}A18,18 0 0 1 ${x + 18},${y}L${x + 18},${y + 30}Z"/>`;
  }
  function tree(x, y) {
    return `<path d="M${x - 10},${y}L${x - 10},${y + 30}L${x + 10},${y + 30}L${x + 10},${y}Z"/>` +
      `<path d="M${x},${y - 120}L${x - 40},${y - 60}L${x - 22},${y - 60}L${x - 58},${y}L${x + 58},${y}L${x + 22},${y - 60}L${x + 40},${y - 60}Z"/>`;
  }
  function castle() {
    return [
      snowflake(100, 110, 45), snowflake(700, 90, 38), snowflake(580, 210, 24, 4), snowflake(220, 240, 26, 4),
      `<path d="M0,720 L170,440 L300,600 L420,380 L560,580 L680,430 L800,560 L800,1000 L0,1000Z"/>`,
      cap(170, 440, 0, 720, 300, 600), cap(420, 380, 300, 600, 560, 580), cap(680, 430, 560, 580, 800, 560),
      // side towers
      `<rect x="200" y="470" width="80" height="430"/><path d="M188,470 L240,330 L292,470Z"/>`,
      `<rect x="520" y="470" width="80" height="430"/><path d="M508,470 L560,330 L612,470Z"/>`,
      // main hall + center tower
      `<rect x="260" y="560" width="280" height="340"/>`,
      `<rect x="335" y="330" width="130" height="240"/><path d="M320,330 L400,150 L480,330Z"/>`,
      `<path d="M400,150 L400,108" fill="none"/>`, star(400, 92, 22),
      `<path d="M355,900 L355,800 A45,45 0 0 1 445,800 L445,900Z"/>`,
      win(400, 400), win(240, 560), win(560, 560), win(240, 700), win(560, 700), win(305, 640), win(495, 640),
      snowflake(400, 700, 34),
      `<path d="M0,890 Q200,860 400,900 T800,885 L800,1000 L0,1000Z"/>`,
      tree(90, 910), tree(710, 905),
      snowflake(400, 960, 20, 4), snowflake(250, 950, 16, 4), snowflake(560, 955, 16, 4),
    ].join('');
  }

  // ---------- Fluffy Monster (Bibi) ----------
  function monster(tx = 0, ty = 0, sc = 1) {
    const parts = [
      // ears
      `<path d="M300,300 C240,180 250,40 310,35 C370,30 385,180 365,300Z"/>`,
      `<path d="M310,270 C280,180 285,85 312,78 C340,75 348,180 340,270Z"/>`,
      `<path d="M500,300 C560,180 550,40 490,35 C430,30 415,180 435,300Z"/>`,
      `<path d="M490,270 C520,180 515,85 488,78 C460,75 452,180 460,270Z"/>`,
      // body, arms, feet
      `<path d="M300,560 C250,680 255,820 295,870 L505,870 C545,820 550,680 500,560Z"/>`,
      `<path d="M290,660 C235,680 215,750 240,785 C265,805 290,775 298,740Z"/>`,
      `<path d="M510,660 C565,680 585,750 560,785 C535,805 510,775 502,740Z"/>`,
      `<ellipse cx="400" cy="760" rx="78" ry="88"/>`, star(400, 760, 38),
      `<ellipse cx="345" cy="880" rx="62" ry="32"/><ellipse cx="455" cy="880" rx="62" ry="32"/>`,
      // fluffy head + hair tuft
      `<path d="M370,240 C350,200 380,180 395,205 C400,170 430,175 420,215 C445,195 465,220 440,240Z"/>`,
      `<path d="${bumpy(400, 420, 225, 190, 26, 1.08)}"/>`,
      // face
      `<path d="M255,440 C255,330 320,300 400,300 C480,300 545,330 545,440 C545,540 480,590 400,590 C320,590 255,540 255,440Z"/>`,
    ];
    for (const [x, s] of [[325, 1], [475, -1]]) {
      parts.push(
        `<circle cx="${x}" cy="420" r="40"/>`,
        `<circle cx="${x + 4 * s}" cy="424" r="24" fill="${INK}" stroke="none"/>`,
        `<circle cx="${x + 12 * s}" cy="414" r="8" fill="#fff" stroke="none"/>`,
        `<path d="M${x - 30 * s},392 L${x - 44 * s},376 M${x - 14 * s},382 L${x - 22 * s},362 M${x + 4 * s},380 L${x + 2 * s},360" fill="none" stroke-width="6"/>`,
        `<circle cx="${x - 20 * s}" cy="500" r="24" stroke-width="4" stroke-dasharray="2 9"/>`,
        `<circle cx="${x - 28 * s}" cy="480" r="3" fill="${INK}" stroke="none"/><circle cx="${x - 14 * s}" cy="486" r="3" fill="${INK}" stroke="none"/>`,
      );
    }
    parts.push(
      `<ellipse cx="400" cy="468" rx="12" ry="8" fill="${INK}" stroke="none"/>`,
      `<path d="M335,500 Q400,525 465,500 Q400,580 335,500Z"/>`,
      `<path d="M388,513 L388,532 Q400,536 412,532 L412,513Z" stroke-width="5"/>`,
    );
    const inner = parts.join('');
    if (tx === 0 && ty === 0 && sc === 1) return inner;
    return `<g transform="translate(${tx} ${ty}) scale(${sc})" stroke-width="${f(7 / sc)}">${inner}</g>`;
  }

  function monsterPage() {
    return [heart(120, 180, 48), star(680, 170, 50), heart(690, 680, 38), star(110, 690, 42),
      heart(110, 930, 26), star(690, 930, 28), heart(640, 330, 22), star(160, 400, 24), monster(0, 40, 1)].join('');
  }

  function friendsPage() {
    const arc = (r) => `<path d="M${400 - r},360 A${r},${r} 0 0 1 ${400 + r},360Z"/>`;
    return [arc(300), arc(255), arc(210), arc(165),
      `<path d="${bumpy(120, 360, 95, 48, 9, 1.22)}"/>`, `<path d="${bumpy(680, 360, 95, 48, 9, 1.22)}"/>`,
      monster(-2, 310, 0.58), monster(338, 310, 0.58),
      heart(150, 925, 34), heart(400, 925, 40), heart(650, 925, 34)].join('');
  }

  // ---------- Magic Snowflake ----------
  function flakePage() {
    const s = [];
    const rot = (k) => `transform="rotate(${k} 400 480)"`;
    for (let k = 0; k < 6; k++) s.push(`<path d="M400,480 L428,395 L400,340 L372,395Z" ${rot(k * 60 + 30)}/>`, `<circle cx="400" cy="315" r="16" ${rot(k * 60 + 30)}/>`);
    for (let k = 0; k < 6; k++) s.push(`<path d="M400,480 L445,330 L400,170 L355,330Z" ${rot(k * 60)}/>`);
    for (let k = 0; k < 6; k++) s.push(`<path d="M400,410 L420,335 L400,262 L380,335Z" ${rot(k * 60)}/>`, `<circle cx="400" cy="140" r="26" ${rot(k * 60)}/>`);
    let hex = '';
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; hex += (i ? 'L' : 'M') + f(400 + 58 * Math.cos(a)) + ',' + f(480 + 58 * Math.sin(a)); }
    s.push(`<path d="${hex}Z"/>`, `<circle cx="400" cy="480" r="24"/>`);
    return [heart(90, 90, 36), star(710, 90, 40), heart(710, 900, 40), star(90, 900, 40),
      snowflake(250, 920, 30), snowflake(550, 920, 30), snowflake(400, 945, 22, 4), ...s].join('');
  }

  // ---------- Little helpers for the new pages ----------
  function flower(cx, cy, r, stem) {
    let s = '';
    if (stem) {
      const ly = cy + r + (1000 - cy - r) * 0.4;
      s += `<path d="M${cx},${cy + r} C${cx - 12},${f((cy + 1000) / 2)} ${cx + 12},${f((cy + 1000) / 2 + 60)} ${cx},1000" fill="none"/>`;
      s += `<path d="M${cx},${f(ly)} C${cx + 25},${f(ly - 40)} ${cx + 65},${f(ly - 35)} ${cx + 78},${f(ly - 15)} C${cx + 60},${f(ly + 15)} ${cx + 20},${f(ly + 15)} ${cx},${f(ly)}Z"/>`;
    }
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      s += `<circle cx="${f(cx + r * 0.62 * Math.cos(a))}" cy="${f(cy + r * 0.62 * Math.sin(a))}" r="${f(r * 0.5)}"/>`;
    }
    return s + `<circle cx="${cx}" cy="${cy}" r="${f(r * 0.38)}"/>`;
  }
  function bow(cx, cy, s) {
    return `<path d="M${cx},${cy}C${f(cx - s * 1.3)},${f(cy - s)} ${f(cx - s * 1.3)},${f(cy + s)} ${cx},${cy}Z"/>` +
      `<path d="M${cx},${cy}C${f(cx + s * 1.3)},${f(cy - s)} ${f(cx + s * 1.3)},${f(cy + s)} ${cx},${cy}Z"/>` +
      `<circle cx="${cx}" cy="${cy}" r="${f(s * 0.28)}"/>`;
  }
  function crown(cx, cy, s) {
    const p = (x, y) => `${f(cx + s * x)},${f(cy + s * y)}`;
    return `<path d="M${p(-1, 0.5)}L${p(-1, -0.3)}L${p(-0.5, 0.1)}L${p(0, -0.6)}L${p(0.5, 0.1)}L${p(1, -0.3)}L${p(1, 0.5)}Z"/>` +
      `<circle cx="${f(cx - s)}" cy="${f(cy - s * 0.38)}" r="${f(s * 0.1)}"/><circle cx="${cx}" cy="${f(cy - s * 0.7)}" r="${f(s * 0.12)}"/>` +
      `<circle cx="${f(cx + s)}" cy="${f(cy - s * 0.38)}" r="${f(s * 0.1)}"/><circle cx="${cx}" cy="${f(cy + s * 0.18)}" r="${f(s * 0.14)}"/>`;
  }
  function sun(cx, cy, r) {
    let d = '';
    for (let k = 0; k < 10; k++) {
      const a = (k * Math.PI) / 5;
      d += `M${f(cx + r * 1.25 * Math.cos(a))},${f(cy + r * 1.25 * Math.sin(a))}L${f(cx + r * 1.6 * Math.cos(a))},${f(cy + r * 1.6 * Math.sin(a))}`;
    }
    return `<path d="${d}" fill="none"/><circle cx="${cx}" cy="${cy}" r="${r}"/>` +
      `<circle cx="${f(cx - r * 0.35)}" cy="${f(cy - r * 0.15)}" r="${f(r * 0.09)}" fill="${INK}" stroke="none"/>` +
      `<circle cx="${f(cx + r * 0.35)}" cy="${f(cy - r * 0.15)}" r="${f(r * 0.09)}" fill="${INK}" stroke="none"/>` +
      `<path d="M${f(cx - r * 0.35)},${f(cy + r * 0.25)}Q${cx},${f(cy + r * 0.55)} ${f(cx + r * 0.35)},${f(cy + r * 0.25)}" fill="none" stroke-width="5"/>`;
  }
  function fish(cx, cy, s, dir) {
    const x = (k) => f(cx + dir * s * k);
    return `<path d="M${x(0.85)},${cy}L${x(1.5)},${f(cy - s * 0.55)}L${x(1.5)},${f(cy + s * 0.55)}Z"/>` +
      `<ellipse cx="${cx}" cy="${cy}" rx="${s}" ry="${f(s * 0.62)}"/>` +
      `<path d="M${x(0.2)},${f(cy - s * 0.6)}Q${x(-0.05)},${cy} ${x(0.2)},${f(cy + s * 0.6)}" fill="none" stroke-width="5"/>` +
      `<circle cx="${x(-0.5)}" cy="${f(cy - s * 0.12)}" r="${f(s * 0.13)}" fill="${INK}" stroke="none"/>` +
      `<path d="M${x(-0.82)},${f(cy + s * 0.2)}Q${x(-0.7)},${f(cy + s * 0.3)} ${x(-0.6)},${f(cy + s * 0.2)}" fill="none" stroke-width="5"/>`;
  }
  function seaweed(x) {
    return `<path d="M${x},1000 C${x - 30},900 ${x + 40},850 ${x},760 C${x - 30},690 ${x + 30},640 ${x + 10},580 C${x + 50},640 ${x + 20},700 ${x + 45},760 C${x + 80},850 ${x + 20},900 ${x + 50},1000Z"/>`;
  }
  const sand = `<path d="M0,960 Q100,930 200,960 T400,960 T600,960 T800,960 L800,1000 L0,1000Z"/>`;
  const bubbles = (list) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" stroke-width="5"/>`).join('');
  function shell(cx, cy, s) {
    return `<path d="M${cx - s},${cy + s * 0.3}Q${cx},${f(cy - s * 1.3)} ${cx + s},${cy + s * 0.3}Z"/>` +
      `<path d="M${cx},${f(cy + s * 0.3)}L${cx},${f(cy - s * 0.6)}M${f(cx - s * 0.45)},${f(cy + s * 0.3)}L${f(cx - s * 0.3)},${f(cy - s * 0.45)}M${f(cx + s * 0.45)},${f(cy + s * 0.3)}L${f(cx + s * 0.3)},${f(cy - s * 0.45)}" fill="none" stroke-width="4"/>`;
  }
  function kawaiiFace(cx, cy, s) {
    return `<circle cx="${f(cx - s)}" cy="${cy}" r="${f(s * 0.32)}" fill="${INK}" stroke="none"/>` +
      `<circle cx="${f(cx + s)}" cy="${cy}" r="${f(s * 0.32)}" fill="${INK}" stroke="none"/>` +
      `<circle cx="${f(cx - s + s * 0.1)}" cy="${f(cy - s * 0.12)}" r="${f(s * 0.11)}" fill="#fff" stroke="none"/>` +
      `<circle cx="${f(cx + s + s * 0.1)}" cy="${f(cy - s * 0.12)}" r="${f(s * 0.11)}" fill="#fff" stroke="none"/>` +
      `<path d="M${f(cx - s * 0.4)},${f(cy + s * 0.35)}Q${cx},${f(cy + s * 0.85)} ${f(cx + s * 0.4)},${f(cy + s * 0.35)}" fill="none" stroke-width="5"/>`;
  }

  // ---------- Unicorn ----------
  function unicorn() {
    const s = [heart(140, 330, 30), star(150, 150, 42), star(110, 540, 26), heart(110, 780, 34),
      star(705, 780, 40), heart(710, 930, 28), star(720, 330, 24)];
    s.push(`<path d="M490,322 L500,215 L560,308Z"/><path d="M506,300 L508,248 L540,300Z"/>`);
    s.push(`<path d="M300,1000 C300,860 320,720 345,620 C370,520 380,430 410,370 C450,300 540,285 600,330 C650,368 700,450 712,520 C720,570 690,605 645,600 C605,596 570,575 545,570 C525,620 540,720 575,820 C600,890 610,950 612,1000Z"/>`);
    s.push(`<path d="M470,300 C400,250 320,280 300,350 C240,380 230,460 270,500 C200,540 210,640 260,670 C190,720 210,820 270,840 C220,900 240,980 280,1000 L372,1000 C350,900 350,760 362,640 C372,520 410,400 470,340Z"/>`);
    s.push(`<path d="M300,390 C330,420 330,465 305,495 M285,565 C320,600 322,640 295,668 M285,750 C325,785 325,825 292,848" fill="none" stroke-width="5"/>`);
    s.push(flower(392, 330, 24, false), flower(335, 470, 22, false), flower(322, 715, 26, false));
    s.push(`<path d="M520,300 C560,330 570,380 545,420 C530,385 505,360 475,350Z"/>`);
    // horn with spiral stripes
    const L = (t) => [565 + 75 * t, 326 - 176 * t], R = (t) => [614 + 26 * t, 340 - 190 * t];
    s.push(`<path d="M565,326 L640,150 L614,340Z"/>`);
    let d = '';
    for (const t of [0.15, 0.35, 0.55, 0.75]) { const a = L(t), b = R(t + 0.07); d += `M${f(a[0])},${f(a[1])}L${f(b[0])},${f(b[1])}`; }
    s.push(`<path d="${d}" fill="none" stroke-width="5"/>`);
    s.push(`<path d="M578,418 Q603,442 628,418" fill="none" stroke-width="8"/>`,
      `<path d="M583,428 L575,443 M603,435 L603,451 M623,428 L631,443" fill="none" stroke-width="5"/>`,
      `<ellipse cx="688" cy="535" rx="8" ry="5" fill="${INK}" stroke="none"/>`,
      `<path d="M652,578 Q672,586 690,575" fill="none" stroke-width="5"/>`,
      `<circle cx="640" cy="485" r="20" stroke-width="4" stroke-dasharray="2 9"/>`);
    return s.join('');
  }

  // ---------- Mermaid ----------
  function mermaid() {
    const s = [seaweed(100), seaweed(670), fish(640, 430, 42, 1), fish(160, 620, 36, -1),
      bubbles([[150, 200, 28], [185, 130, 17], [640, 250, 24], [670, 180, 14], [610, 120, 10]])];
    s.push(`<path d="M282,300 C270,170 530,170 518,300 C545,390 575,500 555,600 C525,575 500,540 485,500 L315,500 C300,540 275,575 245,600 C225,500 255,390 282,300Z"/>`);
    s.push(`<path d="M348,555 L452,555 C468,650 458,760 430,830 L382,830 C360,760 336,650 348,555Z"/>`);
    const rows = [[600, 356, 444], [660, 360, 446], [720, 368, 440], [780, 380, 430]];
    let d = '';
    for (const [y, x0, x1] of rows) { const n = Math.floor((x1 - x0) / 22); d += `M${x0},${y}`; for (let i = 0; i < n; i++) d += 'q11,16 22,0'; }
    s.push(`<path d="${d}" fill="none" stroke-width="4"/>`);
    s.push(`<path d="M406,815 C340,850 300,915 285,965 C345,960 390,925 406,885 C422,925 467,960 527,965 C512,915 472,850 406,815Z"/>`,
      `<path d="M400,860 C370,890 340,920 320,945 M412,860 C442,890 472,920 492,945" fill="none" stroke-width="4"/>`);
    s.push(`<path d="M345,400 C335,470 335,520 348,560 L452,560 C465,520 465,470 455,400Z"/>`);
    s.push(`<path d="M348,430 C300,470 292,530 322,565 C334,572 345,560 338,548 C322,522 330,492 352,472Z"/>`,
      `<path d="M452,430 C500,470 508,530 478,565 C466,572 455,560 462,548 C478,522 470,492 448,472Z"/>`);
    for (const x of [373, 427]) s.push(shell(x, 470, 26));
    s.push(`<circle cx="400" cy="300" r="118"/>`);
    s.push(`<path d="M283,300 C285,185 515,185 517,300 C485,255 445,240 400,262 C355,240 315,255 283,300Z"/>`);
    for (const [x, sd] of [[358, -1], [442, 1]]) {
      s.push(`<circle cx="${x}" cy="322" r="24"/><circle cx="${x}" cy="325" r="14" fill="${INK}" stroke="none"/>`,
        `<circle cx="${x + 5}" cy="318" r="5" fill="#fff" stroke="none"/>`,
        `<path d="M${x + sd * 18},304 L${x + sd * 30},292 M${x + sd * 8},299 L${x + sd * 14},284" fill="none" stroke-width="5"/>`,
        `<circle cx="${x + sd * 25}" cy="360" r="16" stroke-width="4" stroke-dasharray="2 8"/>`);
    }
    s.push(`<path d="M380,368 Q400,386 420,368" fill="none" stroke-width="6"/>`, star(470, 212, 26));
    s.push(sand, shell(150, 960, 30), star(660, 950, 30));
    return s.join('');
  }

  // ---------- Kitty ----------
  function kitty() {
    const s = [heart(120, 140, 36), star(690, 130, 38), heart(700, 450, 26), star(110, 480, 26)];
    s.push(`<circle cx="140" cy="880" r="72"/><path d="M85,840 C120,870 170,870 205,840 M75,890 C120,920 170,920 210,885 M110,815 C150,860 150,920 120,948" fill="none" stroke-width="5"/>`,
      `<path d="M210,880 C260,900 250,950 300,960" fill="none" stroke-width="5"/>`);
    s.push(`<path d="M520,860 C640,880 680,760 620,700 C600,690 590,715 605,730 C640,780 610,840 520,830Z"/>`);
    s.push(`<path d="M270,900 C240,750 280,600 400,590 C520,600 560,750 530,900Z"/>`);
    s.push(`<path d="M340,895 C330,790 360,700 400,690 C440,700 470,790 460,895Z"/>`);
    s.push(`<ellipse cx="345" cy="892" rx="48" ry="26"/><ellipse cx="455" cy="892" rx="48" ry="26"/>`);
    s.push(`<path d="M250,360 L240,200 L350,280Z"/><path d="M265,330 L262,240 L325,285Z"/>`,
      `<path d="M550,360 L560,200 L450,280Z"/><path d="M535,330 L538,240 L475,285Z"/>`);
    s.push(`<path d="M230,430 C230,320 300,270 400,270 C500,270 570,320 570,430 C570,540 490,600 400,600 C310,600 230,540 230,430Z"/>`);
    for (const x of [330, 470]) {
      s.push(`<ellipse cx="${x}" cy="430" rx="34" ry="42"/><ellipse cx="${x}" cy="434" rx="17" ry="30" fill="${INK}" stroke="none"/>`,
        `<circle cx="${x + 7}" cy="418" r="6" fill="#fff" stroke="none"/>`);
    }
    s.push(`<path d="M384,488 L416,488 L400,504Z"/>`,
      `<path d="M400,504 Q400,524 380,528 M400,504 Q400,524 420,528" fill="none" stroke-width="5"/>`,
      `<path d="M300,495 L215,478 M300,512 L212,518 M500,495 L585,478 M500,512 L588,518" fill="none" stroke-width="5"/>`,
      `<circle cx="300" cy="545" r="1" stroke="none"/>`,
      bow(475, 300, 38));
    return s.join('');
  }

  // ---------- Butterfly ----------
  function butterfly() {
    const s = [heart(110, 120, 32), star(690, 120, 36), heart(700, 560, 24), star(100, 560, 24)];
    s.push(flower(140, 860, 50, true), flower(660, 870, 45, true));
    s.push(`<path d="M388,300 Q360,220 330,200 M412,300 Q440,220 470,200" fill="none"/><circle cx="328" cy="198" r="11"/><circle cx="472" cy="198" r="11"/>`);
    s.push(`<path d="M385,450 C300,250 120,180 90,300 C60,420 200,500 385,520Z"/>`,
      `<path d="M415,450 C500,250 680,180 710,300 C740,420 600,500 415,520Z"/>`,
      `<path d="M385,540 C250,540 140,620 170,740 C200,840 330,760 390,620Z"/>`,
      `<path d="M415,540 C550,540 660,620 630,740 C600,840 470,760 410,620Z"/>`);
    s.push(heart(225, 350, 50), heart(575, 350, 50), `<circle cx="140" cy="320" r="20"/><circle cx="660" cy="320" r="20"/>`,
      `<circle cx="300" cy="440" r="16"/><circle cx="500" cy="440" r="16"/>`,
      `<circle cx="255" cy="680" r="38"/><circle cx="545" cy="680" r="38"/><circle cx="320" cy="600" r="14"/><circle cx="480" cy="600" r="14"/>`);
    s.push(`<ellipse cx="400" cy="530" rx="24" ry="175"/>`,
      `<path d="M378,470 Q400,480 422,470 M378,540 Q400,550 422,540 M380,610 Q400,620 420,610" fill="none" stroke-width="4"/>`,
      `<circle cx="400" cy="335" r="42"/>`, kawaiiFace(400, 330, 16));
    return s.join('');
  }

  // ---------- Cupcakes & sweets ----------
  function cupcake() {
    const s = [heart(150, 150, 35), star(650, 150, 40), star(560, 250, 22), heart(250, 280, 24)];
    let sp = '';
    for (let i = 0; i <= 95; i++) { const th = i * 0.2, r = 3 + th * 3.4; sp += (i ? 'L' : 'M') + f(120 + r * Math.cos(th)) + ',' + f(470 + r * Math.sin(th)); }
    s.push(`<path d="M114,540 L114,900 L126,900 L126,540Z"/><circle cx="120" cy="470" r="72"/><path d="${sp}" fill="none" stroke-width="5"/>`, bow(120, 555, 22));
    s.push(`<path d="M640,640 L690,880 L740,640Z"/><path d="M655,700 L725,700 M665,760 L715,760 M675,820 L705,820" fill="none" stroke-width="4"/>`,
      `<path d="${bumpy(690, 600, 62, 48, 10, 1.15)}"/><circle cx="690" cy="540" r="16"/>`);
    s.push(`<path d="M260,620 L300,900 L500,900 L540,620Z"/>`);
    let pl = '';
    for (const x of [295, 330, 470, 505]) pl += `M${x},620L${f(400 + ((x - 400) * 200) / 280)},900`;
    s.push(`<path d="${pl}" fill="none" stroke-width="4"/>`, kawaiiFace(400, 740, 38),
      `<circle cx="330" cy="790" r="18" stroke-width="4" stroke-dasharray="2 8"/><circle cx="470" cy="790" r="18" stroke-width="4" stroke-dasharray="2 8"/>`);
    s.push(`<path d="M240,640 C190,620 210,550 270,560 C250,490 330,450 370,490 C380,400 470,400 470,480 C520,450 590,490 555,560 C610,560 615,640 560,640Z"/>`,
      `<path d="M300,585 Q400,620 500,585 M350,520 Q400,545 450,520" fill="none" stroke-width="5"/>`);
    for (const [x, y, r] of [[290, 610, 20], [360, 600, -30], [470, 610, 40], [520, 600, -10], [400, 560, 15], [330, 545, 60], [470, 540, -50]])
      s.push(`<rect x="${x - 11}" y="${y - 4}" width="22" height="8" rx="4" stroke-width="4" transform="rotate(${r} ${x} ${y})"/>`);
    s.push(`<path d="M425,400 Q435,340 465,320" fill="none"/><circle cx="425" cy="400" r="30"/>`);
    return s.join('');
  }

  // ---------- Mushroom fairy house ----------
  function mushroomHouse() {
    const s = [sun(120, 130, 50), `<path d="${bumpy(620, 140, 95, 40, 9, 1.22)}"/>`, `<path d="${bumpy(440, 90, 60, 26, 7, 1.25)}"/>`];
    s.push(`<path d="M300,900 C290,800 300,650 320,600 L480,600 C500,650 510,800 500,900Z"/>`);
    s.push(`<path d="M180,620 C180,420 300,330 400,330 C500,330 620,420 620,620 C500,650 300,650 180,620Z"/>`);
    for (const [x, y, r] of [[300, 480, 35], [420, 420, 30], [525, 520, 32], [240, 580, 18], [400, 560, 22], [330, 395, 14]]) s.push(`<circle cx="${x}" cy="${y}" r="${r}"/>`);
    s.push(`<path d="M360,900 L360,800 A40,40 0 0 1 440,800 L440,900Z"/><circle cx="425" cy="852" r="6" fill="${INK}" stroke="none"/>`,
      `<circle cx="400" cy="700" r="32"/><path d="M368,700 L432,700 M400,668 L400,732" fill="none" stroke-width="5"/>`);
    s.push(flower(120, 780, 42, true), flower(690, 760, 46, true));
    s.push(`<path d="M0,900 Q400,850 800,900 L800,1000 L0,1000Z"/>`);
    s.push(`<ellipse cx="400" cy="920" rx="34" ry="12"/><ellipse cx="380" cy="955" rx="38" ry="13"/><ellipse cx="415" cy="990" rx="42" ry="14"/>`);
    s.push(`<path d="M230,930 l10,-25 l10,25 l10,-25 l10,25 M540,940 l10,-25 l10,25 l10,-25 l10,25" fill="none" stroke-width="5"/>`);
    return s.join('');
  }

  // ---------- Teddy bear with balloons ----------
  function teddy() {
    const s = [];
    s.push(`<path d="M130,297 C160,450 160,550 198,702" fill="none" stroke-width="5"/><path d="M680,277 C640,430 640,550 602,702" fill="none" stroke-width="5"/>`);
    for (const [x, y] of [[130, 200], [680, 180]])
      s.push(`<path d="M${x - 10},${y + 97} L${x},${y + 85} L${x + 10},${y + 97}Z"/><ellipse cx="${x}" cy="${y}" rx="70" ry="85"/>`,
        `<path d="M${x - 40},${y - 30} Q${x - 35},${y - 60} ${x - 10},${y - 68}" fill="none" stroke-width="5"/>`);
    s.push(heart(130, 200, 26), star(680, 180, 34), star(720, 520, 26), heart(80, 560, 24), star(660, 950, 26), heart(140, 950, 26));
    s.push(`<circle cx="290" cy="240" r="55"/><circle cx="290" cy="240" r="30"/><circle cx="510" cy="240" r="55"/><circle cx="510" cy="240" r="30"/>`);
    s.push(`<ellipse cx="400" cy="680" rx="160" ry="190"/><ellipse cx="400" cy="700" rx="95" ry="115"/>`);
    for (const x of [300, 500])
      s.push(`<ellipse cx="${x}" cy="840" rx="75" ry="95"/><ellipse cx="${x}" cy="895" rx="40" ry="30"/>`,
        `<circle cx="${x - 26}" cy="852" r="10"/><circle cx="${x}" cy="845" r="10"/><circle cx="${x + 26}" cy="852" r="10"/>`);
    s.push(`<ellipse cx="255" cy="620" rx="50" ry="100" transform="rotate(35 255 620)"/><ellipse cx="545" cy="620" rx="50" ry="100" transform="rotate(-35 545 620)"/>`);
    s.push(heart(400, 690, 62));
    s.push(`<circle cx="400" cy="340" r="150"/><ellipse cx="400" cy="405" rx="72" ry="56"/>`,
      `<ellipse cx="400" cy="380" rx="22" ry="15" fill="${INK}" stroke="none"/>`,
      `<path d="M400,392 L400,412 M375,420 Q400,438 425,420" fill="none" stroke-width="5"/>`,
      `<circle cx="345" cy="310" r="14" fill="${INK}" stroke="none"/><circle cx="455" cy="310" r="14" fill="${INK}" stroke="none"/>`,
      `<circle cx="350" cy="305" r="4" fill="#fff" stroke="none"/><circle cx="460" cy="305" r="4" fill="#fff" stroke="none"/>`,
      `<circle cx="310" cy="380" r="20" stroke-width="4" stroke-dasharray="2 9"/><circle cx="490" cy="380" r="20" stroke-width="4" stroke-dasharray="2 9"/>`,
      bow(400, 500, 42));
    return s.join('');
  }

  // ---------- Pretty dress ----------
  function dress() {
    const s = [star(150, 250, 30), star(650, 300, 30), star(130, 620, 22), star(680, 660, 24), heart(660, 130, 26), heart(140, 420, 22), crown(400, 95, 70)];
    s.push(`<ellipse cx="300" cy="262" rx="52" ry="42"/><ellipse cx="500" cy="262" rx="52" ry="42"/>`);
    s.push(`<path d="M330,240 L470,240 L492,480 L308,480Z"/><path d="M330,240 Q400,310 470,240" fill="none"/>`);
    s.push(`<path d="M305,520 C250,650 150,850 120,940 Q400,1000 680,940 C650,850 550,650 495,520Z"/>`);
    s.push(`<path d="M315,520 C270,630 220,760 200,830 Q250,870 300,830 Q350,870 400,830 Q450,870 500,830 Q550,870 600,830 C580,760 530,630 485,520Z"/>`);
    s.push(`<path d="M300,478 L500,478 L500,522 L300,522Z"/>`, bow(400, 500, 40));
    s.push(heart(400, 660, 30), heart(330, 740, 18), heart(470, 740, 18), star(250, 915, 22), star(400, 935, 24), star(550, 915, 22));
    s.push(`<circle cx="400" cy="330" r="10"/><circle cx="360" cy="400" r="8"/><circle cx="440" cy="400" r="8"/><circle cx="400" cy="440" r="8"/>`);
    return s.join('');
  }

  // ---------- Under the sea ----------
  function underSea() {
    const s = [seaweed(70), seaweed(690), bubbles([[130, 380, 18], [105, 320, 12], [120, 270, 8], [600, 140, 22], [640, 90, 13]])];
    s.push(`<path d="M280,330 C320,230 430,240 460,330Z"/><path d="M320,540 C340,620 410,630 430,540Z"/>`);
    s.push(fish(380, 430, 190, 1));
    s.push(`<circle cx="285" cy="410" r="38"/><circle cx="290" cy="414" r="20" fill="${INK}" stroke="none"/><circle cx="296" cy="406" r="6" fill="#fff" stroke="none"/>`);
    s.push(heart(470, 450, 30), fish(560, 700, 48, -1), fish(220, 760, 42, 1));
    s.push(sand, star(600, 940, 34), shell(250, 955, 32), shell(420, 965, 24));
    return s.join('');
  }

  window.PICTURES = [
    { id: 'princess', name: 'Ice Princess', svg: doc(princess()) },
    { id: 'unicorn', name: 'Unicorn', svg: doc(unicorn()) },
    { id: 'monster', name: 'Bibi the Fluffy Monster', svg: doc(monsterPage()) },
    { id: 'mermaid', name: 'Little Mermaid', svg: doc(mermaid()) },
    { id: 'castle', name: 'Ice Castle', svg: doc(castle()) },
    { id: 'kitty', name: 'Kitty', svg: doc(kitty()) },
    { id: 'butterfly', name: 'Butterfly', svg: doc(butterfly()) },
    { id: 'dress', name: 'Princess Dress', svg: doc(dress()) },
    { id: 'cupcake', name: 'Sweet Treats', svg: doc(cupcake()) },
    { id: 'teddy', name: 'Teddy Bear', svg: doc(teddy()) },
    { id: 'mushroom', name: 'Fairy House', svg: doc(mushroomHouse()) },
    { id: 'sea', name: 'Under the Sea', svg: doc(underSea()) },
    { id: 'friends', name: 'Bibi & Friend', svg: doc(friendsPage()) },
    { id: 'snowflake', name: 'Magic Snowflake', svg: doc(flakePage()) },
    { id: 'blank', name: 'Blank Page', svg: null },
  ];
})();
