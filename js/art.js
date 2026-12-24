// Drawn artwork: icons, the port scene and the route map.
const ICONS = {
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', box: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8', plus: 'M12 5v14M5 12h14',
  wallet: 'M4 7h14a2 2 0 012 2v9a2 2 0 01-2 2H6a2 2 0 01-2-2zM4 7l11-3v3M16 13.5h.01', user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM5 20c0-4 3-6 7-6s7 2 7 6',
  bell: 'M6 16V11a6 6 0 0112 0v5l2 2H4zM10 21h4', search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM16 16l5 5', back: 'M5 12h14M12 5l7 7-7 7', next: 'M14 6l-6 6 6 6',
  sea: 'M3 14h18l-2.5 5h-13zM6 14V9h12v5M9 9V5h5v4', air: 'M21 4c-1.500-1.500-3.500-.5-4.500.5L13 8 4 5.500 2.500 7l7.500 4-3.500 3.500-2.500-.5L3 15l3.500 2.500L9 21l1-1-.5-2.500L13 14l4 7.500 1.500-1.500L16 11l3.500-3.500C20.500 6.500 22 5 21 4z', land: 'M2 6h12v11H2zM14 10h4l4 4v3h-8M6.500 19.500a2 2 0 100-4 2 2 0 000 4zM17.500 19.500a2 2 0 100-4 2 2 0 000 4z',
  pin: 'M12 21s7-6.500 7-11.500a7 7 0 10-14 0C5 14.500 12 21 12 21zM12 12a2.500 2.500 0 100-5 2.500 2.500 0 000 5z', cart: 'M3 4h3l2.500 11h9L20 8H7M9.500 20h.01M16.500 20h.01', store: 'M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-5h4v5', calc: 'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1', check: 'M5 12.500l4.500 4.500L19 7.500', globe: 'M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18z', share: 'M12 15V4M8 7.500L12 4l4 3.500M5 13v7h14v-7',
};
const icon = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;

function portScene() {
  const cols = ['#ee7f37', '#2b66bd', '#e9eef6', '#f4a56d', '#1f54a0', '#c9602a'];
  let stack = '';
  [3, 4, 5, 5, 4, 5, 4, 3].forEach((h, c) => {
    for (let r = 0; r < h; r++) {
      const x = 128 + c * 25, y = 160 - r * 11, f = cols[(c * 5 + r * 7 + (c * r) % 3) % 6];
      stack += `<rect x="${x}" y="${y}" width="24" height="10" fill="${f}"/><path d="M${x} ${y + 8}h24v2h-24z" fill="#0b1f42" opacity=".28"/><path d="M${x + 6} ${y + 1.5}v6M${x + 12} ${y + 1.5}v6M${x + 18} ${y + 1.5}v6" stroke="#0b1f42" stroke-width=".8" opacity=".3"/>`;
    }
  });
  const crane = (x, s, f) => `<g transform="translate(${x} 176) scale(${s})" fill="none" stroke="${f}" stroke-width="4"><path d="M0 0V-92M34 0V-92M-3-92H37M0-50H34M0-50L34-92M17-92V-128"/><path d="M-78-92H62" stroke-width="5"/><path d="M17-128L-72-92M17-128L58-92" stroke-width="1.800"/><path d="M-46-90V-58" stroke-width="1.200"/><path d="M-58-58h24v9h-24z" fill="${f}" stroke="none"/><path d="M48-92h14v12H48z" fill="${f}" stroke="none"/></g>`;
  return `<svg class="scene" viewBox="0 0 390 236" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14305f"/><stop offset=".62" stop-color="#2f5c9f"/><stop offset="1" stop-color="#e9a077"/></linearGradient><linearGradient id="wa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a5594"/><stop offset="1" stop-color="#102a55"/></linearGradient><linearGradient id="hu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d3f78"/><stop offset="1" stop-color="#0c2145"/></linearGradient></defs>
<rect width="390" height="190" fill="url(#sk)"/><circle cx="66" cy="164" r="27" fill="#ffc79c"/>
<path d="M0 176c30-9 52-6 84-10s60 3 98-2 90-4 124 0 60-3 84 2v24H0z" fill="#4a6fa8"/>
${crane(330, .72, '#3c66a6')}${crane(82, .62, '#3c66a6')}${crane(356, 1.02, '#1c3f7a')}
<rect y="184" width="390" height="52" fill="url(#wa)"/><path d="M40 191h54M48 197h38M56 203h22M62 209h11" stroke="#ffc79c" stroke-width="2" opacity=".75"/>
${stack}
<path d="M331 171V122h22v49z" fill="#eef2f8"/><path d="M344 122h9v49h-9z" fill="#b9c8de"/><path d="M328 122h28v-7h-28z" fill="#fff"/><path d="M333 128h17v4h-17zM333 138h17v3h-17zM333 147h17v3h-17z" fill="#1c3f7a"/><path d="M338 115v-13h10v13z" fill="#ee7f37"/>
<path d="M92 164c10 4 20 7 32 7h238l-9 33H118c-12-8-21-22-26-40z" fill="url(#hu)"/><path d="M109 194c3 4 6 7 9 10h235l3-10z" fill="#ee7f37"/><path d="M124 171h238l-1 3H132z" fill="#4c7cc4"/>
<path d="M78 206c30-5 60 3 92-1s70 4 110 0 70 2 110 0v31H78z" fill="#14305f" opacity=".75"/><path d="M20 219h60M130 214h70M240 222h90M90 228h46" stroke="#5b86c4" stroke-width="1.500" opacity=".6"/></svg>`;
}

