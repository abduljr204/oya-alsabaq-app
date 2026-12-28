// Drawn artwork: icons, the road scene and the route map.
const ICONS = {
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', box: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8', plus: 'M12 5v14M5 12h14',
  wallet: 'M4 7h14a2 2 0 012 2v9a2 2 0 01-2 2H6a2 2 0 01-2-2zM4 7l11-3v3M16 13.5h.01', user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM5 20c0-4 3-6 7-6s7 2 7 6',
  bell: 'M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4', search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM16 16l5 5', back: 'M5 12h14M12 5l7 7-7 7', next: 'M14 6l-6 6 6 6',
  truck: 'M2 6h12v11H2zM14 10h4l4 4v3h-8M6.500 19.500a2 2 0 100-4 2 2 0 000 4zM17.500 19.500a2 2 0 100-4 2 2 0 000 4z',
  store: 'M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-5h4v5', calc: 'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1', check: 'M5 12.500l4.500 4.500L19 7.500', globe: 'M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18z', share: 'M12 15V4M8 7.500L12 4l4 3.500M5 13v7h14v-7',
};
ICONS.scale = 'M12 4v16M7 20h10M4 8h16M4 8l-2 6h5zM20 8l-3 6h5z';
ICONS.phone = 'M6 3h4l2 5-2.500 2a12 12 0 005 5l2-2.500 5 2v4c0 1-1 2-2 2C11 20 4 13 4 5c0-1 1-2 2-2z';
ICONS.moon = 'M20 14.500A8 8 0 119.500 4a6.500 6.500 0 0010.500 10.500z';
ICONS.sun = 'M12 16a4 4 0 100-8 4 4 0 000 8zM12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400';
ICONS.scan = 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M4 12h16';
ICONS.camera = 'M4 8h4l2-3h4l2 3h4v11H4zM12 16.500a3.500 3.500 0 100-7 3.500 3.500 0 000 7z';
ICONS.print = 'M7 9V3h10v6M7 18H4V9h16v9h-3M7 14h10v7H7z';
ICONS.ban = 'M12 21a9 9 0 100-18 9 9 0 000 18zM5.700 5.700l12.600 12.600';
ICONS.chart = 'M4 20h16M7 16v-5M12 16V6M17 16v-8';
const icon = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;

