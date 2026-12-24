const KEY = 'oya-demo-2', $ = q => document.querySelector(q), DAY = 864e5;
const fresh = () => ({ lang: 'ar', at: 'home', id: null, trail: [], filter: 'active', step: 0, seen: false, balance: WALLET.reduce((t, x) => t + x.a, 0), list: structuredClone(SHIPMENTS), log: structuredClone(WALLET), born: Date.now(), q: '', err: '', d: draft() });
const draft = () => ({ from: 'tripoli', to: 'benghazi', mode: 'standard', cargo: 'parcel', pcs: 1, kg: 5, l: 40, w: 30, h: 20, name: '', phone: '', pickup: false, paddr: '', door: false, addr: '' });
let S = fresh();
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && Date.now() - o.born < 7 * DAY) S = { ...S, ...o }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

const L = (ar, en) => S.lang === 'ar' ? ar : en;
const T = p => L(...p);
const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const n = v => `<span class="num">${esc(v)}</span>`;
const fmt = v => (+v).toLocaleString('en-US', { maximumFractionDigits: 2 });
const lyd = (v, sign = '') => L(`${n(sign + fmt(v))} د.ل`, n(`${sign}${fmt(v)} LYD`));
const date = off => new Date(S.born + off * DAY).toLocaleDateString(L('ar-LY-u-nu-latn', 'en-GB'), { day: 'numeric', month: 'long' });
const byId = id => S.list.find(s => s.id === id);
const title = s => esc(T(s.title));
const city = k => T(CITIES[k].n);
const route = s => s.from === s.to ? L(`داخل ${city(s.from)}`, `Within ${city(s.from)}`) : L(`من ${city(s.from)} إلى ${city(s.to)}`, `${city(s.from)} to ${city(s.to)}`);
const status = s => `<span class="st ${s.stage === LAST ? 'done' : ''}">${T(STAGES[s.stage])}</span>`;

// Shortest way along ROADS between two cities, as the place names passed on the way.
const place = k => CITIES[k]?.at || JUNCTIONS[k];
function km(a, b) {
  const [x, y] = [place(a), place(b)], c = Math.cos((x[1] + y[1]) / 2 * Math.PI / 180);
  return Math.hypot((x[0] - y[0]) * c, x[1] - y[1]) * 111 * 1.1;
}
function road(from, to) {
  const best = { [from]: { km: 0, way: [from] } }, todo = [from];
  while (todo.length) {
    const a = todo.shift();
    for (const e of ROADS) if (e.includes(a)) {
      const b = e[0] === a ? e[1] : e[0], d = best[a].km + km(a, b);
      if (!best[b] || d < best[b].km) { best[b] = { km: d, way: [...best[a].way, b] }; todo.push(b); }
    }
  }
  return best[to];
}
function quote(d) {
  const v = [d.pcs, d.kg, d.l, d.w, d.h].map(Number);
  if (v.some(x => !(x > 0))) return null;
  const [pcs, kg, l, w, h] = v, cbm = pcs * l * w * h / 1e6, dist = road(d.from, d.to).km, fast = d.mode === 'express';
  const billed = Math.max(kg, cbm * 1e6 / VOLUMETRIC);
  const base = RATE.base + dist * RATE.perKm + Math.max(0, billed - BASE_KG) * (RATE.kg + dist * RATE.kgPerKm);
  const lo = fast ? 1 + Math.floor(dist / 900) : 2 + Math.floor(dist / 500);
  return { cbm, billed, lo, hi: fast ? lo : lo + 1, total: Math.round(base * (fast ? RATE.express : 1)) + (d.door ? DOOR_FEE : 0) + (d.pickup ? PICKUP_FEE : 0) };
}
const span = q => q.lo < q.hi ? L(`${n(q.lo + '-' + q.hi)} أيام`, `${n(q.lo + '-' + q.hi)} days`) : q.lo === 1 ? L('يوم واحد', '1 day') : q.lo === 2 ? L('يومان', '2 days') : L(`${n(q.lo)} أيام`, `${n(q.lo)} days`);
function priceBox() {
  const q = quote(S.d), d = S.d;
  if (!q) return `<p>${L('أدخل الوزن والأبعاد لعرض السعر.', 'Enter the weight and dimensions to see the price.')}</p>`;
  const extra = [d.pickup && L(`الاستلام منك ${lyd(PICKUP_FEE)}`, `${lyd(PICKUP_FEE)} pickup`), d.door && L(`التوصيل ${lyd(DOOR_FEE)}`, `${lyd(DOOR_FEE)} delivery`)].filter(Boolean).join(L(' و', ' and '));
  return `<div><span class="dim">${L('السعر التقديري', 'Estimated price')}</span><br><strong>${lyd(q.total)}</strong></div><div class="end">${span(q)}</div><p class="dim">${L(`الوزن المحتسب: ${n(q.billed.toFixed(1))} كجم`, `Chargeable weight: ${n(q.billed.toFixed(1) + ' kg')}`)}${extra ? L(`، ويشمل ${extra}`, `, includes ${extra}`) : ''}</p>`;
}