const VB = [360, 210];
function routePoints(s) {
  const a = ORIGINS[s.from].at, b = DESTS[s.to].at;
  if (s.mode === 'air') {
    const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + Math.abs(a[0] - b[0]) * .16];
    return Array.from({ length: 31 }, (_, i) => { const t = i / 30, u = 1 - t; return [0, 1].map(k => u * u * a[k] + 2 * u * t * c[k] + t * t * b[k]); });
  }
  let mid = LANES[s.from][s.mode];
  // The coast road passes Benghazi first and Misrata before Tripoli.
  if (s.from === 'cairo') mid = mid.slice(0, { benghazi: 5, misrata: 9, tripoli: 10 }[s.to]);
  if (s.from === 'tunis') mid = [...mid, ...[[13.2, 32.8], [15.1, 32.3], [16.6, 31.1], [18.5, 30.4], [20.2, 30.75]].slice(0, { tripoli: 0, misrata: 1, benghazi: 5 }[s.to])];
  return [a, ...mid, b];
}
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
  const k = Math.min((VB[0] - 90) / w, (VB[1] - 90) / h);
  const ox = VB[0] / 2 - k * (Math.min(...xs) + w / 2), oy = VB[1] / 2 - k * (Math.min(...ys) + h / 2);
  const P = pts.map(p => [p[0] * k + ox, -p[1] * k + oy]), d = smooth(P), A = P[0], B = P[P.length - 1];
  const tag = (p, t) => { const y = p[1] > VB[1] - 50 ? p[1] - 13 : p[1] + 21; return `<text x="${Math.min(VB[0] - 44, Math.max(44, p[0]))}" y="${y}" text-anchor="middle">${t}</text>`; };
  const name = o => L(...o.n).split(/،|,/)[0];
  return `<svg class="map" viewBox="0 0 ${VB}" data-p="${s.p}" role="img" aria-label="${L('خريطة مسار الشحنة', 'Shipment route map')}" preserveAspectRatio="xMidYMid slice"><path class="ld" transform="translate(${ox} ${oy}) scale(${k})" d="${LAND}"/><path class="rt" d="${d}"/><path class="dn" d="${d}"/><circle class="pt" cx="${A[0]}" cy="${A[1]}" r="5"/><circle class="pt" cx="${B[0]}" cy="${B[1]}" r="5"/>${tag(A, name(ORIGINS[s.from]))}${tag(B, name(DESTS[s.to]))}<g class="mk"><circle r="15"/><circle r="9"/></g></svg>`.replace(`0 0 ${VB}`, `0 0 ${VB.join(' ')}`);
}
function placeMarkers(root) {
  for (const m of root.querySelectorAll('.map')) {
    const dn = m.querySelector('.dn'), len = dn.getTotalLength(), at = len * +m.dataset.p, q = dn.getPointAtLength(at);
    dn.style.strokeDasharray = `${at} ${len + 9}`;
    m.querySelector('.mk').setAttribute('transform', `translate(${q.x} ${q.y})`);
  }
}