function roadScene() {
  const palm = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0c3-16 2-32-2-48" fill="none" stroke="#0f2850" stroke-width="4"/><path d="M-2-48c-10-8-22-6-28 4 10-4 18-4 28-4zM-2-48c-6-12-18-16-28-10 12 0 20 4 28 10zM-2-48c0-12 8-20 20-18-10 4-16 10-20 18zM-2-48c10-8 22-6 28 4-10-4-18-4-28-4zM-2-48c8-2 18 4 18 16-6-8-10-12-18-16zM-2-48c-8 0-16 6-16 18 4-8 10-14 16-18z" fill="#0f2850"/></g>`;
  // Flat-roofed blocks: x, width, height.
  const town = [[0, 26, 34], [24, 20, 52], [42, 30, 28], [96, 24, 40], [118, 34, 26], [150, 20, 48], [168, 30, 32], [218, 22, 44], [238, 34, 28], [270, 24, 56], [292, 28, 36], [344, 24, 46], [366, 26, 30]];
  const wheel = x => `<circle cx="${x}" cy="207" r="11" fill="#0b1c3a"/><circle cx="${x}" cy="207" r="4.500" fill="#b9c8de"/>`;
  return `<svg class="scene" viewBox="0 0 390 236" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14305f"/><stop offset=".62" stop-color="#2f5c9f"/><stop offset="1" stop-color="#e9a077"/></linearGradient></defs>
<rect width="390" height="190" fill="url(#sk)"/><circle cx="318" cy="142" r="27" fill="#ffc79c"/>
<path d="M0 160c40-18 82-22 128-10s84-14 132-12 88 14 130 4v48H0z" fill="#4a6fa8"/>
<g fill="#274f8d">${town.map(([x, w, h]) => `<path d="M${x} ${182 - h}h${w}v${h}h-${w}z"/>`).join('')}<path d="M78 182v-76h10v76zM76 106h14v-5H76zM79 101l4-14 4 14z"/><path d="M196 182v-26a13 13 0 0126 0v26z"/><path d="M208 143v-8h2v8z"/></g>
<g fill="#ffc79c" opacity=".8">${town.flatMap(([x, w, h], i) => [0, 1, 2].filter(j => (i + j) % 3 && h > 14 + j * 12).map(j => `<path d="M${x + 5 + (i * 5 + j * 7) % (w - 11)} ${188 - h + j * 12}h4v5h-4z"/>`)).join('')}</g>
<path d="M0 180h390v10H0z" fill="#c98058"/>${palm(30, 186, .9)}${palm(356, 186, 1.05)}${palm(56, 187, .65)}
<path d="M0 188h390v48H0z" fill="#14305f"/><path d="M0 188h390v3H0z" fill="#ee7f37"/><path d="M-10 224h420" stroke="#e9eef6" stroke-width="3" stroke-dasharray="26 20" opacity=".6"/>
<path d="M104 215h206v4H104z" fill="#0b1c3a" opacity=".6"/>
<path d="M108 124h134v76H108z" fill="#f4f7fc"/><path d="M108 124h134v6H108z" fill="#d3deee"/><path d="M108 182h134v18H108z" fill="#ee7f37"/><path d="M160 176c14-6 21-17 20-30" fill="none" stroke="#ee7f37" stroke-width="6"/><path d="M171 148l9-13 9 13z" fill="#ee7f37"/>
<path d="M246 144h32c6 0 9 3 11 8l8 21 9 4c3 1 4 3 4 6v17h-64z" fill="#1f54a0"/><path d="M256 151h20c3 0 5 1 6 4l7 18h-33z" fill="#cfe0f7"/><path d="M302 184h8v7h-8z" fill="#ffc79c"/><path d="M242 196h70v7h-70zM106 199h140v5H106z" fill="#0b1c3a"/>
${wheel(134)}${wheel(162)}${wheel(280)}</svg>`;
}

