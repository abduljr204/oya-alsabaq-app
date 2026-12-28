// The courier, office and manager views, and the switch between the four users.
// Everyone works on the same S.list, so a step taken by one shows for the others.
const TABS = {
  customer: [['home', 'home', ['الرئيسية', 'Home']], ['box', 'shipments', ['شحناتي', 'Shipments']], ['plus', 'ship', ['شحنة جديدة', 'New shipment']], ['calc', 'prices', ['الأسعار', 'Prices']], ['user', 'account', ['حسابي', 'Account']]],
  courier: [['truck', 'stops', ['المحطات', 'Stops']], ['check', 'finished', ['المنجزة', 'Done']], ['wallet', 'purse', ['النقد', 'Cash']]],
  office: [['store', 'desk', ['العمل اليوم', 'Today']], ['box', 'stock', ['شحنات المكتب', 'Parcels']], ['wallet', 'till', ['الصندوق', 'Cash']]],
  manager: [['chart', 'overview', ['نظرة عامة', 'Overview']], ['box', 'all', ['الشحنات', 'Shipments']], ['store', 'network', ['المكاتب', 'Offices']], ['calc', 'rates', ['الأسعار', 'Prices']]],
};
const ROLES = {
  customer: { n: ['العميل', 'Customer'], head: ['كل شحناتك داخل ليبيا في تطبيق واحد', 'Every shipment across Libya in one app'], tour: [
    ['truck', 'detail', ['تتبع شحنة على الخريطة', 'Track a shipment on the map'], ['كل مرحلة من الاستلام إلى التسليم', 'Every stage from collection to delivery']],
    ['calc', 'quote', ['احسب سعر الشحن', 'Price a shipment'], ['حسب المنطقة، من 10 دنانير', 'By area, from 10 dinars']],
    ['plus', 'ship', ['أنشئ شحنة جديدة', 'Book a new shipment'], ['ثلاث خطوات ورقم تتبع فوري', 'Three steps and an instant tracking number']],
    ['wallet', 'prices', ['قائمة الأسعار', 'Price list'], ['كل المناطق، والدفع نقدًا', 'Every area, paid in cash']]] },
  courier: { n: ['المندوب', 'Courier'], head: ['المندوب يعرف محطته التالية', 'Couriers always know the next stop'], tour: [
    ['truck', 'stops', ['محطات اليوم', "Today's stops"], ['من باب المرسل ومن المكتب إلى المستلم', "From the sender's door and the office to the recipient"]],
    ['check', 'finished', ['ما تم إنجازه', 'Finished stops'], ['سجل اليوم', 'The record for today']],
    ['wallet', 'purse', ['النقد المحصّل', 'Cash collected'], ['ثم تسليمه إلى المكتب', 'Then handed in to the office']]] },
  office: { n: ['المكتب', 'Office'], head: ['كل طرد في المكتب له خطوة واضحة', 'Every parcel in the office has a clear next step'], tour: [
    ['scale', 'desk', ['استلم ووزّن وأرسل', 'Receive, weigh and send'], ['أربع قوائم لعمل اليوم', "Four lists for the day's work"]],
    ['box', 'stock', ['شحنات المكتب', 'Office parcels'], ['الصادرة والواردة', 'Outgoing and incoming']],
    ['wallet', 'till', ['صندوق المكتب', 'Office cash'], ['من المكتب ومن المندوبين', 'From the counter and the couriers']]] },
  manager: { n: ['المدير', 'Manager'], head: ['الشركة كلها على شاشة واحدة', 'The whole company on one screen'], tour: [
    ['chart', 'overview', ['نظرة عامة', 'Overview'], ['الأرقام والخريطة وما يحتاج انتباهك', 'Figures, map and what needs attention']],
    ['box', 'all', ['كل الشحنات', 'All shipments'], ['المتأخرة وغير المدفوعة', 'Late and unpaid ones too']],
    ['store', 'network', ['المكاتب', 'Offices'], ['ما ينتظر في كل مكتب', 'What is waiting in each office']],
    ['calc', 'rates', ['غيّر الأسعار', 'Change prices'], ['يراها العميل فورًا', 'Customers see them at once']]] },
};
const ISSUES = { away: ['المستلم لا يرد', 'No answer'], address: ['العنوان غير صحيح', 'Wrong address'], later: ['طلب المستلم التأجيل', 'Asked for another day'], refused: ['رفض المستلم الطرد', 'Recipient refused it'] };
const CLAIMS = { damaged: ['وصل الطرد تالفًا', 'The parcel is damaged'], missing: ['قطعة ناقصة', 'Something is missing'], never: ['لم يصلني الطرد', 'I never received it'] };

