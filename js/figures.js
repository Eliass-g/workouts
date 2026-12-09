// Simple illustrations of each exercise, drawn as SVG stick figures.
// Each picture shows a faded "start" position and a solid "finish" position,
// with an arrow showing the direction of movement.

const Figures = (() => {
  const LEN = { t: 45, th: 33, sh: 33, ua: 26, fa: 24 };
  const NECK = 17;
  const FLOOR = 190;

  const rad = (d) => (d * Math.PI) / 180;
  // Vector of length l at angle a, measured from straight down (positive = toward +x).
  const down = (a, l) => [Math.sin(rad(a)) * l, Math.cos(rad(a)) * l];
  const add = (p, v) => [p[0] + v[0], p[1] + v[1]];
  const r1 = (n) => Math.round(n * 10) / 10;
  const pt = (p) => `${r1(p[0])},${r1(p[1])}`;

  // Work out every joint position from a pose description.
  function solve(p) {
    const L = Object.assign({}, LEN, p.len || {});
    const front = !!p.front;
    const sw = front ? p.sw ?? 13 : 0; // half shoulder width (front view)
    const hw = front ? p.hw ?? 9 : 0; // half hip width (front view)
    const th2 = p.th2 ?? (front ? -p.th1 : p.th1);
    const sh2 = p.sh2 ?? (front ? -p.sh1 : p.sh1);
    const ua2 = p.ua2 ?? (front ? -p.ua1 : p.ua1);
    const fa2 = p.fa2 ?? (front ? -p.fa1 : p.fa1);

    let H;
    if (p.foot) {
      // Place the body so the near foot lands on the given point.
      const v = add(down(p.th1, L.th), down(p.sh1, L.sh));
      H = [p.foot[0] - v[0] - hw, p.foot[1] - v[1]];
    } else {
      H = p.hip;
    }
    const t = p.t || 0;
    const up = [Math.sin(rad(t)), -Math.cos(rad(t))];
    const S = [H[0] + up[0] * L.t, H[1] + up[1] * L.t];
    const neck = L.neck ?? NECK;
    const head = [S[0] + up[0] * neck, S[1] + up[1] * neck];
    const S1 = [S[0] + sw, S[1]], S2 = [S[0] - sw, S[1]];
    const H1 = [H[0] + hw, H[1]], H2 = [H[0] - hw, H[1]];
    const K1 = add(H1, down(p.th1, L.th)), F1 = add(K1, down(p.sh1, L.sh));
    const K2 = add(H2, down(th2, L.th)), F2 = add(K2, down(sh2, L.sh));
    const E1 = add(S1, down(p.ua1, L.ua)), W1 = add(E1, down(p.fa1, L.fa));
    const E2 = add(S2, down(ua2, L.ua)), W2 = add(E2, down(fa2, L.fa));
    const showFar = front || p.th2 !== undefined || p.ua2 !== undefined;
    return { front, showFar, H, S, head, S1, S2, H1, H2, K1, F1, K2, F2, E1, W1, E2, W2, feet: p.feet };
  }

  function limb(a, b, c, extra = '') {
    return `<polyline points="${pt(a)} ${pt(b)} ${pt(c)}" ${extra}/>`;
  }

  function foot(F, dir) {
    if (dir === 'none') return '';
    return `<line x1="${r1(F[0])}" y1="${r1(F[1])}" x2="${r1(F[0] + dir * 8)}" y2="${r1(F[1])}"/>`;
  }

  function body(j) {
    const out = [];
    const farAttr = j.front ? '' : 'opacity="0.5"';
    const fdir1 = j.feet === 'none' ? 'none' : j.front ? 1 : 1;
    const fdir2 = j.feet === 'none' ? 'none' : j.front ? -1 : 1;
    if (j.showFar) {
      out.push(`<g ${farAttr}>`);
      out.push(limb(j.H2, j.K2, j.F2), foot(j.F2, fdir2));
      if (!j.front) out.push(limb(j.S2, j.E2, j.W2));
      out.push('</g>');
    }
    if (j.front) {
      out.push(
        `<polygon points="${pt(j.S2)} ${pt(j.S1)} ${pt(j.H1)} ${pt(j.H2)}" fill="currentColor"/>`,
        limb(j.S2, j.E2, j.W2)
      );
    } else {
      out.push(`<line x1="${r1(j.S[0])}" y1="${r1(j.S[1])}" x2="${r1(j.H[0])}" y2="${r1(j.H[1])}" stroke-width="14"/>`);
    }
    out.push(limb(j.H1, j.K1, j.F1), foot(j.F1, fdir1));
    out.push(limb(j.S1, j.E1, j.W1));
    out.push(`<circle cx="${r1(j.head[0])}" cy="${r1(j.head[1])}" r="11" fill="currentColor" stroke="none"/>`);
    return out.join('');
  }

  // Things held in the hands (drawn on top of the body).
  function hands(def, j) {
    const ws = j.front ? [j.W1, j.W2] : [j.W1];
    let s = '';
    for (const w of ws) {
      if (def.cable) {
        s += `<line x1="${r1(w[0])}" y1="${r1(w[1])}" x2="${def.cable[0]}" y2="${def.cable[1]}" stroke="var(--equip)" stroke-width="2.5"/>`;
      }
      if (def.hold === 'db') {
        s += `<rect x="${r1(w[0] - 9)}" y="${r1(w[1] - 4)}" width="18" height="8" rx="3" fill="var(--equip)" stroke="none"/>`;
      } else if (def.hold === 'handle') {
        s += `<rect x="${r1(w[0] - 3)}" y="${r1(w[1] - 9)}" width="6" height="18" rx="3" fill="var(--equip)" stroke="none"/>`;
      } else if (def.hold === 'bar') {
        s += `<rect x="${r1(w[0] - 7)}" y="${r1(w[1] - 3)}" width="14" height="6" rx="3" fill="var(--equip)" stroke="none"/>`;
      }
    }
    return s;
  }

  // Curved arrow: from a, bending toward c, ending at b.
  function arrow(a, c, b) {
    const dx = b[0] - c[0], dy = b[1] - c[1];
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len;
    const s = 9;
    const p1 = [b[0] - ux * s - uy * s * 0.6, b[1] - uy * s + ux * s * 0.6];
    const p2 = [b[0] - ux * s + uy * s * 0.6, b[1] - uy * s - ux * s * 0.6];
    return (
      `<path d="M${pt(a)} Q${pt(c)} ${pt(b)}" fill="none" stroke="var(--accent)" stroke-width="4" stroke-linecap="round"/>` +
      `<polygon points="${pt(b)} ${pt(p1)} ${pt(p2)}" fill="var(--accent)"/>`
    );
  }

  const eq = (inner) => `<g fill="var(--equip)" stroke="none">${inner}</g>`;

  const DEFS = {
    'chair-stand': {
      start: { hip: [96, 155], t: 15, th1: 90, sh1: 0, ua1: 75, fa1: 85 },
      end: { foot: [129, 188], t: 8, th1: 3, sh1: -3, ua1: 80, fa1: 88 },
      back: eq(
        '<rect x="60" y="160" width="58" height="7" rx="3"/>' +
          '<rect x="60" y="98" width="8" height="92" rx="3"/>' +
          '<rect x="110" y="160" width="6" height="30" rx="2"/>'
      ),
      arrows: [[[172, 158], [182, 130], [170, 102]]],
    },
    'step-up': {
      start: { foot: [96, 188], t: 4, th1: 0, sh1: 0, ua1: 4, fa1: 4 },
      end: { foot: [160, 164], t: 6, th1: 0, sh1: 0, ua1: 4, fa1: 4 },
      back: eq('<rect x="125" y="166" width="100" height="24" rx="3"/>'),
      arrows: [[[110, 92], [130, 62], [152, 82]]],
    },
    'glute-bridge': {
      start: { hip: [110, 181], t: -90, th1: 125, sh1: 30, ua1: 88, fa1: 90, feet: 'none' },
      end: { foot: [155, 186], t: -112, th1: 100, sh1: 25, ua1: 92, fa1: 90, feet: 'none' },
      back: '',
      arrows: [[[104, 148], [102, 136], [104, 120]]],
    },
    'side-leg-lift': {
      start: { front: true, hip: [118, 124], th1: 0, sh1: 0, th2: 0, sh2: 0, ua1: 12, fa1: 5, ua2: -40, fa2: -62 },
      end: { front: true, hip: [118, 124], th1: 32, sh1: 32, th2: 0, sh2: 0, ua1: 12, fa1: 5, ua2: -40, fa2: -62 },
      back: eq(
        '<rect x="58" y="106" width="8" height="84" rx="3"/>' +
          '<rect x="22" y="146" width="44" height="7" rx="3"/>' +
          '<rect x="24" y="146" width="6" height="44" rx="2"/>'
      ),
      arrows: [[[140, 186], [166, 184], [176, 162]]],
    },
    'hip-hinge': {
      start: { foot: [120, 188], t: 0, th1: 0, sh1: 0, ua1: 0, fa1: 0 },
      end: { foot: [120, 188], t: 65, th1: 35, sh1: -15, ua1: -4, fa1: 0 },
      back: '',
      arrows: [[[98, 116], [84, 108], [70, 118]]],
    },
    'leg-extension': {
      start: { hip: [96, 140], t: -12, th1: 88, sh1: 0, ua1: 20, fa1: 40 },
      end: { hip: [96, 140], t: -12, th1: 88, sh1: 82, ua1: 20, fa1: 40 },
      back: eq(
        '<rect x="66" y="147" width="68" height="8" rx="4"/>' +
          '<line x1="77" y1="146" x2="66" y2="94" stroke="var(--equip)" stroke-width="10" stroke-linecap="round"/>' +
          '<rect x="94" y="154" width="8" height="34" rx="2"/>' +
          '<rect x="64" y="184" width="80" height="6" rx="3"/>'
      ),
      pads: [[138, 168], [156, 139]],
      arrows: [[[150, 186], [182, 178], [184, 146]]],
    },
    'chest-press': {
      start: { hip: [88, 155], t: 0, th1: 88, sh1: 0, ua1: -70, fa1: 85 },
      end: { hip: [88, 155], t: 0, th1: 88, sh1: 0, ua1: 85, fa1: 90 },
      hold: 'handle',
      back: eq(
        '<rect x="60" y="160" width="58" height="8" rx="4"/>' +
          '<rect x="67" y="96" width="10" height="64" rx="4"/>' +
          '<rect x="84" y="166" width="8" height="24" rx="2"/>'
      ),
      arrows: [[[100, 92], [120, 86], [142, 94]]],
    },
    'chest-fly': {
      start: { hip: [88, 155], t: 0, th1: 88, sh1: 0, ua1: -100, fa1: -85 },
      end: { hip: [88, 155], t: 0, th1: 88, sh1: 0, ua1: 88, fa1: 92 },
      hold: 'handle',
      back: eq(
        '<rect x="60" y="160" width="58" height="8" rx="4"/>' +
          '<rect x="67" y="96" width="10" height="64" rx="4"/>' +
          '<rect x="84" y="166" width="8" height="24" rx="2"/>'
      ),
      arrows: [[[50, 92], [92, 52], [136, 94]]],
    },
    'lat-pulldown': {
      start: { hip: [96, 154], t: -8, th1: 88, sh1: 0, ua1: 168, fa1: 172 },
      end: { hip: [96, 154], t: -8, th1: 88, sh1: 0, ua1: 15, fa1: 168 },
      hold: 'bar',
      cable: [100, 14],
      back: eq(
        '<rect x="66" y="160" width="58" height="8" rx="4"/>' +
          '<rect x="88" y="166" width="8" height="24" rx="2"/>' +
          '<circle cx="124" cy="143" r="7"/>' +
          '<rect x="178" y="8" width="10" height="182" rx="3"/>' +
          '<rect x="94" y="6" width="94" height="7" rx="3"/>' +
          '<circle cx="100" cy="14" r="6"/>'
      ),
      arrows: [[[128, 62], [134, 84], [128, 106]]],
    },
    'seated-row': {
      start: { hip: [80, 152], t: 10, th1: 80, sh1: 55, ua1: 85, fa1: 88 },
      end: { hip: [80, 152], t: -5, th1: 80, sh1: 55, ua1: -45, fa1: 80 },
      hold: 'handle',
      cable: [200, 128],
      back: eq(
        '<rect x="40" y="158" width="72" height="8" rx="4"/>' +
          '<rect x="46" y="164" width="6" height="26" rx="2"/><rect x="100" y="164" width="6" height="26" rx="2"/>' +
          '<rect x="144" y="156" width="7" height="34" rx="3"/>' +
          '<rect x="198" y="40" width="10" height="150" rx="3"/><circle cx="200" cy="128" r="6"/>'
      ),
      arrows: [[[150, 92], [128, 84], [104, 92]]],
    },
    'reverse-fly': {
      // Seen from the front while leaning forward: body looks shorter, head sits low.
      start: { front: true, hip: [120, 128], len: { t: 24, neck: 6 }, th1: 8, sh1: -6, ua1: 6, fa1: 2 },
      end: { front: true, hip: [120, 128], len: { t: 24, neck: 6 }, th1: 8, sh1: -6, ua1: 84, fa1: 92 },
      hold: 'db',
      back: '',
      arrows: [
        [[150, 150], [182, 140], [190, 108]],
        [[90, 150], [58, 140], [50, 108]],
      ],
    },
    'shoulder-press': {
      start: { front: true, hip: [120, 144], len: { th: 14 }, th1: 15, sh1: 0, ua1: 95, fa1: 178 },
      end: { front: true, hip: [120, 144], len: { th: 14 }, th1: 15, sh1: 0, ua1: 162, fa1: 178 },
      hold: 'handle',
      back: eq('<rect x="103" y="66" width="34" height="82" rx="6"/><rect x="92" y="148" width="56" height="8" rx="4"/>'),
      arrows: [
        [[180, 92], [182, 74], [180, 54]],
        [[60, 92], [58, 74], [60, 54]],
      ],
    },
    'lateral-raise': {
      start: { front: true, hip: [120, 124], th1: 3, sh1: 0, ua1: 10, fa1: 8 },
      end: { front: true, hip: [120, 124], th1: 3, sh1: 0, ua1: 88, fa1: 92 },
      hold: 'db',
      back: '',
      arrows: [
        [[150, 140], [180, 130], [188, 100]],
        [[90, 140], [60, 130], [52, 100]],
      ],
    },
    'bicep-curl': {
      start: { foot: [110, 188], t: 0, th1: 0, sh1: 0, ua1: 12, fa1: 10 },
      end: { foot: [110, 188], t: 0, th1: 0, sh1: 0, ua1: 16, fa1: 160 },
      hold: 'db',
      back: '',
      arrows: [[[136, 152], [156, 130], [138, 104]]],
    },
    'tricep-pulldown': {
      start: { foot: [100, 188], t: 12, th1: 0, sh1: 0, ua1: 8, fa1: 125 },
      end: { foot: [100, 188], t: 12, th1: 0, sh1: 0, ua1: 8, fa1: 15 },
      hold: 'bar',
      cable: [172, 18],
      back: eq('<rect x="172" y="8" width="10" height="182" rx="3"/><circle cx="172" cy="18" r="6"/>'),
      arrows: [[[146, 92], [152, 110], [140, 128]]],
    },
  };

  function render(id, opts = {}) {
    const def = DEFS[id];
    if (!def) return placeholder();
    const a = solve(def.start);
    const b = solve(def.end);
    const stroke = 'stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"';
    const pads = (def.pads || [])
      .map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="var(--equip)" ${i === 0 ? 'opacity="0.35"' : ''}/>`)
      .join('');
    const arrows = opts.noArrows ? '' : (def.arrows || []).map((x) => arrow(...x)).join('');
    return `<svg class="fig" viewBox="0 0 240 200" role="img" aria-label="Exercise illustration">
      <line x1="8" y1="${FLOOR + 1}" x2="232" y2="${FLOOR + 1}" stroke="var(--line-strong)" stroke-width="3" stroke-linecap="round"/>
      ${def.back}
      <g opacity="0.22"><g ${stroke}>${body(a)}</g>${hands(def, a)}</g>
      <g ${stroke}>${body(b)}</g>${hands(def, b)}
      ${pads}
      ${arrows}
    </svg>`;
  }

  function placeholder() {
    return `<svg class="fig" viewBox="0 0 240 200" role="img" aria-label="No picture">
      <g fill="var(--equip)">
        <rect x="70" y="92" width="100" height="16" rx="8"/>
        <rect x="52" y="70" width="22" height="60" rx="6"/><rect x="166" y="70" width="22" height="60" rx="6"/>
        <rect x="38" y="82" width="16" height="36" rx="5"/><rect x="186" y="82" width="16" height="36" rx="5"/>
      </g></svg>`;
  }

  return { render, has: (id) => !!DEFS[id] };
})();