const VB = [360, 210];
const routePoints = s => road(s.from, s.to).way.map(place);
function smooth(p) {
  let d = `M${p[0]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const q = [p[i - 1] || p[i], p[i], p[i + 1], p[i + 2] || p[i + 1]], k = 7;
    d += `C${[0, 1].map(j => (q[1][j] + (q[2][j] - q[0][j]) / k).toFixed(1))} ${[0, 1].map(j => (q[2][j] - (q[3][j] - q[1][j]) / k).toFixed(1))} ${q[2].map(v => v.toFixed(1))}`;
  }
  return d;
}
function routeMap(s) {
  const pts = routePoints(s), xs = pts.map(p => p[0]), ys = pts.map(p => -p[1]);
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  const k = Math.min((VB[0] - 90) / w, (VB[1] - 90) / h, 500);
  const ox = VB[0] / 2 - k * (Math.min(...xs) + w / 2), oy = VB[1] / 2 - k * (Math.min(...ys) + h / 2);
  const P = pts.map(p => [p[0] * k + ox, -p[1] * k + oy]), d = smooth(P), A = P[0], B = P[P.length - 1];
  const tag = (p, t) => { const y = p[1] > VB[1] - 50 ? p[1] - 13 : p[1] + 21; return `<text x="${Math.min(VB[0] - 44, Math.max(44, p[0]))}" y="${y}" text-anchor="middle">${t}</text>`; };
  return `<svg class="map" viewBox="0 0 ${VB}" data-p="${s.p}" role="img" aria-label="${L('خريطة مسار الشحنة', 'Shipment route map')}" preserveAspectRatio="xMidYMid slice"><path class="ld" transform="translate(${ox} ${oy}) scale(${k})" d="${LAND}"/><path class="rt" d="${d}"/><path class="dn" d="${d}"/><circle class="pt" cx="${A[0]}" cy="${A[1]}" r="5"/><circle class="pt" cx="${B[0]}" cy="${B[1]}" r="5"/>${s.from === s.to ? '' : tag(A, city(s.from))}${tag(B, city(s.to))}<g class="mk"><circle r="15"/><circle r="9"/></g></svg>`.replace(`0 0 ${VB}`, `0 0 ${VB.join(' ')}`);
}
function placeMarkers(root) {
  for (const m of root.querySelectorAll('.map:not(.net)')) {
    const dn = m.querySelector('.dn'), len = dn.getTotalLength(), at = len * +m.dataset.p, q = dn.getPointAtLength(at);
    dn.style.strokeDasharray = `${at} ${len + 9}`;
    m.querySelector('.mk').setAttribute('transform', `translate(${q.x} ${q.y})`);
  }
}
// Shown together with the main Tripoli office on the map.
const IN_TRIPOLI = ['andalus', 'tajoura'];
// All of Libya: roads, offices with the parcels waiting in each, and trucks on the way.
function networkMap(list) {
  const at = p => [20 + (p[0] - 12.4) * 27.5, 34 + (33.1 - p[1]) * 27.5], C = Object.fromEntries(Object.keys(CITIES).filter(k => !IN_TRIPOLI.includes(k)).map(k => [k, at(place(k))]));
  // The western offices are too close together at this scale, so they are spread out a little.
  Object.assign(C, { zuwara: [10, 35], sabratha: [23, 43], zawiya: [36, 48], tripoli: [53, 41] });
  const xy = k => C[k] || at(place(k));
  const held = k => list.filter(s => holds(s, k) || k === 'tripoli' && IN_TRIPOLI.some(o => holds(s, o))).length;
  const lab = { tripoli: [0, -14], zawiya: [0, 22], misrata: [15, -4, 'start'], sirte: [0, 24], benghazi: [-14, 4, 'end'], bayda: [0, -14], tobruk: [0, 24], sabha: [15, 5, 'start'], jufra: [10, 4, 'start'], ajdabiya: [-10, 5, 'end'], derna: [9, 1, 'start'], kufra: [0, -14] };
  const truck = s => {
    const P = road(s.from, s.to).way.map(xy), len = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1]));
    let left = s.p * len.reduce((a, b) => a + b, 0), i = 0;
    while (i < len.length - 1 && left > len[i]) left -= len[i++];
    const t = left / (len[i] || 1), q = [0, 1].map(j => P[i][j] + (P[i + 1][j] - P[i][j]) * t);
    return `<circle class="tk" cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="5.500"><title>${esc(s.id)}: ${route(s)}</title></circle>`;
  };
  return `<svg class="map net" viewBox="0 0 360 296" role="img" aria-label="${L('خريطة المكاتب والشحنات في الطريق', 'Map of offices and shipments on the road')}" preserveAspectRatio="xMidYMid slice"><path class="ld" transform="translate(${20 - 12.4 * 27.5} ${34 + 33.1 * 27.5}) scale(27.5)" d="${LAND}"/><path class="rd" d="${ROADS.map(([a, b]) => `M${xy(a)}L${xy(b)}`).join('')}"/>${list.filter(s => s.stage === 2).map(truck).join('')}${Object.keys(C).map(k => { const [x, y] = C[k], [dx, dy, an] = lab[k] || [], h = held(k); return `<circle class="bn" cx="${x}" cy="${y}" r="${h ? 9.5 : 4.5}"><title>${city(k)}</title></circle>${h ? `<text class="ct" x="${x}" y="${y + 4}" text-anchor="middle">${h}</text>` : ''}${lab[k] ? `<text direction="ltr" x="${x + dx}" y="${y + dy}" text-anchor="${an || 'middle'}">${city(k)}</text>` : ''}`; }).join('')}</svg>`;
}
