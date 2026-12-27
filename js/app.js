const KEY = 'oya-demo-6', $ = q => document.querySelector(q), DAY = 864e5;
const fresh = () => ({ lang: 'ar', at: 'home', id: null, trail: [], filter: 'active', step: 0, seen: false, role: 'customer', where: '', office: 'tripoli', queue: 'receive', all: 'active', did: [], cash: structuredClone(CASH), earned: 0, booked: 0, rate: { ...PRICES }, find: '', weigh: '', side: '', failing: false, list: structuredClone(SHIPMENTS).map(s => ({ ...s, payer: s.paid ? 'from' : 'to', paid: s.paid && s.stage > 0, price: cost(s, PRICES).total })), born: Date.now(), q: '', err: '', d: draft() });
const draft = () => ({ from: 'tripoli', to: 'benghazi', cargo: 'parcel', kg: 2, l: 30, w: 20, h: 10, name: '', phone: '', pickup: false, paddr: '', door: true, addr: '', payer: 'to', cod: false, goods: '' });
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
const mine = () => S.list.filter(s => s.me);
const byId = id => S.list.find(s => s.id === id);
const title = s => esc(T(s.title));
const city = k => T(TOWNS[k].n);
const hub = k => TOWNS[k].office;
const route = s => s.from === s.to ? L(`داخل ${city(s.from)}`, `Within ${city(s.from)}`) : L(`من ${city(s.from)} إلى ${city(s.to)}`, `${city(s.from)} to ${city(s.to)}`);
const status = s => `<span class="st ${s.stage === LAST ? 'done' : ''}">${T(STAGES[s.stage])}</span>`;

