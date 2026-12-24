// Drawn artwork: icons, the road scene and the route map.
const ICONS = {
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', box: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8', plus: 'M12 5v14M5 12h14',
  wallet: 'M4 7h14a2 2 0 012 2v9a2 2 0 01-2 2H6a2 2 0 01-2-2zM4 7l11-3v3M16 13.5h.01', user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM5 20c0-4 3-6 7-6s7 2 7 6',
  bell: 'M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4', search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM16 16l5 5', back: 'M5 12h14M12 5l7 7-7 7', next: 'M14 6l-6 6 6 6',
  bolt: 'M13 3L5 14h6l-1 7 8-11h-6z', truck: 'M2 6h12v11H2zM14 10h4l4 4v3h-8M6.500 19.500a2 2 0 100-4 2 2 0 000 4zM17.500 19.500a2 2 0 100-4 2 2 0 000 4z',
  store: 'M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-5h4v5', calc: 'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1', check: 'M5 12.500l4.500 4.500L19 7.500', globe: 'M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18z', share: 'M12 15V4M8 7.500L12 4l4 3.500M5 13v7h14v-7',
};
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
  const k = Math.min((VB[0] - 90) / w, (VB[1] - 90) / h, 200);
  const ox = VB[0] / 2 - k * (Math.min(...xs) + w / 2), oy = VB[1] / 2 - k * (Math.min(...ys) + h / 2);
  const P = pts.map(p => [p[0] * k + ox, -p[1] * k + oy]), d = smooth(P), A = P[0], B = P[P.length - 1];
  const tag = (p, t) => { const y = p[1] > VB[1] - 50 ? p[1] - 13 : p[1] + 21; return `<text x="${Math.min(VB[0] - 44, Math.max(44, p[0]))}" y="${y}" text-anchor="middle">${t}</text>`; };
  return `<svg class="map" viewBox="0 0 ${VB}" data-p="${s.p}" role="img" aria-label="${L('خريطة مسار الشحنة', 'Shipment route map')}" preserveAspectRatio="xMidYMid slice"><path class="ld" transform="translate(${ox} ${oy}) scale(${k})" d="${LAND}"/><path class="rt" d="${d}"/><path class="dn" d="${d}"/><circle class="pt" cx="${A[0]}" cy="${A[1]}" r="5"/><circle class="pt" cx="${B[0]}" cy="${B[1]}" r="5"/>${s.from === s.to ? '' : tag(A, city(s.from))}${tag(B, city(s.to))}<g class="mk"><circle r="15"/><circle r="9"/></g></svg>`.replace(`0 0 ${VB}`, `0 0 ${VB.join(' ')}`);
}
function placeMarkers(root) {
  for (const m of root.querySelectorAll('.map')) {
    const dn = m.querySelector('.dn'), len = dn.getTotalLength(), at = len * +m.dataset.p, q = dn.getPointAtLength(at);
    dn.style.strokeDasharray = `${at} ${len + 9}`;
    m.querySelector('.mk').setAttribute('transform', `translate(${q.x} ${q.y})`);
  }
}