const bar = t => `<header class="bar"><button data-act="back" aria-label="${L('رجوع', 'Back')}">${icon('back', 'flip')}</button><h1>${t}</h1></header>`;
const shipRow = s => `<li><button class="row" data-open="${esc(s.id)}">${icon(MODES[s.mode].i)}<span><b>${title(s)}</b><span class="dim">${route(s)}</span></span><span class="end">${status(s)}<br><span class="dim num">${esc(s.id)}</span></span></button></li>`;
const field = (k, t, a = '') => `<label class="f">${t}<input id="d-${k}" data-d="${k}" value="${esc(S.d[k])}" ${a}></label>`;
const numField = (k, t) => field(k, t, 'type="number" inputmode="decimal" min="0" dir="ltr"');

const V = {
  home() {
    const live = S.list.find(s => s.stage > 1 && s.stage < LAST) || S.list[0];
    return `<section class="hero">${roadScene()}<div class="top"><img src="assets/logo-white.svg" alt="${L('أويا السبق', 'Oya Al Sabaq')}"><button data-act="lang">${L('EN', 'AR')}</button><button class="${S.seen ? '' : 'dot'}" data-go="alerts" aria-label="${L('الإشعارات', 'Notifications')}">${icon('bell')}</button></div>
<h1>${L('أهلًا محمد، أين شحنتك؟', 'Hi Mohamed, where is your shipment?')}</h1><form class="track" data-form="track"><input id="track-code" aria-label="${L('رقم الشحنة', 'Shipment number')}" placeholder="${L('أدخل رقم الشحنة', 'Enter a shipment number')}" value="${esc(S.q)}" autocomplete="off"><button aria-label="${L('تتبع', 'Track')}">${icon('search')}</button></form></section>
<div class="quick">${[['calc', 'data-go="quote"', L('احسب السعر', 'Get a price')], ['truck', 'data-act="pickup"', L('اطلب مندوبًا', 'Book a pickup')], ['store', 'data-go="branches"', L('الفروع', 'Branches')]].map(([i, g, t]) => `<button ${g}>${icon(i)}${t}</button>`).join('')}</div>
<div class="sheet"><div class="hd"><h2>${L('في الطريق إليك', 'On its way to you')}</h2></div><button class="live" data-open="${esc(live.id)}">${routeMap(live)}<span class="b"><b>${title(live)}</b><span class="end">${status(live)}</span><span class="dim">${route(live)}</span><span class="dim end">${L('الوصول', 'Arrives')} ${date(live.eta)}</span></span></button>
<div class="hd"><h2>${L('شحنات أخرى', 'Other shipments')}</h2><button class="link" data-go="shipments">${L('عرض الكل', 'See all')}</button></div><ul class="rows">${S.list.filter(s => s !== live).slice(0, 3).map(shipRow).join('')}</ul></div>`;
  },
  shipments() {
    const f = { active: s => s.stage < LAST, unpaid: s => !s.paid, done: s => s.stage === LAST }, list = S.list.filter(f[S.filter]);
    return `<div class="page"><h1>${L('شحناتي', 'My shipments')}</h1><div class="sheet"><div class="chips">${[['active', L('الحالية', 'Active')], ['unpaid', L('غير مدفوعة', 'Unpaid')], ['done', L('تم تسليمها', 'Delivered')]].map(([k, t]) => `<button class="${S.filter === k ? 'on' : ''}" aria-pressed="${S.filter === k}" data-set="filter:${k}">${t} ${n(S.list.filter(f[k]).length)}</button>`).join('')}</div>
<ul class="rows">${list.map(shipRow).join('') || `<li class="row dim">${L('لا توجد شحنات هنا.', 'No shipments here.')}</li>`}</ul></div></div>`;
  },
  detail() {
    const s = byId(S.id) || S.list[0];
    return `${bar(title(s))}${routeMap(s)}<div class="sheet"><div class="hd"><div>${status(s)}<h2 class="num">${esc(s.id)}</h2></div><div class="end"><span class="dim">${s.stage === LAST ? L('سُلّمت في', 'Delivered') : L('الوصول المتوقع', 'Expected')}</span><h2>${date(s.eta)}</h2></div></div>
${s.paid ? '' : `<button class="btn" data-pay="${esc(s.id)}">${icon('wallet')}${L('ادفع', 'Pay')} ${lyd(s.price)} ${L('من المحفظة', 'from wallet')}</button>`}<button class="btn alt" data-act="share">${icon('share')}${L('انسخ رقم التتبع', 'Copy tracking number')}</button>
<h2 class="t">${L('مراحل الشحنة', 'Progress')}</h2><ol class="tl">${STAGES.map((g, i) => `<li class="${i <= s.stage ? 'ok' : ''} ${i === s.stage && i < LAST ? 'now' : ''}"><b>${T(g)}</b>${s.days[i] == null ? '' : `<span>${date(-s.days[i])}</span>`}</li>`).join('')}</ol>
<h2 class="t">${L('تفاصيل الشحنة', 'Details')}</h2><dl class="facts">${[[L('المسار', 'Route'), route(s)], [L('الخدمة', 'Service'), T(MODES[s.mode].n)], [L('عدد القطع', 'Pieces'), n(s.pcs)], [L('الوزن', 'Weight'), L(`${n(s.kg)} كجم`, `${n(s.kg)} kg`)], [L('الحجم', 'Volume'), L(`${n(s.cbm)} م³`, `${n(s.cbm)} m³`)], [L('المستلم', 'Recipient'), esc(T(s.to_name))], [L('الاستلام من المرسل', 'Collection'), s.pickup ? L('مندوب من الباب', 'Courier pickup') : L('تسليم في الفرع', 'Branch drop-off')], [L('التسليم', 'Delivery'), s.door ? L('إلى الباب', 'To the door') : L('استلام من الفرع', 'Branch pick-up')], [L('التكلفة', 'Cost'), `${lyd(s.price)} ${s.paid ? L('مدفوعة', 'paid') : L('غير مدفوعة', 'unpaid')}`]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>`;
  },
  // The first wizard step doubles as the price calculator.
  quote: () => wizard(0, true),
  ship: () => wizard(S.step),
  booked() {
    const s = byId(S.id) || S.list[0];
    return `<div class="done">${icon('check')}<h1>${L('تم إنشاء شحنتك', 'Your shipment is booked')}</h1><p class="code num">${esc(s.id)}</p><p class="dim">${L('اكتب هذا الرقم على كل قطعة.', 'Write this number on every piece.')}</p></div><div class="sheet"><article class="next">${icon(s.pickup ? 'truck' : 'store')}<span><b>${s.pickup ? L('سيتصل بك المندوب', 'Our courier will call you') : L(`سلّم شحنتك في فرع ${city(s.from)}`, `Drop it off at our ${city(s.from)} branch`)}</b><span class="dim">${s.pickup ? L('لتحديد موعد الاستلام من عنوانك.', 'To agree a time to collect from your address.') : T(HOURS)}</span></span></article><button class="btn" data-open="${esc(s.id)}">${L('تتبع الشحنة', 'Track shipment')}</button><button class="btn alt" data-go="home">${L('العودة للرئيسية', 'Back to home')}</button></div>`;
  },
  wallet() {
    const due = S.list.filter(s => !s.paid);
    return `<div class="page"><h1>${L('المحفظة', 'Wallet')}</h1></div><section class="bal"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 54c17-8 26-24 24-42" fill="none" stroke="#ee7f37" stroke-width="7"/><path d="M34 16L44 1l11 14z" fill="#ee7f37"/></svg><span class="dim">${L('رصيدك المتاح', 'Available balance')}</span><strong>${lyd(S.balance)}</strong></section>
<div class="sheet"><button class="btn alt" data-act="topup">${icon('plus')}${L('جرّب شحن', 'Try a')} ${lyd(200)} ${L('', 'top-up')}</button>
<h2 class="t">${L('مستحقات الدفع', 'To pay')}</h2><ul class="rows">${due.map(s => `<li><button class="row" data-pay="${esc(s.id)}">${icon(MODES[s.mode].i)}<span><b>${title(s)}</b><span class="dim num">${esc(s.id)}</span></span><span class="end"><b>${lyd(s.price)}</b><span class="link">${L('ادفع', 'Pay')}</span></span></button></li>`).join('') || `<li class="row dim">${L('لا توجد مبالغ مستحقة.', 'Nothing to pay.')}</li>`}</ul>
<h2 class="t">${L('الحركات', 'Activity')}</h2><ul class="rows">${S.log.map(x => `<li class="row"><span><b>${esc(T(x.t))}</b><span class="dim">${date(-x.d)}</span></span><span class="${x.a > 0 ? 'plus' : 'minus'}">${lyd(Math.abs(x.a), x.a > 0 ? '+' : '-')}</span></li>`).join('')}</ul></div>`;
  },
  account() {
    return `<div class="page"><h1>${L('محمد سالم', 'Mohamed Salem')}</h1><div class="sheet"><p class="dim">${L('رقم العميل', 'Customer number')} ${n('OYA-2047')}</p><ul class="rows" style="margin-top:14px">${[['store', 'branches', L('الفروع', 'Branches')], ['bell', 'alerts', L('الإشعارات', 'Notifications')]].map(([i, g, t]) => `<li><button class="row" data-go="${g}">${icon(i)}<span><b>${t}</b></span></button></li>`).join('')}<li><button class="row" data-act="lang">${icon('globe')}<span><b>${L('English', 'العربية')}</b></span></button></li></ul>
<button class="btn alt" data-act="reset">${L('إعادة ضبط النموذج', 'Reset the demo')}</button><p class="note">${L('هذا نموذج تجريبي. الأسعار والفروع والشحنات أمثلة فقط، ولا يُرسل أي شيء.', 'This is a demo. Prices, branches and shipments are samples, and nothing is sent.')}</p></div></div>`;
  },
  branches: () => `${bar(L('الفروع', 'Branches'))}<div class="sheet"><ul class="rows">${Object.keys(CITIES).map(k => `<li class="row">${icon('store')}<span><b>${city(k)}</b><span class="dim">${T(HOURS)}</span></span></li>`).join('')}</ul><p class="note">${L('فروع ومواعيد تجريبية.', 'Sample branches and hours.')}</p></div>`,
  alerts: () => `${bar(L('الإشعارات', 'Notifications'))}<div class="sheet"><ul class="rows">${S.list.filter(s => s.stage < LAST).map(s => `<li><button class="row" data-open="${esc(s.id)}">${icon(MODES[s.mode].i)}<span><b>${title(s)}: ${T(STAGES[s.stage])}</b><span class="dim">${date(-(s.days[s.stage] || 0))}</span></span></button></li>`).join('')}</ul></div>`,
};
const toggle = (k, t, sub) => `<button type="button" class="tog" role="switch" aria-checked="${S.d[k]}" data-act="${k}"><span><b>${t}</b><br><span class="dim">${sub}</span></span></button>`;