function place(k) { return TOWNS[k]?.at || JUNCTIONS[k]; }
function km(a, b) {
  const [x, y] = [place(a), place(b)], c = Math.cos((x[1] + y[1]) / 2 * Math.PI / 180);
  return Math.hypot((x[0] - y[0]) * c, x[1] - y[1]) * 111 * 1.1;
}
// Shortest way along ROADS between two towns, as the places passed. A town that is on no
// road in the list joins at the nearest place that is.
function onRoad(k) { return ROADS.some(e => e.includes(k)); }
function road(from, to) {
  if (!onRoad(to)) {
    const near = [...new Set(ROADS.flat())].sort((a, b) => km(a, to) - km(b, to))[0], r = road(from, near);
    return { km: r.km + km(near, to), way: [...r.way, to] };
  }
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
// The dearer of the two towns sets the price, so Benghazi to Tripoli costs the same as
// Tripoli to Benghazi. The days are a guess from the distance.
function cost(x, r = S.rate) {
  const lo = 1 + Math.floor(road(x.from, x.to).km / 400);
  return { lo, hi: lo + 1, total: Math.max(r[TOWNS[x.from].tier], r[TOWNS[x.to].tier]) };
}
const span = q => L(`${n(q.lo + '-' + q.hi)} أيام`, `${n(q.lo + '-' + q.hi)} days`);
function priceBox() {
  const q = cost(S.d);
  const goods = S.d.cod && +S.d.goods > 0 && S.at === 'ship' ? `<p>${L(`يدفع المستلم ${lyd(+S.d.goods + (S.d.payer === 'to' ? q.total : 0))} نقدًا: ${lyd(+S.d.goods)} للمنتج${S.d.payer === 'to' ? ` و${lyd(q.total)} للتوصيل` : ''}.`, `Recipient pays ${lyd(+S.d.goods + (S.d.payer === 'to' ? q.total : 0))} in cash: ${lyd(+S.d.goods)} for the product${S.d.payer === 'to' ? ` and ${lyd(q.total)} for delivery` : ''}.`)}</p>` : '';
  return `<div><span class="dim">${L('سعر التوصيل', 'Delivery price')}</span><br><strong>${lyd(q.total)}</strong></div><div class="end">${span(q)}</div>${goods}<p class="dim">${L('الدفع نقدًا فقط.', 'Cash only.')} ${limits()}</p>`;
}

const bar = t => `<header class="bar"><button data-act="back" aria-label="${L('رجوع', 'Back')}">${icon('back', 'flip')}</button><h1>${t}</h1></header>`;
const shipRow = s => `<li><button class="row" data-open="${esc(s.id)}">${icon('truck')}<span><b>${title(s)}</b><span class="dim">${route(s)}</span></span><span class="end">${status(s)}<br><span class="dim num">${esc(s.id)}</span></span></button></li>`;
// When and to whom the customer pays the cash.
const limits = () => L(`طرود صغيرة فقط: حتى ${n(MAX.side)} سم لكل ضلع و${n(MAX.kg)} كجم.`, `Small parcels only: up to ${n(MAX.side)} cm on each side and ${n(MAX.kg)} kg.`);
// The reason a parcel can't be accepted, or '' when it can.
function refuse(kg, ...sides) {
  if (![kg, ...sides].every(v => +v > 0)) return L('أدخل الوزن والأبعاد بأرقام أكبر من صفر.', 'Enter the weight and size as numbers above zero.');
  if (+kg > MAX.kg) return L(`لا نقبل طردًا أثقل من ${n(MAX.kg)} كجم.`, `We can't accept a parcel over ${n(MAX.kg)} kg.`);
  if (sides.some(v => +v > MAX.side)) return L(`لا نقبل طردًا يزيد أحد أضلاعه على ${n(MAX.side)} سم.`, `We can't accept a parcel with a side over ${n(MAX.side)} cm.`);
  return '';
}
// Cash still to be taken: the delivery fee, and the product price if the sender asked for it.
const goodsDue = s => s.stage < LAST ? s.goods || 0 : 0;
const unpaid = s => !s.paid || goodsDue(s) > 0;
const sentByMe = s => s.me && s.by[1] === 'Mohamed Salem';
const split = (fee, goods) => [goods && L(`المنتج ${lyd(goods)}`, `Product ${lyd(goods)}`), fee && L(`التوصيل ${lyd(fee)}`, `Delivery ${lyd(fee)}`)].filter(Boolean).join(L('، ', ', '));
function payBox(s) {
  const g = goodsDue(s), fee = s.paid ? 0 : s.price, at = s.payer === 'to' ? fee : 0, last = s.door ? L('يدفعها المستلم للمندوب عند التسليم', 'Recipient pays the courier on delivery') : L('يدفعها المستلم في المكتب', 'Recipient pays at the office');
  const box = (note, parts, v) => `<p class="due"><span>${note}<br><small>${parts}</small></span><b>${lyd(v)}</b></p>`;
  const money = S.cash.find(c => c.id === s.id && c.goods);
  return (fee && !at ? box(cashNote(s), split(fee, 0), fee) : '') + (g + at ? box(last, split(at, g), g + at) : '') + (sentByMe(s) && s.goods && s.stage === LAST ? `<p class="due"><span>${L('ثمن المنتج', 'Product money')}<br><small>${money?.returned ? L('استلمته من المكتب', 'You received it at the office') : money?.in ? L(`جاهز لك في مكتب ${city(s.from)}`, `Ready for you at the ${city(s.from)} office`) : L('حصّله المندوب، في الطريق إلى المكتب', 'The courier has it and will bring it to the office')}</small></span><b>${lyd(s.goods)}</b></p>` : '');
}
const cashNote = s => s.payer === 'from' ? s.pickup ? L('يدفعها المرسل للمندوب عند الاستلام', 'Sender pays the courier at pickup') : L('يدفعها المرسل في المكتب', 'Sender pays at the office') : s.door ? L('يدفعها المستلم للمندوب عند التسليم', 'Recipient pays the courier on delivery') : L('يدفعها المستلم في المكتب', 'Recipient pays at the office');
const field = (k, t, a = '') => `<label class="f">${t}<input id="d-${k}" data-d="${k}" value="${esc(S.d[k])}" ${a}></label>`;
const numField = (k, t) => field(k, t, 'type="number" inputmode="decimal" min="0" dir="ltr"');

const progress = s => `<h2 class="t">${L('مراحل الشحنة', 'Progress')}</h2><ol class="tl">${STAGES.map((g, i) => `<li class="${i <= s.stage ? 'ok' : ''} ${i === s.stage && i < LAST ? 'now' : ''}"><b>${T(g)}</b>${s.days[i] == null ? '' : `<span>${date(-s.days[i])}</span>`}</li>`).join('')}</ol>`;

const plain = v => v.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim();
function areas() {
  const q = plain(S.find), hit = t => !q || plain(t[1]).includes(q) || plain(t[2]).includes(q);
  return AREAS.map((a, i) => {
    const rows = a.tiers.map(([, towns], j) => [S.rate[`${i}-${j}`], towns.filter(hit)]).filter(x => x[1].length);
    return rows.length ? `<h2 class="t">${T(a.n)}</h2>${rows.map(([p, towns]) => `<div class="tier"><span>${towns.map(t => `<button data-town="${t[0]}">${L(t[1], t[2])}</button>`).join('')}</span><b>${lyd(p)}</b></div>`).join('')}` : '';
  }).join('') || `<p class="dim" style="margin-top:20px">${L('لم نجد هذه المدينة. اتصل بنا للسؤال عنها.', 'Town not found. Call us to ask about it.')}</p>`;
}

const V = {
  home() {
    const live = mine().find(s => s.stage > 1 && s.stage < LAST) || mine()[0];
    return `<section class="hero">${roadScene()}<div class="top"><img src="assets/logo-white.svg" alt="${L('أويا السبق', 'Oya Al Sabaq')}"><button data-act="lang">${L('EN', 'AR')}</button><button class="${S.seen ? '' : 'dot'}" data-go="alerts" aria-label="${L('الإشعارات', 'Notifications')}">${icon('bell')}</button></div>
<h1>${L('أهلًا محمد، أين شحنتك؟', 'Hi Mohamed, where is your shipment?')}</h1><form class="track" data-form="track"><input id="track-code" aria-label="${L('رقم الشحنة', 'Shipment number')}" placeholder="${L('أدخل رقم الشحنة', 'Enter a shipment number')}" value="${esc(S.q)}" autocomplete="off"><button aria-label="${L('تتبع', 'Track')}">${icon('search')}</button></form></section>
<div class="quick">${[['calc', 'data-go="quote"', L('احسب السعر', 'Get a price')], ['truck', 'data-act="pickup"', L('اطلب مندوبًا', 'Book a pickup')], ['store', 'data-go="offices"', L('المكاتب', 'Offices')]].map(([i, g, t]) => `<button ${g}>${icon(i)}${t}</button>`).join('')}</div>
<div class="sheet"><div class="hd"><h2>${L('في الطريق إليك', 'On its way to you')}</h2></div><button class="live" data-open="${esc(live.id)}">${routeMap(live)}<span class="b"><b>${title(live)}</b><span class="end">${status(live)}</span><span class="dim">${route(live)}</span><span class="dim end">${L('الوصول', 'Arrives')} ${date(live.eta)}</span></span></button>
<div class="hd"><h2>${L('شحنات أخرى', 'Other shipments')}</h2><button class="link" data-go="shipments">${L('عرض الكل', 'See all')}</button></div><ul class="rows">${mine().filter(s => s !== live).slice(0, 3).map(shipRow).join('')}</ul></div>`;
  },
  shipments() {
    const f = { active: s => s.stage < LAST, unpaid, done: s => s.stage === LAST }, list = mine().filter(f[S.filter]);
    return `<div class="page"><h1>${L('شحناتي', 'My shipments')}</h1><div class="sheet"><div class="chips">${[['active', L('الحالية', 'Active')], ['unpaid', L('غير مدفوعة', 'Unpaid')], ['done', L('تم تسليمها', 'Delivered')]].map(([k, t]) => `<button class="${S.filter === k ? 'on' : ''}" aria-pressed="${S.filter === k}" data-set="filter:${k}">${t} ${n(mine().filter(f[k]).length)}</button>`).join('')}</div>
<ul class="rows">${list.map(shipRow).join('') || `<li class="row dim">${L('لا توجد شحنات هنا.', 'No shipments here.')}</li>`}</ul></div></div>`;
  },
  detail() {
    const s = byId(S.id) || mine()[0];
    return `${bar(title(s))}${routeMap(s)}<div class="sheet"><div class="hd"><div>${status(s)}<h2 class="num">${esc(s.id)}</h2></div><div class="end"><span class="dim">${s.stage === LAST ? L('سُلّمت في', 'Delivered') : L('الوصول المتوقع', 'Expected')}</span><h2>${date(s.eta)}</h2></div></div>
${payBox(s)}<button class="btn alt" data-act="share">${icon('share')}${L('انسخ رقم التتبع', 'Copy tracking number')}</button>
${s.issue ? `<p class="warn">${icon('bell')}<span>${L('حاول المندوب التسليم ولم ينجح: ', 'The courier tried to deliver: ')}${T(ISSUES[s.issue])}. ${L('سيعيد المحاولة.', 'They will try again.')}</span></p>` : ''}${progress(s)}
<h2 class="t">${L('تفاصيل الشحنة', 'Details')}</h2><dl class="facts">${[[L('المسار', 'Route'), route(s)], [L('الوزن', 'Weight'), L(`${n(s.kg)} كجم`, `${n(s.kg)} kg`)], [L('أطول ضلع', 'Longest side'), L(`${n(s.side)} سم`, `${n(s.side)} cm`)], [L('المستلم', 'Recipient'), esc(T(s.to_name))], [L('الاستلام من المرسل', 'Collection'), s.pickup ? L('مندوب من الباب', 'Courier pickup') : L('تسليم في المكتب', 'Office drop-off')], [L('التسليم', 'Delivery'), s.door ? L('إلى الباب', 'To the door') : L('استلام من المكتب', 'Office pick-up')], [L('التكلفة', 'Cost'), `${lyd(s.price)} ${s.paid ? L('مدفوعة', 'paid') : L('غير مدفوعة', 'unpaid')}`]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>`;
  },
  // The first wizard step doubles as the price calculator.
  quote: () => wizard(0, true),
  ship: () => wizard(S.step),
  booked() {
    const s = byId(S.id) || mine()[0];
    return `<div class="done">${icon('check')}<h1>${L('تم إنشاء شحنتك', 'Your shipment is booked')}</h1><p class="code num">${esc(s.id)}</p><p class="dim">${L('اكتب هذا الرقم على الطرد.', 'Write this number on the parcel.')}</p></div><div class="sheet"><article class="next">${icon(s.pickup ? 'truck' : 'store')}<span><b>${s.pickup ? L('سيتصل بك المندوب', 'Our courier will call you') : L(`سلّم شحنتك في مكتب ${city(s.from)}`, `Drop it off at our ${city(s.from)} office`)}</b><span class="dim">${s.pickup ? L('لتحديد موعد الاستلام من عنوانك.', 'To agree a time to collect from your address.') : T(HOURS)}</span></span></article><button class="btn" data-open="${esc(s.id)}">${L('تتبع الشحنة', 'Track shipment')}</button><button class="btn alt" data-go="home">${L('العودة للرئيسية', 'Back to home')}</button></div>`;
  },
  prices() {
    return `<div class="page"><h1>${L('أسعار التوصيل', 'Delivery prices')}</h1><div class="sheet"><p class="dim">${L('من طرابلس إلى كل المناطق. الدفع نقدًا.', 'From Tripoli to every area. Cash only.')}</p><p class="dim">${limits()}</p><label class="f" style="margin:12px 0 0">${L('ابحث عن مدينة', 'Find a town')}<input id="find" value="${esc(S.find)}" autocomplete="off"></label><div id="areas">${areas()}</div></div></div>`;
  },
  account() {
    return `<div class="page"><h1>${L('محمد سالم', 'Mohamed Salem')}</h1><div class="sheet"><p class="dim">${L('رقم العميل', 'Customer number')} ${n('OYA-2047')}</p><ul class="rows" style="margin-top:14px">${[['store', 'offices', L('المكاتب', 'Offices')], ['bell', 'alerts', L('الإشعارات', 'Notifications')]].map(([i, g, t]) => `<li><button class="row" data-go="${g}">${icon(i)}<span><b>${t}</b></span></button></li>`).join('')}<li><button class="row" data-act="lang">${icon('globe')}<span><b>${L('English', 'العربية')}</b></span></button></li></ul>
<button class="btn alt" data-act="reset">${L('إعادة ضبط النموذج', 'Reset the demo')}</button><p class="note">${L('هذا نموذج تجريبي. المكاتب والشحنات ومدة التوصيل أمثلة فقط، ولا يُرسل أي شيء.', 'This is a demo. Offices, shipments and delivery times are samples, and nothing is sent.')}</p></div></div>`;
  },
  offices: () => `${bar(L('المكاتب', 'Offices'))}<div class="sheet"><ul class="rows">${Object.keys(CITIES).map(k => `<li class="row">${icon('store')}<span><b>${city(k)}</b><span class="dim">${T(HOURS)}</span></span></li>`).join('')}</ul><p class="note">${L('مكاتب ومواعيد تجريبية.', 'Sample offices and hours.')}</p></div>`,
  alerts: () => `${bar(L('الإشعارات', 'Notifications'))}<div class="sheet"><ul class="rows">${mine().filter(s => s.stage < LAST).map(s => `<li><button class="row" data-open="${esc(s.id)}">${icon('truck')}<span><b>${title(s)}: ${s.issue ? L('لم نتمكن من التسليم', 'Delivery attempt failed') : T(STAGES[s.stage])}</b><span class="dim">${date(-(s.days[s.stage] || 0))}</span></span></button></li>`).join('')}</ul></div>`,
};
const toggle = (k, t, sub) => `<button type="button" class="tog" role="switch" aria-checked="${S.d[k]}" data-act="${k}"><span><b>${t}</b><br><span class="dim">${sub}</span></span></button>`;

function wizard(step, calc) {
  const d = S.d, opt = k => `<option value="${k}" ${d.to === k ? 'selected' : ''}>${city(k)}</option>`;
  const price = `<section class="price" id="price">${priceBox()}</section>`;
  const body = [
    () => `<label class="f">${L('من', 'From')}<select id="d-from" data-pick="from">${Object.keys(CITIES).map(k => `<option value="${k}" ${d.from === k ? 'selected' : ''}>${city(k)}</option>`).join('')}</select></label><label class="f">${L('إلى', 'To')}<select id="d-to" data-pick="to">${AREAS.map(a => `<optgroup label="${T(a.n)}">${a.tiers.flatMap(t => t[1]).map(t => opt(t[0])).join('')}</optgroup>`).join('')}</select></label>`,
    () => `<h2 class="t" style="margin-top:0">${L('ماذا تشحن؟', 'What are you shipping?')}</h2><div class="chips" style="margin-bottom:20px">${Object.entries(CARGO).map(([k, t]) => `<button type="button" class="${d.cargo === k ? 'on' : ''}" aria-pressed="${d.cargo === k}" data-set="d.cargo:${k}">${T(t)}</button>`).join('')}</div><div class="tri">${numField('l', L('الطول (سم)', 'Length (cm)'))}${numField('w', L('العرض (سم)', 'Width (cm)'))}${numField('h', L('الارتفاع (سم)', 'Height (cm)'))}</div>${numField('kg', L('الوزن (كجم)', 'Weight (kg)'))}<p class="dim" style="margin:-4px 0 16px">${limits()}</p>${field('name', L('اسم المستلم', 'Recipient name'), 'autocomplete="off"')}${field('phone', L('هاتف المستلم', 'Recipient phone'), 'type="tel" dir="ltr" autocomplete="off" placeholder="09X XXX XXXX"')}${toggle('pickup', L('استلام من عندك', 'Collect from your door'), L('يأتي المندوب إليك بدلًا من ذهابك إلى المكتب', 'A courier comes to you, no office visit'))}${d.pickup ? field('paddr', L('عنوان الاستلام', 'Pickup address'), 'autocomplete="off"') : ''}${toggle('door', L('توصيل إلى الباب', 'Deliver to the door'), L(`وإلا يستلم من مكتب ${city(hub(d.to))}`, `Otherwise they collect it from the ${city(hub(d.to))} office`))}${d.door ? field('addr', L('عنوان المستلم', 'Recipient address'), 'autocomplete="off"') : ''}${toggle('cod', L('تحصيل ثمن المنتج', 'Collect the product price'), L('يدفعه المستلم نقدًا عند التسليم، ثم تستلمه منا', 'The recipient pays it in cash on delivery, then we pass it to you'))}${d.cod ? field('goods', L('ثمن المنتج (دينار)', 'Product price (dinars)'), 'type="number" inputmode="decimal" min="0" dir="ltr"') : ''}<h2 class="t">${L('من يدفع سعر التوصيل؟', 'Who pays for delivery?')}</h2><div class="pick">${[['to', L('المستلم', 'Recipient'), L('عند التسليم', 'On delivery')], ['from', L('المرسل', 'Sender'), L('عند تسليم الطرد لنا', 'When we take the parcel')]].map(([k, t, x]) => `<button type="button" class="${d.payer === k ? 'on' : ''}" aria-pressed="${d.payer === k}" data-set="d.payer:${k}">${t}<small>${x}</small></button>`).join('')}</div>`,
    () => `<dl class="facts">${[[L('المسار', 'Route'), route(d)], [L('البضاعة', 'Goods'), T(CARGO[d.cargo])], [L('الوزن والمقاس', 'Weight and size'), L(`${n(d.kg)} كجم، ${n(`${d.l} × ${d.w} × ${d.h}`)} سم`, `${n(d.kg)} kg, ${n(`${d.l} × ${d.w} × ${d.h}`)} cm`)], [L('المستلم', 'Recipient'), esc(d.name)], [L('الهاتف', 'Phone'), n(d.phone)], [L('الاستلام من المرسل', 'Collection'), d.pickup ? esc(d.paddr) : L('تسليم في المكتب', 'Office drop-off')], [L('التسليم', 'Delivery'), d.door ? esc(d.addr) : L('استلام من المكتب', 'Office pick-up')], ...(d.cod ? [[L('ثمن المنتج', 'Product price'), lyd(d.goods)]] : []), [L('سعر التوصيل', 'Delivery price'), cashNote(d)]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`,
  ][step]();
  return `${bar(calc ? L('احسب السعر', 'Get a price') : [L('من وإلى', 'From and to'), L('البضاعة والمستلم', 'Goods and recipient'), L('مراجعة وتأكيد', 'Review and confirm')][step])}${calc ? '' : `<div class="steps" aria-label="${step + 1}/3">${[0, 1, 2].map(i => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>`}<form class="sheet" data-form="wizard" novalidate style="padding-top:18px">${body}${price}${S.err ? `<p class="err" role="alert">${S.err}</p>` : ''}<button class="btn">${calc ? L('احجز هذه الشحنة', 'Book this shipment') : step < 2 ? L('متابعة', 'Continue') : L('تأكيد الحجز', 'Confirm booking')}</button>${step ? '' : `<p class="note">${L('مدة التوصيل تقديرية.', 'Delivery time is an estimate.')}</p>`}</form>`;
}

function render(top) {
  const el = $('#screen'), y = el.scrollTop, r = document.documentElement;
  r.lang = S.lang; r.dir = L('rtl', 'ltr');
  if (!V[S.at]) S.at = TABS[S.role][0][1];
  el.innerHTML = V[S.at]();
  placeMarkers(el);
  el.scrollTop = top ? 0 : y;
  const tab = S.role === 'customer' ? { detail: 'shipments', booked: 'ship', quote: 'home', alerts: 'home', offices: 'home' }[S.at] || S.at : S.at === 'stop' ? 'stops' : S.at === 'parcel' ? { office: 'desk', manager: 'all' }[S.role] : S.at;
  $('#tabs').innerHTML = TABS[S.role].map(([i, g, t]) => `<button data-go="${g}" class="${tab === g ? 'on' : ''} ${g === 'ship' ? 'add' : ''}" ${tab === g ? 'aria-current="page"' : ''} ${g === 'ship' ? `aria-label="${T(t)}"` : ''}>${icon(i)}${g === 'ship' ? '' : T(t)}</button>`).join('');
  const roles = `<div class="roles" role="group" aria-label="${L('اعرض التطبيق بصفة', 'View the app as')}">${Object.entries(ROLES).map(([k, x]) => `<button data-role="${k}" class="${S.role === k ? 'on' : ''}" aria-pressed="${S.role === k}">${T(x.n)}</button>`).join('')}</div>`;
  const tour = ROLES[S.role];
  $('#roles').innerHTML = roles;
  $('#tour').innerHTML = `<img src="assets/logo-white.svg" alt=""><h1>${T(tour.head)}</h1><p>${L('نموذج تفاعلي لتطبيق أويا السبق. اختر المستخدم، ثم اضغط على الهاتف.', 'An interactive demo of the Oya Al Sabaq app. Choose a user, then tap the phone.')}</p>${roles}<ul>${tour.tour.map(([i, g, t, x]) => `<li><button data-go="${g}">${icon(i)}<span><b>${T(t)}</b><small>${T(x)}</small></span></button></li>`).join('')}</ul><p class="note">${L('الأسماء والمكاتب والشحنات ومدة التوصيل أمثلة فقط.', 'Names, offices, shipments and delivery times are samples.')}</p>`;
  save();
}
function go(to, id) {
  if (to !== S.at) S.trail = [...S.trail, [S.at, S.id]].slice(-12);
  S.at = to; S.err = '';
  if (to !== 'ship' && TABS[S.role].some(t => t[1] === to)) S.trail = [];
  if (to === 'detail') S.id = id || mine()[0].id;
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
    [S.at, S.id] = S.trail.pop() || [TABS[S.role][0][1], null]; render(true);
  },
  lang() { S.lang = L('en', 'ar'); S.err = ''; render(); },
  cod() { S.d.cod = !S.d.cod; render(); },
  door() { S.d.door = !S.d.door; render(); },
  // From the home screen this starts a new shipment with pickup already on.
  pickup() { if (S.at === 'home') { S.d.pickup = true; return go('ship'); } S.d.pickup = !S.d.pickup; render(); },
  share() { copy(S.id); },
  reset() { const lang = S.lang; S = { ...fresh(), lang, role: S.role }; render(true); },
};
const FORM = {
  track() {
    const c = S.q.trim().toUpperCase(), s = mine().find(x => x.id === c || x.id === 'OYA-' + c);
    if (!s) return toast(c ? L('لم نجد هذا الرقم. جرّب OYA-48213.', 'Number not found. Try OYA-48213.') : L('أدخل رقم الشحنة، مثل OYA-48213.', 'Enter a number, such as OYA-48213.'));
    S.q = ''; go('detail', s.id);
  },
  wizard() {
    const d = S.d, q = cost(d), step = S.at === 'quote' ? 0 : S.step;
    S.err = step === 1 && refuse(d.kg, d.l, d.w, d.h) ? refuse(d.kg, d.l, d.w, d.h) : step === 1 && !d.name.trim() ? L('أدخل اسم المستلم.', 'Enter the recipient name.') : step === 1 && d.phone.replace(/\D/g, '').length < 9 ? L('أدخل رقم هاتف صحيحًا.', 'Enter a valid phone number.') : step === 1 && d.pickup && !d.paddr.trim() ? L('أدخل عنوان الاستلام.', 'Enter the pickup address.') : step === 1 && d.door && !d.addr.trim() ? L('أدخل عنوان المستلم.', 'Enter the recipient address.') : step === 1 && d.cod && !(+d.goods > 0) ? L('أدخل ثمن المنتج.', 'Enter the product price.') : '';
    if (S.err) return render();
    if (S.at === 'quote') { go('ship'); S.step = 1; return render(true); }
    if (step < 2) { S.step++; return render(true); }
    const id = 'OYA-' + (Math.max(...S.list.map(s => +s.id.slice(4))) + 7);
    S.booked++;
    S.list.unshift({ id, me: true, by: ['محمد سالم', 'Mohamed Salem'], tel: d.phone, paddr: [d.paddr, d.paddr], addr: [d.addr, d.addr], from: d.from, to: d.to, cargo: d.cargo, title: CARGO[d.cargo], kg: +d.kg, side: Math.max(d.l, d.w, d.h), stage: 0, p: 0, days: [0], eta: q.hi, price: q.total, payer: d.payer, goods: d.cod ? +d.goods : 0, paid: false, door: d.door, pickup: d.pickup, to_name: [d.name, d.name] });
    S.d = draft(); S.step = 0; S.filter = 'active'; S.trail = [];
    go('booked', id); S.trail = [];
  },
};

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const { go: g, open, act, set, town, give, role, stop, parcel } = b.dataset;
  if (role) setRole(role); else if (stop) openStaff('stop', stop); else if (parcel) openStaff('parcel', parcel);
  else if (give) giveSender(give);
  else if (g) go(g); else if (open) go('detail', open); else if (act) ACT[act](); else if (town) { S.d.to = town; S.d.from = 'tripoli'; go('quote'); }
  else if (set) { const [k, v] = set.split(':'); k.startsWith('d.') ? S.d[k.slice(2)] = v : S[k] = v;
    if (k === 'issue') { byId(S.id).issue = v; S.at = 'stops'; S.trail = []; toast(L('سُجّلت المحاولة', 'Attempt recorded')); }
    if (k === 'where') { S.all = 'active'; return go('all'); }
    render(); }
});
document.addEventListener('submit', e => { e.preventDefault(); FORM[e.target.dataset.form](); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.d) { S.d[t.dataset.d] = t.value; if (t.dataset.d === 'goods') $('#price').innerHTML = priceBox(); }
  if (t.id === 'track-code') S.q = t.value;
  if (t.id === 'weigh' || t.id === 'side') { S[t.id] = t.value; const why = refuse($('#weigh').value, $('#side').value); $('#refused').innerHTML = why; }
  if (t.id === 'find') { S.find = t.value; $('#areas').innerHTML = areas(); }
  if (t.dataset.rate && t.value !== '' && +t.value >= 0) { S.rate[t.dataset.rate] = +t.value; }
  save();
});
document.addEventListener('change', e => {
  if (e.target.dataset.state) { S[e.target.dataset.state] = e.target.value; return render(); }
  const k = e.target.dataset.pick; if (!k) return;
  S.d[k] = e.target.value;
  render(); $('#d-' + k)?.focus();
});