// Each step moves a shipment to stage `to`. `pays` is who hands over cash at that step.
const STEPS = {
  collect:  { n: ['استلام', 'Pickup'], btn: ['استلمت الطرد', 'Parcel collected'], to: 1, pays: 'from' },
  deliver:  { n: ['تسليم', 'Delivery'], btn: ['تم التسليم', 'Delivered'], to: LAST, pays: 'to' },
  receive:  { n: ['للاستلام', 'To receive'], btn: ['استلام الشحنة', 'Receive parcel'], to: 1, pays: 'from' },
  dispatch: { n: ['للإرسال', 'To send out'], btn: ['حمّلها على الشاحنة', 'Load on the truck'], to: 2 },
  arrive:   { n: ['قادمة إلى المكتب', 'On the way here'], btn: ['وصلت إلى المكتب', 'Arrived at the office'], to: 4 },
  handover: { n: ['للتسليم في المكتب', 'To hand over'], btn: ['سلّمها للمستلم', 'Hand to recipient'], to: LAST, pays: 'to' },
  back:     { n: ['المرتجعات', 'Returns'], pays: 'from' },
};
function stepOf(s, role = S.role) {
  const b = S.office, out = s.from === b, here = hub(s.to) === b;
  if (role === 'courier') return s.back ? null : s.stage === 0 && s.pickup && out ? 'collect' : s.stage === 4 && s.door && s.out && here ? 'deliver' : null;
  if (role !== 'office') return null;
  if (s.back) return s.back < 3 && out ? 'back' : null;
  if (s.stage === 0) return out && !s.pickup ? 'receive' : null;
  if (s.stage === 1) return out ? 'dispatch' : null;
  if (s.stage === 2 || s.stage === 3) return here ? 'arrive' : null;
  return s.stage === 4 && here && !s.door ? 'handover' : null;
}
// Whether parcel s is sitting in office k now.
const holds = (s, k) => s.back ? s.back === 2 && s.from === k : s.stage < 2 ? s.from === k : s.stage > 2 && s.stage < LAST && hub(s.to) === k;
const queue = k => S.list.filter(s => stepOf(s) === k);
// A parcel waiting in the office for its owner is not late.
// Parcels the courier still has to collect from the office for door delivery.
const waiting = () => S.list.filter(s => s.stage === 4 && !s.back && s.door && !s.out && hub(s.to) === S.office);
const owes = (s, k) => k === 'back' ? s.back === 2 && !s.paid : !s.paid && STEPS[k].pays === s.payer;
// Cash to take at step k: the fee if it is due now, and the product price at the last step.
const fee = (s, k) => owes(s, k) ? s.price : 0;
const goods = (s, k) => STEPS[k].pays === 'to' ? goodsDue(s) : 0;
// The product price for some of the items, when partial delivery is allowed.
const share = (s, items) => Math.round(s.goods * items / s.items);
const take = (s, k) => fee(s, k) + goods(s, k);
const late = s => !s.back && s.eta < 0 && (s.stage < 4 || s.stage === 4 && s.door);
const kg = v => L(`${n(v)} كجم`, `${n(v)} kg`);
const cm = v => L(`${n(v)} سم`, `${n(v)} cm`);
const sum = a => a.reduce((t, x) => t + x.a, 0);
const purse = () => S.cash.filter(c => c.who === 'courier' && !c.in && c.city === S.office);
const till = (b = S.office) => S.cash.filter(c => c.city === b && (c.who === 'office' || c.in) && !c.returned);
// Product money owed to the senders who shipped from office b (or any), from delivery on.
const owed = b => S.cash.filter(c => c.goods && !c.returned && (!b || byId(c.id).from === b));
const fragile = s => s.fragile ? `<p class="warn">${icon('box')}<span>${L('قابل للكسر، احمله بعناية.', 'Fragile, handle with care.')}</span></p>` : '';
const parts = a => split(sum(a.filter(c => !c.goods)), sum(a.filter(c => c.goods)));