function wizard(step, calc) {
  const d = S.d, sel = (k, o) => `<select id="d-${k}" data-pick="${k}">${Object.entries(o).map(([v, x]) => `<option value="${v}" ${d[k] === v ? 'selected' : ''}>${T(x.n || x)}</option>`).join('')}</select>`;
  const price = `<section class="price" id="price">${priceBox()}</section>`;
  const body = [
    () => `<label class="f">${L('من', 'From')}${sel('from', CITIES)}</label><label class="f">${L('إلى', 'To')}${sel('to', CITIES)}</label><div class="pick">${Object.keys(MODES).map(m => `<button type="button" class="${d.mode === m ? 'on' : ''}" aria-pressed="${d.mode === m}" data-set="d.mode:${m}">${icon(MODES[m].i)}${T(MODES[m].n)}<small>${T(MODES[m].hint)}</small></button>`).join('')}</div>
<h2 class="t">${L('الوزن والحجم', 'Weight and size')}</h2><div class="tri">${numField('pcs', L('عدد القطع', 'Pieces'))}<div style="grid-column:span 2">${numField('kg', L('الوزن الكلي (كجم)', 'Total weight (kg)'))}</div></div><div class="tri">${numField('l', L('الطول (سم)', 'Length (cm)'))}${numField('w', L('العرض (سم)', 'Width (cm)'))}${numField('h', L('الارتفاع (سم)', 'Height (cm)'))}</div><p class="dim">${L('الأبعاد لكل قطعة.', 'Dimensions are per piece.')}</p>`,
    () => `<h2 class="t" style="margin-top:0">${L('ماذا تشحن؟', 'What are you shipping?')}</h2><div class="chips" style="margin-bottom:20px">${Object.entries(CARGO).map(([k, t]) => `<button type="button" class="${d.cargo === k ? 'on' : ''}" aria-pressed="${d.cargo === k}" data-set="d.cargo:${k}">${T(t)}</button>`).join('')}</div>${field('name', L('اسم المستلم', 'Recipient name'), 'autocomplete="off"')}${field('phone', L('هاتف المستلم', 'Recipient phone'), 'type="tel" dir="ltr" autocomplete="off" placeholder="09X XXX XXXX"')}${toggle('pickup', L('استلام من عندك', 'Collect from your door'), L('يأتي المندوب إليك بدلًا من ذهابك إلى الفرع', 'A courier comes to you, no branch visit'))}${d.pickup ? field('paddr', L('عنوان الاستلام', 'Pickup address'), 'autocomplete="off"') : ''}${toggle('door', L('توصيل إلى الباب', 'Deliver to the door'), L('بدلًا من الاستلام من الفرع', 'Instead of branch pick-up'))}${d.door ? field('addr', L('عنوان المستلم', 'Recipient address'), 'autocomplete="off"') : ''}`,
    () => `<dl class="facts">${[[L('المسار', 'Route'), route(d)], [L('الخدمة', 'Service'), T(MODES[d.mode].n)], [L('البضاعة', 'Goods'), T(CARGO[d.cargo])], [L('القطع والوزن', 'Pieces and weight'), L(`${n(d.pcs)} قطعة، ${n(d.kg)} كجم`, `${n(d.pcs)}, ${n(d.kg)} kg`)], [L('المستلم', 'Recipient'), esc(d.name)], [L('الهاتف', 'Phone'), n(d.phone)], [L('الاستلام من المرسل', 'Collection'), d.pickup ? esc(d.paddr) : L('تسليم في الفرع', 'Branch drop-off')], [L('التسليم', 'Delivery'), d.door ? esc(d.addr) : L('استلام من الفرع', 'Branch pick-up')]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="note">${L('يُؤكد السعر النهائي بعد القياس في الفرع.', 'The final price is confirmed after measuring at the branch.')}</p>`,
  ][step]();
  return `${bar(calc ? L('احسب السعر', 'Get a price') : [L('الشحنة والمسار', 'Route and size'), L('البضاعة والمستلم', 'Goods and recipient'), L('مراجعة وتأكيد', 'Review and confirm')][step])}${calc ? '' : `<div class="steps" aria-label="${step + 1}/3">${[0, 1, 2].map(i => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>`}<form class="sheet" data-form="wizard" novalidate style="padding-top:18px">${body}${price}${S.err ? `<p class="err" role="alert">${S.err}</p>` : ''}<button class="btn">${calc ? L('احجز هذه الشحنة', 'Book this shipment') : step < 2 ? L('متابعة', 'Continue') : L('تأكيد الحجز', 'Confirm booking')}</button>${step ? '' : `<p class="note">${L('أسعار تجريبية للعرض فقط.', 'Sample rates, for the demo only.')}</p>`}</form>`;
}

function render(top) {
  const el = $('#screen'), y = el.scrollTop, r = document.documentElement;
  r.lang = S.lang; r.dir = L('rtl', 'ltr');
  if (!V[S.at]) S.at = 'home';
  el.innerHTML = V[S.at]();
  placeMarkers(el);
  el.scrollTop = top ? 0 : y;
  const tab = { detail: 'shipments', booked: 'ship', quote: 'home', alerts: 'home' }[S.at] || S.at;
  $('#tabs').innerHTML = [['home', 'home', L('الرئيسية', 'Home')], ['box', 'shipments', L('شحناتي', 'Shipments')], ['plus', 'ship', L('شحنة جديدة', 'New shipment')], ['wallet', 'wallet', L('المحفظة', 'Wallet')], ['user', 'account', L('حسابي', 'Account')]].map(([i, g, t]) => `<button data-go="${g}" class="${tab === g ? 'on' : ''} ${g === 'ship' ? 'add' : ''}" ${tab === g ? 'aria-current="page"' : ''} ${g === 'ship' ? `aria-label="${t}"` : ''}>${icon(i)}${g === 'ship' ? '' : t}</button>`).join('');
  $('#tour').innerHTML = `<img src="assets/logo-white.svg" alt=""><h1>${L('كل شحناتك داخل ليبيا في تطبيق واحد', 'Every shipment across Libya in one app')}</h1><p>${L('نموذج تفاعلي لتطبيق أويا السبق. اضغط على الهاتف، أو ابدأ من هنا.', 'An interactive demo of the Oya Al Sabaq app. Tap the phone, or start here.')}</p><ul>${[['truck', 'detail', L('تتبع شحنة على الخريطة', 'Track a shipment on the map'), L('كل مرحلة من الاستلام إلى التسليم', 'Every stage from collection to delivery')], ['calc', 'quote', L('احسب سعر الشحن', 'Price a shipment'), L('بين المدن الليبية، عادي أو سريع', 'Between Libyan cities, standard or express')], ['plus', 'ship', L('أنشئ شحنة جديدة', 'Book a new shipment'), L('ثلاث خطوات ورقم تتبع فوري', 'Three steps and an instant tracking number')], ['wallet', 'wallet', L('ادفع من المحفظة', 'Pay from the wallet'), L('الرصيد والمستحقات والحركات', 'Balance, amounts due and activity')]].map(([i, g, t, s]) => `<li><button data-go="${g}">${icon(i)}<span><b>${t}</b><small>${s}</small></span></button></li>`).join('')}</ul><p class="note">${L('الأسعار والفروع والشحنات أمثلة فقط.', 'Prices, branches and shipments are samples.')}</p>`;
  save();
}
function go(to, id) {
  if (to !== S.at) S.trail = [...S.trail, [S.at, S.id]].slice(-12);
  S.at = to; S.err = '';
  if (['home', 'shipments', 'wallet', 'account'].includes(to)) S.trail = [];
  if (to === 'detail') S.id = id || S.list[0].id;
  if (to === 'booked') S.id = id;
  if (to === 'ship') S.step = 0;
  if (to === 'alerts') S.seen = true;
  render(true);
}
let timer;
function toast(t) { const e = $('#toast'); e.innerHTML = t; e.classList.add('show'); clearTimeout(timer); timer = setTimeout(() => e.classList.remove('show'), 2600); }
async function copy(t) { try { await navigator.clipboard.writeText(t); toast(L('تم النسخ', 'Copied')); } catch { toast(L('تعذر النسخ، حدد النص وانسخه يدويًا.', 'Could not copy. Select the text and copy it.')); } }

const ACT = {
  back() {
    S.err = '';
    if (S.at === 'ship' && S.step) { S.step--; return render(true); }
    [S.at, S.id] = S.trail.pop() || ['home', null]; render(true);
  },
  lang() { S.lang = L('en', 'ar'); S.err = ''; render(); },
  door() { S.d.door = !S.d.door; render(); },
  // From the home screen this starts a new shipment with pickup already on.
  pickup() { if (S.at === 'home') { S.d.pickup = true; return go('ship'); } S.d.pickup = !S.d.pickup; render(); },
  share() { copy(S.id); },
  topup() { S.balance += 200; S.log.unshift({ t: ['شحن رصيد تجريبي', 'Demo top-up'], d: 0, a: 200 }); render(); toast(L('أضيف الرصيد', 'Balance added')); },
  reset() { const lang = S.lang; S = { ...fresh(), lang }; render(true); },
};
function pay(id) {
  const s = byId(id);
  if (s.paid) return;
  if (S.balance < s.price) { if (S.at !== 'wallet') go('wallet'); return toast(L('الرصيد لا يكفي. اشحن المحفظة أولًا.', 'Not enough balance. Top up first.')); }
  S.balance = Math.round((S.balance - s.price) * 100) / 100; s.paid = true;
  S.log.unshift({ t: [`دفع الشحنة ${id}`, `Payment for ${id}`], d: 0, a: -s.price });
  render(); toast(L('تم الدفع', 'Paid'));
}
const FORM = {
  track() {
    const c = S.q.trim().toUpperCase(), s = S.list.find(x => x.id === c || x.id === 'OYA-' + c);
    if (!s) return toast(c ? L('لم نجد هذا الرقم. جرّب OYA-48213.', 'Number not found. Try OYA-48213.') : L('أدخل رقم الشحنة، مثل OYA-48213.', 'Enter a number, such as OYA-48213.'));
    S.q = ''; go('detail', s.id);
  },
  wizard() {
    const d = S.d, q = quote(d), step = S.at === 'quote' ? 0 : S.step;
    S.err = !q ? L('أكمل الوزن والأبعاد بأرقام أكبر من صفر.', 'Fill in the weight and dimensions with numbers above zero.') : step === 1 && !d.name.trim() ? L('أدخل اسم المستلم.', 'Enter the recipient name.') : step === 1 && d.phone.replace(/\D/g, '').length < 9 ? L('أدخل رقم هاتف صحيحًا.', 'Enter a valid phone number.') : step === 1 && d.pickup && !d.paddr.trim() ? L('أدخل عنوان الاستلام.', 'Enter the pickup address.') : step === 1 && d.door && !d.addr.trim() ? L('أدخل عنوان المستلم.', 'Enter the recipient address.') : '';
    if (S.err) return render();
    if (S.at === 'quote') { go('ship'); S.step = 1; return render(true); }
    if (step < 2) { S.step++; return render(true); }
    const id = 'OYA-' + (Math.max(...S.list.map(s => +s.id.slice(4))) + 7);
    S.list.unshift({ id, from: d.from, to: d.to, mode: d.mode, cargo: d.cargo, title: CARGO[d.cargo], pcs: +d.pcs, kg: +d.kg, cbm: +q.cbm.toFixed(2), stage: 0, p: 0, days: [0], eta: q.hi, price: q.total, paid: false, door: d.door, pickup: d.pickup, to_name: [d.name, d.name] });
    S.d = draft(); S.step = 0; S.filter = 'active'; S.trail = [];
    go('booked', id); S.trail = [];
  },
};

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const { go: g, open, act, set, pay: p } = b.dataset;
  if (g) go(g); else if (open) go('detail', open); else if (act) ACT[act](); else if (p) pay(p);
  else if (set) { const [k, v] = set.split(':'); k.startsWith('d.') ? S.d[k.slice(2)] = v : S[k] = v; render(); }
});
document.addEventListener('submit', e => { e.preventDefault(); FORM[e.target.dataset.form](); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.d) { S.d[t.dataset.d] = t.value; if ($('#price')) $('#price').innerHTML = priceBox(); }
  if (t.id === 'track-code') S.q = t.value;
  save();
});
document.addEventListener('change', e => {
  const k = e.target.dataset.pick; if (!k) return;
  S.d[k] = e.target.value;
  render(); $('#d-' + k)?.focus();
});
render(true);