const head = (h, sub, more = '') => `<section class="staff"><div class="top"><img src="assets/logo-white.svg" alt="${L('أويا السبق', 'Oya Al Sabaq')}">${themeButton()}<button data-act="lang">${L('EN', 'AR')}</button></div><h1>${h}</h1><p>${sub}</p>${more}</section>`;
const cities = (id, label, all = '') => `<label class="who">${label}<select id="${id}" data-state="${id}">${all && `<option value="">${all}</option>`}${Object.keys(CITIES).map(k => `<option value="${k}" ${S[id] === k ? 'selected' : ''}>${officeName(k)}</option>`).join('')}</select></label>`;
const none = t => `<li class="row dim">${t}</li>`;
const stopRow = (s, k) => `<li><button class="row" data-stop="${esc(s.id)}">${icon(k === 'collect' ? 'box' : 'home')}<span><b>${esc(T(k === 'collect' ? s.by : s.to_name))}</b><span class="dim">${esc(T((k === 'collect' ? s.paddr : s.addr)))}</span></span><span class="end"><span class="st">${s.issue ? L('إعادة محاولة', 'Try again') : T(STEPS[k].n)}</span>${take(s, k) ? `<br>${lyd(take(s, k))}` : ''}</span></button></li>`;
const parcelRow = s => `<li><button class="row" data-parcel="${esc(s.id)}">${icon('truck')}<span><b>${title(s)}</b><span class="dim">${route(s)}</span></span><span class="end">${late(s) ? `<span class="st">${L('متأخرة', 'Late')}</span>` : status(s)}<br><span class="dim num">${esc(s.id)}</span></span></button></li>`;
const cashRows = (a, empty) => `<ul class="rows">${a.map(c => `<li class="row"><span><b>${c.goods ? L('ثمن منتج', 'Product money') : L('سعر توصيل', 'Delivery fee')}</b><span class="dim">${n(c.id)} · ${c.who === 'courier' ? L('من المندوب', 'From the courier') : L('دفع في المكتب', 'Paid at the counter')}</span></span><span class="plus">${lyd(c.a, '+')}</span></li>`).join('') || none(empty)}</ul>`;

const due = (s, k) => take(s, k) ? `<p class="due"><span>${L('حصّل نقدًا', 'Collect in cash')}<br><small>${split(fee(s, k), goods(s, k))}</small></span><b>${lyd(take(s, k))}</b></p>` : s.paid ? `<p class="due">${L('التوصيل مدفوع مسبقًا', 'Delivery already paid')}${icon('check')}</p>` : '';

Object.assign(V, {
  // Courier
  stops() {
    const next = S.list.filter(s => stepOf(s)).sort((a, b) => !!a.issue - !!b.issue), done = S.did.filter(x => x.city === S.office).length, load = waiting(), all = next.length + done, [s, ...rest] = next, k = s && stepOf(s);
    return `${head(L('أهلًا خالد', 'Hi Khaled'), L(`أنجزت ${n(done)} من ${n(all)} محطات اليوم`, `${n(done)} of ${n(all)} stops done today`), `<div class="meter"><i style="width:${all ? done / all * 100 : 0}%"></i></div>${cities('office', L('مدينتي', 'My city'))}`)}<div class="sheet">
${load.length ? `<h2 class="t">${L('استلم من المكتب', 'Collect from the office')}</h2><article class="next" style="margin:0">${icon('store')}<span><b>${L(`مكتب ${officeName(S.office)}`, `${officeName(S.office)} office`)}</b><span class="dim">${L(`طرود للتوصيل: ${n(load.length)}`, `Parcels to deliver: ${n(load.length)}`)}</span></span></article><button class="btn" data-act="load">${icon('scan')}${L('امسح الطرود وخذها', 'Scan and take them')}</button>` : ''}${s ? `<h2 class="t">${L('المحطة التالية', 'Next stop')}</h2><button class="next go" style="margin:0" data-stop="${esc(s.id)}">${icon(k === 'collect' ? 'box' : 'home')}<span><b>${T(STEPS[k].n)}: ${esc(T(k === 'collect' ? s.by : s.to_name))}</b><span class="dim">${esc(T(k === 'collect' ? s.paddr : s.addr))}</span></span>${icon('back', S.lang === 'ar' ? 'turn' : '')}</button>${rest.length ? `<h2 class="t">${L('بعدها', 'After that')}</h2><ul class="rows">${rest.map(x => stopRow(x, stepOf(x))).join('')}</ul>` : ''}` : load.length ? '' : `<div class="done">${icon('check')}<h1>${L('لا توجد محطات متبقية', 'No stops left')}</h1></div>`}</div>`;
  },
  stop() {
    const s = byId(S.id), k = stepOf(s, 'courier');
    if (!k) return V.stops();
    const got = k === 'collect';
    return `${bar(got ? L('استلام من المرسل', 'Pick up from sender') : L('تسليم للمستلم', 'Deliver to recipient'))}<div class="sheet"><div class="hd"><div><h2>${esc(T(got ? s.by : s.to_name))}</h2><span>${esc(T(got ? s.paddr : s.addr))}${L('،', ',')} ${city(got ? s.from : s.to)}</span></div></div>
${got ? `<p class="dim" style="margin-top:14px">${limits()}</p>` : `<a class="btn alt" href="tel:${esc(s.tel)}">${icon('phone')}${n(s.tel)}</a>`}${due(s, k)}${s.issue ? `<p class="warn">${icon('bell')}<span>${L('آخر محاولة: ', 'Last attempt: ')}${T(ISSUES[s.issue])}. ${triesLeft(s)}</span></p>` : ''}${fragile(s)}${!got && s.pin ? `<h2 class="t">${L('حدد المستلم مكانه', 'The recipient marked the spot')}</h2>${pinMap(s)}` : ''}
<dl class="facts" style="margin-top:20px">${[[L('الشحنة', 'Shipment'), n(s.id)], [L('البضاعة', 'Goods'), title(s)], [L('الوزن', 'Weight'), kg(s.kg)], [L('أطول ضلع', 'Longest side'), cm(s.side)]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
${got ? '' : S.scanned === s.id ? `<p class="proof">${icon('check')}<span>${L('مسحت الملصق، وهذا هو الطرد الصحيح.', 'Label scanned. This is the right parcel.')}</span></p>${proofForm(s)}` : `<button class="btn" data-act="check">${icon('scan')}${L('امسح الطرد', 'Scan the parcel')}</button>`}
${got || S.scanned === s.id ? `<button class="btn" data-act="step">${icon('check')}${take(s, k) ? got ? L('استلمت الطرد والمبلغ', 'Parcel and cash collected') : L('استلمت المبلغ وسلّمت الطرد', 'Cash taken, parcel delivered') : T(STEPS[k].btn)}</button>` : ''}
${!got && s.part && S.scanned === s.id ? `<h2 class="t">${L('يريد بعض القطع فقط؟', 'Only wants some items?')}</h2><div class="chips">${Array.from({ length: s.items - 1 }, (_, i) => `<button data-set="keep:${i + 1}">${L(`${n(i + 1)} من ${n(s.items)}`, `${n(i + 1)} of ${n(s.items)}`)}: ${lyd(share(s, i + 1) + fee(s, k))}</button>`).join('')}</div>` : ''}${got ? '' : `<p class="note">${L('تأكد أن المستلم هو صاحب رقم الهاتف.', 'Check that the recipient owns the phone number.')}</p>`}${got ? '' : S.failing ? `<h2 class="t">${L('ما السبب؟', 'What happened?')}</h2><div class="chips">${Object.entries(ISSUES).map(([i, t]) => `<button data-set="issue:${i}">${T(t)}</button>`).join('')}</div>` : `<button class="btn alt" data-act="fail">${L('لم أتمكن من التسليم', 'Could not deliver')}</button>`}</div>`;
  },
  finished: () => `<div class="page"><h1>${L('المنجزة اليوم', 'Done today')}</h1><div class="sheet"><ul class="rows">${S.did.filter(x => x.city === S.office).map(x => { const s = byId(x.id); return `<li class="row">${icon('check')}<span><b>${esc(T(x.k === 'collect' ? s.by : s.to_name))}</b><span class="dim num">${esc(s.id)}</span></span><span class="st done">${T(STEPS[x.k].n)}</span></li>`; }).join('') || none(L('لم تنجز أي محطة بعد.', 'No stops done yet.'))}</ul></div></div>`,
  purse() {
    const a = purse();
    return `<div class="page"><h1>${L('النقد', 'Cash')}</h1></div><section class="bal"><span class="dim">${L('معك الآن', 'With you now')}</span><strong>${lyd(sum(a))}</strong>${a.some(c => c.goods) ? `<span class="dim">${parts(a)}</span>` : ''}</section><div class="sheet">${a.length ? `<button class="btn" data-act="handin">${L(`سلّمه إلى مكتب ${officeName(S.office)}`, `Hand in at ${officeName(S.office)} office`)}</button>` : ''}<h2 class="t">${L('المحصّل', 'Collected')}</h2>${cashRows(a, L('لا يوجد نقد معك.', 'You are not holding any cash.'))}</div>`;
  },
  // Office
  desk() {
    const Q = ['receive', 'dispatch', 'arrive', 'handover', 'back'], q = queue(S.queue);
    return `${head(L(`مكتب ${officeName(S.office)}`, `${officeName(S.office)} office`), L('سارة، موظفة المكتب', 'Sara, office staff'), `<form class="track" data-form="find"><input id="track-code" aria-label="${L('رقم الشحنة', 'Shipment number')}" placeholder="${L('أدخل رقم الشحنة', 'Enter a shipment number')}" value="${esc(S.q)}" autocomplete="off"><button aria-label="${L('بحث', 'Search')}">${icon('search')}</button></form>${cities('office', L('المكتب', 'Office'))}`)}<div class="sheet"><button class="btn alt" style="margin-top:18px" data-act="scan">${icon('scan')}${L('امسح طردًا', 'Scan a parcel')}</button><div class="queues" style="margin-top:10px">${Q.map(k => `<button class="${S.queue === k ? 'on' : ''}" aria-pressed="${S.queue === k}" data-set="queue:${k}"><b>${n(queue(k).length)}</b>${T(STEPS[k].n)}</button>`).join('')}</div><h2 class="t">${T(STEPS[S.queue].n)}</h2><ul class="rows">${q.map(parcelRow).join('') || none(L('لا يوجد شيء هنا الآن.', 'Nothing here right now.'))}</ul></div>`;
  },
  parcel() {
    const s = byId(S.id), k = stepOf(s), wait = S.role === 'office' && !k && s.stage < LAST && !s.back;
    return `${bar(title(s))}${routeMap(s)}<div class="sheet"><div class="hd"><div>${status(s)}<h2 class="num">${esc(s.id)}</h2></div><div class="end" ${s.back && s.stage < LAST ? 'hidden' : ''}><span class="dim">${s.stage === LAST ? L('سُلّمت في', 'Delivered') : L('الوصول المتوقع', 'Expected')}</span><h2>${date(s.eta)}</h2></div></div>
${late(s) ? `<p class="warn">${icon('bell')}<span>${L('تجاوزت الموعد المتوقع.', 'Past its expected date.')}</span></p>` : ''}${s.issue ? `<p class="warn">${icon('bell')}<span>${L('تعذر التسليم: ', 'Delivery failed: ')}${T(ISSUES[s.issue])}. ${s.back ? '' : triesLeft(s)}</span></p>` : ''}${s.claim ? `<p class="warn">${icon('bell')}<span>${L('بلاغ من العميل: ', 'Customer report: ')}${T(CLAIMS[s.claim])}</span></p>${s.settled ? '' : `<button class="btn" data-act="settle">${L('تم حل المشكلة', 'Problem solved')}</button>`}` : ''}
${k === 'receive' ? `<div class="duo"><label class="f">${L('الوزن على الميزان (كجم)', 'Weight on the scale (kg)')}<input id="weigh" type="number" inputmode="decimal" min="0" dir="ltr" value="${esc(S.weigh === '' ? s.kg : S.weigh)}"></label><label class="f">${L('أطول ضلع (سم)', 'Longest side (cm)')}<input id="side" type="number" inputmode="decimal" min="0" dir="ltr" value="${esc(S.side === '' ? s.side : S.side)}"></label></div><p class="dim">${limits()}</p><p class="err" id="refused" role="alert">${S.weigh || S.side ? refuse(S.weigh || s.kg, S.side || s.side) : ''}</p>` : ''}${fragile(s)}${k && (k !== 'back' || s.back === 2) ? due(s, k) : ''}${k === 'handover' ? proofForm(s) : ''}
${k === 'dispatch' && !s.label ? `<p class="warn">${icon('print')}<span>${L('الطرد بلا ملصق.', 'This parcel has no label yet.')}</span></p><button class="btn" data-act="label">${icon('print')}${L('اطبع الملصق', 'Print label')}</button>` : k ? `<button class="btn" data-act="step">${icon(k === 'dispatch' ? 'truck' : 'check')}${k === 'dispatch' && s.from === hub(s.to) ? L('جاهزة للتسليم', 'Ready for delivery') : k === 'back' ? s.back === 1 ? L('وصلت إلى المكتب', 'Arrived at the office') : s.paid ? L('سلّمها للمرسل', 'Give back to sender') : L('استلمت المبلغ وأعدت الطرد', 'Fee taken, parcel given back') : take(s, k) ? k === 'receive' ? L('استلمت الطرد والمبلغ', 'Parcel and cash received') : L('استلمت المبلغ وسلّمت الطرد', 'Cash taken, parcel handed over') : T(STEPS[k].btn)}</button>` : ''}${wait ? `<p class="note">${s.stage === 0 && s.pickup && s.from === S.office ? L('بانتظار أن يستلمها المندوب.', 'Waiting for the courier to pick it up.') : s.stage === 4 && hub(s.to) === S.office ? s.out ? L('مع المندوب للتسليم إلى الباب.', 'With the courier for door delivery.') : L('بانتظار أن يستلمها المندوب من المكتب.', 'Waiting for the courier to collect it from the office.') : L('لا يوجد إجراء مطلوب من هذا المكتب الآن.', 'This office has nothing to do for it now.')}</p>` : ''}
${proofShown(s)}${S.role === 'office' && s.label && open(s) && !s.back ? `<button class="btn alt" data-act="label">${icon('print')}${L('ملصق الطرد', 'Parcel label')}</button>` : ''}<h2 class="t">${L('التفاصيل', 'Details')}</h2><dl class="facts">${[[L('المرسل', 'Sender'), esc(T(s.by))], [L('المستلم', 'Recipient'), esc(T(s.to_name))], [L('المسار', 'Route'), route(s)], [L('الوزن', 'Weight'), kg(s.kg)], [L('أطول ضلع', 'Longest side'), cm(s.side)], ...(s.goods ? [[L('ثمن المنتج', 'Product price'), lyd(s.goods)]] : []), [L('سعر التوصيل', 'Delivery price'), `${lyd(s.price)} ${s.paid ? L('مدفوعة نقدًا', 'paid in cash') : L('غير مدفوعة', 'unpaid')}`]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>${progress(s)}</div>`;
  },
  stock() {
    const a = S.list.filter(s => s.stage < LAST && !s.back), out = a.filter(s => s.from === S.office && s.stage < 2), inn = a.filter(s => hub(s.to) === S.office && s.stage > 1);
    return `<div class="page"><h1>${L(`شحنات مكتب ${officeName(S.office)}`, `${officeName(S.office)} parcels`)}</h1><div class="sheet"><h2 class="t">${L('الصادرة', 'Outgoing')}</h2><ul class="rows">${out.map(parcelRow).join('') || none(L('لا توجد شحنات صادرة.', 'No outgoing parcels.'))}</ul><h2 class="t">${L('الواردة', 'Incoming')}</h2><ul class="rows">${inn.map(parcelRow).join('') || none(L('لا توجد شحنات واردة.', 'No incoming parcels.'))}</ul></div></div>`;
  },
  till() {
    const a = till(), p = sum(purse());
    return `<div class="page"><h1>${L('صندوق المكتب', 'Office cash')}</h1></div><section class="bal"><span class="dim">${L('نقد اليوم', 'Cash today')}</span><strong>${lyd(sum(a))}</strong>${a.some(c => c.goods) ? `<span class="dim">${parts(a)}</span>` : ''}</section><div class="sheet">${p ? `<p class="warn">${icon('wallet')}<span>${L(`مع المندوب ${lyd(p)} لم تُسلّم بعد.`, `The courier still holds ${lyd(p)}.`)}</span></p>` : ''}${owed(S.office).length ? `<h2 class="t">${L('أموال للمرسلين', 'Money for senders')}</h2><ul class="rows">${owed(S.office).map(c => `<li class="row"><span><b>${esc(T(byId(c.id).by))}</b><span class="dim">${n(c.id)} · ${lyd(c.a)}</span></span><button class="mini" data-give="${esc(c.id)}">${L('سلّمها للمرسل', 'Pay sender')}</button></li>`).join('')}</ul>` : ''}<h2 class="t">${L('النقد في المكتب', 'Cash in the office')}</h2>${cashRows(a, L('لا يوجد نقد بعد.', 'No cash yet.'))}</div>`;
  },
  // Manager
  overview() {
    const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(S.born + (i - 6) * DAY), v = BY_WEEKDAY[d.getDay()]; return { d, v: i === 6 ? Math.round(v * .6) + S.booked : v }; });
    const top = Math.max(...week.map(x => x.v)), live = S.list.filter(s => s.stage < LAST && !s.back), bad = S.list.filter(s => late(s) || s.issue && !s.back || s.claim && !s.settled), today = week[6].v;
    const fig = [[L('شحنات اليوم', 'Booked today'), n(today)], [L('إيراد اليوم', 'Revenue today'), lyd((today - S.booked) * AVERAGE_PRICE + S.earned)], [L('في الطريق', 'On the road'), n(live.filter(s => s.stage === 2).length)], [L('متأخرة', 'Late'), n(live.filter(late).length)]];
    return `${head(L('كل المكاتب', 'All offices'), L('عبد الله، مدير الشركة', 'Abdullah, company manager'), `<div class="figs">${fig.map(([t, v]) => `<div><span>${t}</span><b>${v}</b></div>`).join('')}</div>`)}<div class="sheet">${sum(owed()) ? `<p class="due"><span>${L('أموال للمرسلين', 'Money for senders')}<br><small>${L('ثمن منتجات في المكاتب، ليست من الإيراد', 'Product money in the offices, not revenue')}</small></span><b>${lyd(sum(owed()))}</b></p>` : ''}
<h2 class="t">${L('الشبكة الآن', 'The network now')}</h2>${networkMap(S.list)}<p class="key"><span><i></i>${L('طرود في المكتب', 'Parcels in an office')}</span><span><i class="o"></i>${L('شحنة في الطريق', 'Shipment on the road')}</span></p>
<h2 class="t">${L('تحتاج انتباهك', 'Needs your attention')}</h2><ul class="rows">${bad.map(parcelRow).join('') || none(L('كل شيء في موعده.', 'Everything is on time.'))}</ul>
<h2 class="t">${L('الحجوزات في آخر 7 أيام', 'Bookings in the last 7 days')}</h2><div class="bars">${week.map(x => `<div><b>${n(x.v)}</b><i style="height:${Math.round(x.v / top * 112)}px"></i>${x.d.toLocaleDateString(L('ar-LY', 'en-GB'), { weekday: 'short' })}</div>`).join('')}</div></div>`;
  },
  all() {
    const f = { active: open, late, unpaid, done: s => s.stage === LAST, back: s => s.back > 0 }, at = S.list.filter(s => !S.where || s.from === S.where || hub(s.to) === S.where), list = at.filter(f[S.all]);
    return `<div class="page"><h1>${L('كل الشحنات', 'All shipments')}</h1><div class="sheet"><label class="f" style="margin:8px 0">${L('المكتب', 'Office')}<select id="where" data-state="where"><option value="">${L('كل المكاتب', 'All offices')}</option>${Object.keys(CITIES).map(k => `<option value="${k}" ${S.where === k ? 'selected' : ''}>${officeName(k)}</option>`).join('')}</select></label><div class="chips">${[['active', L('الحالية', 'Active')], ['late', L('متأخرة', 'Late')], ['unpaid', L('غير مدفوعة', 'Unpaid')], ['done', L('تم تسليمها', 'Delivered')], ['back', L('مرتجعة أو ملغاة', 'Returned or cancelled')]].map(([k, t]) => `<button class="${S.all === k ? 'on' : ''}" aria-pressed="${S.all === k}" data-set="all:${k}">${t} ${n(at.filter(f[k]).length)}</button>`).join('')}</div><ul class="rows">${list.map(parcelRow).join('') || none(L('لا توجد شحنات هنا.', 'No shipments here.'))}</ul></div></div>`;
  },
  network() {
    return `<div class="page"><h1>${L('المكاتب', 'Offices')}</h1><div class="sheet"><ul class="rows">${Object.keys(CITIES).map(k => {
      const inside = S.list.filter(s => holds(s, k)).length, coming = S.list.filter(s => s.stage === 2 && hub(s.to) === k).length;
      return `<li><button class="row" data-set="where:${k}">${icon('store')}<span><b>${officeName(k)}</b><span class="dim">${L(`في المكتب ${n(inside)}، قادمة ${n(coming)}`, `${n(inside)} in office, ${n(coming)} on the way`)}</span></span><span class="end"><b>${lyd(sum(till(k)))}</b><span class="dim">${L('نقد اليوم', 'Cash today')}</span></span></button></li>`;
    }).join('')}</ul></div></div>`;
  },
  rates() {
    return `<div class="page"><h1>${L('الأسعار', 'Prices')}</h1><div class="sheet"><p class="dim">${L('السعر بالدينار لكل منطقة. يرى العميل السعر الجديد فورًا.', 'Price in dinars for each area. Customers see a new price at once.')}</p>${AREAS.map((a, i) => `<h2 class="t">${T(a.n)}</h2>${a.tiers.map(([, towns], j) => `<label class="unit"><span>${towns.map(t => L(t[1], t[2])).join(L('، ', ', '))}</span><input id="rate-${i}-${j}" data-rate="${i}-${j}" type="number" inputmode="decimal" min="0" dir="ltr" value="${esc(S.rate[`${i}-${j}`])}"></label>`).join('')}`).join('')}</div></div>`;
  },
});

Object.assign(ACT, {
  step(keep) {
    const s = byId(S.id), k = stepOf(s); if (!k) return;
    if (k === 'back') return backStep(s);
    if (k === 'deliver' && S.scanned !== s.id) return;
    if (k === 'dispatch' && !s.label) return;
    if (STEPS[k].to === LAST) {
      const proof = proofGiven(s);
      if (!proof) { S.err = proofError(); render(); return toast(S.err); }
      s.proof = proof;
    }
    if (keep) { s.goods = share(s, keep); s.back = s.from === hub(s.to) ? 2 : 1; }
    const to = k === 'dispatch' && s.from === hub(s.to) ? 4 : STEPS[k].to;
    if (k === 'receive') {
      const why = refuse($('#weigh').value, $('#side').value);
      if (why) return toast(why);
      s.kg = +$('#weigh').value; s.side = +$('#side').value;
    }
    const g = keep ? s.goods : goods(s, k), put = x => S.cash.unshift({ id: s.id, who: S.role, city: S.office, ...x });
    if (owes(s, k)) { s.paid = true; S.earned += s.price; put({ a: s.price }); }
    if (g) put({ a: g, goods: true });
    for (let i = s.stage + 1; i <= to; i++) s.days[i] = 0;
    s.stage = to; s.p = to > 2 ? 1 : to === 2 ? .04 : 0; delete s.issue;
    if (to === LAST) s.eta = 0;
    if (S.role === 'courier') S.did.unshift({ id: s.id, k, city: S.office });
    if (S.role === 'office') S.queue = k;
    S.trail = []; S.at = TABS[S.role][0][1];
    if (k === 'receive') { S.trail = [[S.at, null]]; S.at = 'label'; }
    render(true);
    toast(`${n(s.id)} ${T(STAGES[to])}`);
  },
  settle() { byId(S.id).settled = true; render(); toast(L('أُغلق البلاغ', 'Report closed')); },
  fail() { S.failing = true; render(); },
  handin() { purse().forEach(c => { c.in = true; }); render(); toast(L('سُلّم النقد إلى المكتب', 'Cash handed in')); },
});
FORM.find = () => {
  const c = S.q.trim().toUpperCase(), s = S.list.find(x => x.id === c || x.id === 'OYA-' + c);
  if (!s) return toast(c ? L('لم نجد هذا الرقم.', 'Number not found.') : L('أدخل رقم الشحنة.', 'Enter a shipment number.'));
  S.q = ''; openStaff('parcel', s.id);
};
function home(t) { S.trail = []; S.at = TABS[S.role][0][1]; render(true); toast(t); }
// A failed attempt. After the last one, or a refusal, the parcel goes back to the sender.
function failed(why) {
  const s = byId(S.id);
  s.tries = (s.tries || 0) + 1; s.issue = why;
  if (why === 'refused' || s.tries >= MAX_TRIES) s.back = s.from === hub(s.to) ? 2 : 1;
  home(s.back ? L('أُلغيت وستعود إلى المرسل', 'Cancelled, going back to the sender') : L('سُجّلت المحاولة', 'Attempt recorded'));
}
function backStep(s) {
  if (owes(s, 'back')) { s.paid = true; S.earned += s.price; S.cash.unshift({ id: s.id, who: 'office', city: S.office, a: s.price }); }
  s.back++; S.queue = 'back'; home(`${n(s.id)} ${T(BACK[s.back - 1])}`);
}
function giveSender(id) {
  S.cash.find(c => c.id === id && c.goods).returned = true;
  render(); toast(L('استلم المرسل المبلغ', 'The sender has the money'));
}
function openStaff(view, id) {
  S.trail = [...S.trail, [S.at, S.id]].slice(-12);
  S.at = view; S.id = id; S.weigh = S.side = S.err = S.scanned = S.code = S.photo = ''; S.idok = S.failing = false; render(true);
}
function setRole(r) {
  if (!ROLES[r]) return;
  S.role = r; S.at = TABS[r][0][1]; S.trail = []; S.id = null; S.q = S.err = S.weigh = S.side = '';
  $('#toast').classList.remove('show');
  render(true);
  if (location.hash !== '#' + r) location.hash = r;
}
// The office view was first called #branch, and links to it may have been sent.
const hashRole = () => location.hash.slice(1).replace('branch', 'office');
addEventListener('hashchange', () => { const r = hashRole(); if (r !== S.role) setRole(r); });
if (ROLES[hashRole()] && hashRole() !== S.role) setRole(hashRole()); else render(true);
