// The courier, branch and manager views, and the switch between the four users.
// Everyone works on the same S.list, so a step taken by one shows for the others.
const TABS = {
  customer: [['home', 'home', ['الرئيسية', 'Home']], ['box', 'shipments', ['شحناتي', 'Shipments']], ['plus', 'ship', ['شحنة جديدة', 'New shipment']], ['wallet', 'wallet', ['المحفظة', 'Wallet']], ['user', 'account', ['حسابي', 'Account']]],
  courier: [['truck', 'stops', ['المحطات', 'Stops']], ['check', 'finished', ['المنجزة', 'Done']], ['wallet', 'purse', ['النقد', 'Cash']]],
  branch: [['store', 'desk', ['العمل اليوم', 'Today']], ['box', 'stock', ['شحنات الفرع', 'Parcels']], ['wallet', 'till', ['الصندوق', 'Cash']]],
  manager: [['chart', 'overview', ['نظرة عامة', 'Overview']], ['box', 'all', ['الشحنات', 'Shipments']], ['store', 'network', ['الفروع', 'Branches']], ['calc', 'prices', ['الأسعار', 'Prices']]],
};
const ROLES = {
  customer: { n: ['العميل', 'Customer'], head: ['كل شحناتك داخل ليبيا في تطبيق واحد', 'Every shipment across Libya in one app'], tour: [
    ['truck', 'detail', ['تتبع شحنة على الخريطة', 'Track a shipment on the map'], ['كل مرحلة من الاستلام إلى التسليم', 'Every stage from collection to delivery']],
    ['calc', 'quote', ['احسب سعر الشحن', 'Price a shipment'], ['بين المدن الليبية، عادي أو سريع', 'Between Libyan cities, standard or express']],
    ['plus', 'ship', ['أنشئ شحنة جديدة', 'Book a new shipment'], ['ثلاث خطوات ورقم تتبع فوري', 'Three steps and an instant tracking number']],
    ['wallet', 'wallet', ['ادفع من المحفظة', 'Pay from the wallet'], ['الرصيد والمستحقات والحركات', 'Balance, amounts due and activity']]] },
  courier: { n: ['المندوب', 'Courier'], head: ['المندوب يعرف محطته التالية', 'Couriers always know the next stop'], tour: [
    ['truck', 'stops', ['محطات اليوم', "Today's stops"], ['استلام من المرسلين وتسليم للمستلمين', 'Pickups from senders, deliveries to recipients']],
    ['check', 'finished', ['ما تم إنجازه', 'Finished stops'], ['سجل اليوم', 'The record for today']],
    ['wallet', 'purse', ['النقد المحصّل', 'Cash collected'], ['ثم تسليمه إلى الفرع', 'Then handed in to the branch']]] },
  branch: { n: ['الفرع', 'Branch'], head: ['كل طرد في الفرع له خطوة واضحة', 'Every parcel in the branch has a clear next step'], tour: [
    ['scale', 'desk', ['استلم ووزّن وأرسل', 'Receive, weigh and send'], ['أربع قوائم لعمل اليوم', "Four lists for the day's work"]],
    ['box', 'stock', ['شحنات الفرع', 'Branch parcels'], ['الصادرة والواردة', 'Outgoing and incoming']],
    ['wallet', 'till', ['صندوق الفرع', 'Branch cash'], ['من الفرع ومن المندوبين', 'From the counter and the couriers']]] },
  manager: { n: ['المدير', 'Manager'], head: ['الشركة كلها على شاشة واحدة', 'The whole company on one screen'], tour: [
    ['chart', 'overview', ['نظرة عامة', 'Overview'], ['الأرقام والخريطة وما يحتاج انتباهك', 'Figures, map and what needs attention']],
    ['box', 'all', ['كل الشحنات', 'All shipments'], ['المتأخرة وغير المدفوعة', 'Late and unpaid ones too']],
    ['store', 'network', ['الفروع', 'Branches'], ['ما ينتظر في كل فرع', 'What is waiting in each branch']],
    ['calc', 'prices', ['غيّر الأسعار', 'Change prices'], ['يراها العميل فورًا', 'Customers see them at once']]] },
};
const ISSUES = { away: ['المستلم لا يرد', 'No answer'], address: ['العنوان غير صحيح', 'Wrong address'], later: ['طلب المستلم التأجيل', 'Asked for another day'] };

// Each step moves a shipment to stage `to`. `cash` steps take payment if it is still due.
const STEPS = {
  collect:  { n: ['استلام', 'Pickup'], btn: ['استلمت الطرد', 'Parcel collected'], to: 1 },
  deliver:  { n: ['تسليم', 'Delivery'], btn: ['تم التسليم', 'Delivered'], to: LAST, cash: true },
  receive:  { n: ['للاستلام', 'To receive'], btn: ['استلام الشحنة', 'Receive parcel'], to: 1 },
  dispatch: { n: ['للإرسال', 'To send out'], btn: ['حمّلها على الشاحنة', 'Load on the truck'], to: 2 },
  arrive:   { n: ['قادمة إلى الفرع', 'On the way here'], btn: ['وصلت إلى الفرع', 'Arrived at the branch'], to: 4 },
  handover: { n: ['للتسليم في الفرع', 'To hand over'], btn: ['سلّمها للمستلم', 'Hand to recipient'], to: LAST, cash: true },
};
function stepOf(s, role = S.role) {
  const b = S.branch, out = s.from === b, here = s.to === b;
  if (role === 'courier') return s.stage === 0 && s.pickup && out ? 'collect' : s.stage === 4 && s.door && here ? 'deliver' : null;
  if (role !== 'branch') return null;
  if (s.stage === 0) return out && !s.pickup ? 'receive' : null;
  if (s.stage === 1) return out ? 'dispatch' : null;
  if (s.stage === 2 || s.stage === 3) return here ? 'arrive' : null;
  return s.stage === 4 && here && !s.door ? 'handover' : null;
}
const queue = k => S.list.filter(s => stepOf(s) === k);
// A parcel waiting in the branch for its owner is not late.
const late = s => s.eta < 0 && (s.stage < 4 || s.stage === 4 && s.door);
const kg = v => L(`${n(v)} كجم`, `${n(v)} kg`);
const sum = a => a.reduce((t, x) => t + x.a, 0);
const purse = () => S.cash.filter(c => c.who === 'courier' && !c.in && c.city === S.branch);
const till = (b = S.branch) => S.cash.filter(c => c.city === b && (c.who === 'branch' || c.in));

const head = (h, sub, more = '') => `<section class="staff"><div class="top"><img src="assets/logo-white.svg" alt="${L('أويا السبق', 'Oya Al Sabaq')}"><button data-act="lang">${L('EN', 'AR')}</button></div><h1>${h}</h1><p>${sub}</p>${more}</section>`;
const cities = (id, label, all = '') => `<label class="who">${label}<select id="${id}" data-state="${id}">${all && `<option value="">${all}</option>`}${Object.keys(CITIES).map(k => `<option value="${k}" ${S[id] === k ? 'selected' : ''}>${city(k)}</option>`).join('')}</select></label>`;
const none = t => `<li class="row dim">${t}</li>`;
const stopRow = (s, k) => `<li><button class="row" data-stop="${esc(s.id)}">${icon(k === 'collect' ? 'box' : 'home')}<span><b>${esc(T(k === 'collect' ? s.by : s.to_name))}</b><span class="dim">${esc(T((k === 'collect' ? s.paddr : s.addr)))}</span></span><span class="end"><span class="st">${s.issue ? L('إعادة محاولة', 'Try again') : T(STEPS[k].n)}</span>${k === 'deliver' && !s.paid ? `<br>${lyd(s.price)}` : ''}</span></button></li>`;
const parcelRow = s => `<li><button class="row" data-parcel="${esc(s.id)}">${icon(MODES[s.mode].i)}<span><b>${title(s)}</b><span class="dim">${route(s)}</span></span><span class="end">${late(s) ? `<span class="st">${L('متأخرة', 'Late')}</span>` : status(s)}<br><span class="dim num">${esc(s.id)}</span></span></button></li>`;
const cashRows = (a, empty) => `<ul class="rows">${a.map(c => `<li class="row"><span><b>${n(c.id)}</b><span class="dim">${c.who === 'courier' ? L('من المندوب', 'From the courier') : L('دفع في الفرع', 'Paid at the counter')}</span></span><span class="plus">${lyd(c.a, '+')}</span></li>`).join('') || none(empty)}</ul>`;

function weighed(s) {
  const w = S.weigh === '' ? s.kg : +S.weigh;
  if (!(w > 0)) return L('أدخل وزنًا أكبر من صفر.', 'Enter a weight above zero.');
  return s.paid ? L(`مدفوعة: ${lyd(s.price)}`, `Already paid: ${lyd(s.price)}`) : L(`السعر النهائي: ${lyd(cost({ ...s, kg: w }).total)}`, `Final price: ${lyd(cost({ ...s, kg: w }).total)}`);
}
const samplePrice = () => {
  const x = { from: 'tripoli', to: 'benghazi', kg: 10, cbm: 0 };
  return `<div><span class="dim">${L('طرابلس إلى بنغازي، 10 كجم', 'Tripoli to Benghazi, 10 kg')}</span><br><strong>${lyd(cost({ ...x, mode: 'standard' }).total)}</strong></div><div class="end">${L('سريع', 'Express')}<br>${lyd(cost({ ...x, mode: 'express' }).total)}</div>`;
};
const due = s => s.paid ? `<p class="due">${L('مدفوعة مسبقًا', 'Already paid')}${icon('check')}</p>` : `<p class="due">${L('حصّل نقدًا', 'Collect in cash')}<b>${lyd(s.price)}</b></p>`;

Object.assign(V, {
  // Courier
  stops() {
    const next = S.list.filter(s => stepOf(s)).sort((a, b) => !!a.issue - !!b.issue), done = S.did.filter(x => x.city === S.branch).length, all = next.length + done, [s, ...rest] = next, k = s && stepOf(s);
    return `${head(L('أهلًا خالد', 'Hi Khaled'), L(`أنجزت ${n(done)} من ${n(all)} محطات اليوم`, `${n(done)} of ${n(all)} stops done today`), `<div class="meter"><i style="width:${all ? done / all * 100 : 0}%"></i></div>${cities('branch', L('مدينتي', 'My city'))}`)}<div class="sheet">
${s ? `<h2 class="t">${L('المحطة التالية', 'Next stop')}</h2><button class="next go" style="margin:0" data-stop="${esc(s.id)}">${icon(k === 'collect' ? 'box' : 'home')}<span><b>${T(STEPS[k].n)}: ${esc(T(k === 'collect' ? s.by : s.to_name))}</b><span class="dim">${esc(T(k === 'collect' ? s.paddr : s.addr))}</span></span>${icon('back', S.lang === 'ar' ? 'turn' : '')}</button>${rest.length ? `<h2 class="t">${L('بعدها', 'After that')}</h2><ul class="rows">${rest.map(x => stopRow(x, stepOf(x))).join('')}</ul>` : ''}` : `<div class="done">${icon('check')}<h1>${L('لا توجد محطات متبقية', 'No stops left')}</h1></div>`}</div>`;
  },
  stop() {
    const s = byId(S.id), k = stepOf(s, 'courier');
    if (!k) return V.stops();
    const got = k === 'collect';
    return `${bar(got ? L('استلام من المرسل', 'Pick up from sender') : L('تسليم للمستلم', 'Deliver to recipient'))}<div class="sheet"><div class="hd"><div><h2>${esc(T(got ? s.by : s.to_name))}</h2><span>${esc(T(got ? s.paddr : s.addr))}، ${city(S.branch)}</span></div></div>
${got ? '' : `<a class="btn alt" href="tel:${esc(s.tel)}">${icon('phone')}${n(s.tel)}</a>${due(s)}`}${s.issue ? `<p class="warn">${icon('bell')}<span>${L('آخر محاولة: ', 'Last attempt: ')}${T(ISSUES[s.issue])}</span></p>` : ''}
<dl class="facts" style="margin-top:20px">${[[L('الشحنة', 'Shipment'), n(s.id)], [L('البضاعة', 'Goods'), title(s)], [L('عدد القطع', 'Pieces'), n(s.pcs)], [L('الوزن', 'Weight'), kg(s.kg)]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
<button class="btn" data-act="step">${icon('check')}${!got && !s.paid ? L('استلمت المبلغ وسلّمت الطرد', 'Cash taken, parcel delivered') : T(STEPS[k].btn)}</button>
${got ? '' : S.failing ? `<h2 class="t">${L('ما السبب؟', 'What happened?')}</h2><div class="chips">${Object.entries(ISSUES).map(([i, t]) => `<button data-set="issue:${i}">${T(t)}</button>`).join('')}</div>` : `<button class="btn alt" data-act="fail">${L('لم أتمكن من التسليم', 'Could not deliver')}</button>`}</div>`;
  },
  finished: () => `<div class="page"><h1>${L('المنجزة اليوم', 'Done today')}</h1><div class="sheet"><ul class="rows">${S.did.filter(x => x.city === S.branch).map(x => { const s = byId(x.id); return `<li class="row">${icon('check')}<span><b>${esc(T(x.k === 'collect' ? s.by : s.to_name))}</b><span class="dim num">${esc(s.id)}</span></span><span class="st done">${T(STEPS[x.k].n)}</span></li>`; }).join('') || none(L('لم تنجز أي محطة بعد.', 'No stops done yet.'))}</ul></div></div>`,
  purse() {
    const a = purse();
    return `<div class="page"><h1>${L('النقد', 'Cash')}</h1></div><section class="bal"><span class="dim">${L('معك الآن', 'With you now')}</span><strong>${lyd(sum(a))}</strong></section><div class="sheet">${a.length ? `<button class="btn" data-act="handin">${L(`سلّمه إلى فرع ${city(S.branch)}`, `Hand in at ${city(S.branch)} branch`)}</button>` : ''}<h2 class="t">${L('المحصّل', 'Collected')}</h2>${cashRows(a, L('لا يوجد نقد معك.', 'You are not holding any cash.'))}</div>`;
  },
  // Branch
  desk() {
    const Q = ['receive', 'dispatch', 'arrive', 'handover'], q = queue(S.queue);
    return `${head(L(`فرع ${city(S.branch)}`, `${city(S.branch)} branch`), L('سارة، موظفة الفرع', 'Sara, branch staff'), `<form class="track" data-form="find"><input id="track-code" aria-label="${L('رقم الشحنة', 'Shipment number')}" placeholder="${L('أدخل رقم الشحنة', 'Enter a shipment number')}" value="${esc(S.q)}" autocomplete="off"><button aria-label="${L('بحث', 'Search')}">${icon('search')}</button></form>${cities('branch', L('الفرع', 'Branch'))}`)}<div class="sheet"><div class="queues">${Q.map(k => `<button class="${S.queue === k ? 'on' : ''}" aria-pressed="${S.queue === k}" data-set="queue:${k}"><b>${n(queue(k).length)}</b>${T(STEPS[k].n)}</button>`).join('')}</div><h2 class="t">${T(STEPS[S.queue].n)}</h2><ul class="rows">${q.map(parcelRow).join('') || none(L('لا يوجد شيء هنا الآن.', 'Nothing here right now.'))}</ul></div>`;
  },
  parcel() {
    const s = byId(S.id), k = stepOf(s), wait = S.role === 'branch' && !k && s.stage < LAST;
    return `${bar(title(s))}${routeMap(s)}<div class="sheet"><div class="hd"><div>${status(s)}<h2 class="num">${esc(s.id)}</h2></div><div class="end"><span class="dim">${s.stage === LAST ? L('سُلّمت في', 'Delivered') : L('الوصول المتوقع', 'Expected')}</span><h2>${date(s.eta)}</h2></div></div>
${late(s) ? `<p class="warn">${icon('bell')}<span>${L('تجاوزت الموعد المتوقع.', 'Past its expected date.')}</span></p>` : ''}${s.issue ? `<p class="warn">${icon('bell')}<span>${L('تعذر التسليم: ', 'Delivery failed: ')}${T(ISSUES[s.issue])}</span></p>` : ''}
${k === 'receive' ? `<label class="f" style="margin-top:18px">${L('الوزن على الميزان (كجم)', 'Weight on the scale (kg)')}<input id="weigh" type="number" inputmode="decimal" min="0" dir="ltr" value="${esc(S.weigh === '' ? s.kg : S.weigh)}"></label><p id="weighed" role="status"><b>${weighed(s)}</b></p>` : ''}${k === 'handover' ? due(s) + `<p class="note">${L('اطلب هوية المستلم قبل التسليم.', "Check the recipient's ID first.")}</p>` : ''}
${k ? `<button class="btn" data-act="step">${icon(k === 'dispatch' ? 'truck' : 'check')}${k === 'dispatch' && s.from === s.to ? L('جاهزة للتسليم', 'Ready for delivery') : k === 'handover' && !s.paid ? L('استلمت المبلغ وسلّمت الطرد', 'Cash taken, parcel handed over') : T(STEPS[k].btn)}</button>` : ''}${wait ? `<p class="note">${s.stage === 0 && s.pickup && s.from === S.branch ? L('بانتظار أن يستلمها المندوب.', 'Waiting for the courier to pick it up.') : s.stage === 4 && s.to === S.branch ? L('مع المندوب للتسليم إلى الباب.', 'With the courier for door delivery.') : L('لا يوجد إجراء مطلوب من هذا الفرع الآن.', 'This branch has nothing to do for it now.')}</p>` : ''}
<h2 class="t">${L('التفاصيل', 'Details')}</h2><dl class="facts">${[[L('المرسل', 'Sender'), esc(T(s.by))], [L('المستلم', 'Recipient'), esc(T(s.to_name))], [L('المسار', 'Route'), route(s)], [L('الخدمة', 'Service'), T(MODES[s.mode].n)], [L('القطع والوزن', 'Pieces and weight'), L(`${n(s.pcs)} قطعة، ${kg(s.kg)}`, `${n(s.pcs)}, ${kg(s.kg)}`)], [L('التكلفة', 'Cost'), `${lyd(s.price)} ${s.paid ? L('مدفوعة', 'paid') : L('غير مدفوعة', 'unpaid')}`]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>${progress(s)}</div>`;
  },
  stock() {
    const a = S.list.filter(s => s.stage < LAST), out = a.filter(s => s.from === S.branch && s.stage < 2), inn = a.filter(s => s.to === S.branch && s.stage > 1);
    return `<div class="page"><h1>${L(`شحنات فرع ${city(S.branch)}`, `${city(S.branch)} parcels`)}</h1><div class="sheet"><h2 class="t">${L('الصادرة', 'Outgoing')}</h2><ul class="rows">${out.map(parcelRow).join('') || none(L('لا توجد شحنات صادرة.', 'No outgoing parcels.'))}</ul><h2 class="t">${L('الواردة', 'Incoming')}</h2><ul class="rows">${inn.map(parcelRow).join('') || none(L('لا توجد شحنات واردة.', 'No incoming parcels.'))}</ul></div></div>`;
  },
  till() {
    const a = till(), p = sum(purse());
    return `<div class="page"><h1>${L('صندوق الفرع', 'Branch cash')}</h1></div><section class="bal"><span class="dim">${L('نقد اليوم', 'Cash today')}</span><strong>${lyd(sum(a))}</strong></section><div class="sheet">${p ? `<p class="warn">${icon('wallet')}<span>${L(`مع المندوب ${lyd(p)} لم تُسلّم بعد.`, `The courier still holds ${lyd(p)}.`)}</span></p>` : ''}<h2 class="t">${L('الحركات', 'Activity')}</h2>${cashRows(a, L('لا يوجد نقد بعد.', 'No cash yet.'))}</div>`;
  },
  // Manager
  overview() {
    const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(S.born + (i - 6) * DAY), v = BY_WEEKDAY[d.getDay()]; return { d, v: i === 6 ? Math.round(v * .6) + S.booked : v }; });
    const top = Math.max(...week.map(x => x.v)), live = S.list.filter(s => s.stage < LAST), bad = live.filter(s => late(s) || s.issue), today = week[6].v;
    const fig = [[L('شحنات اليوم', 'Booked today'), n(today)], [L('إيراد اليوم', 'Revenue today'), lyd((today - S.booked) * AVERAGE_PRICE + S.earned)], [L('في الطريق', 'On the road'), n(live.filter(s => s.stage === 2).length)], [L('متأخرة', 'Late'), n(live.filter(late).length)]];
    return `${head(L('كل الفروع', 'All branches'), L('عبد الله، مدير الشركة', 'Abdullah, company manager'), `<div class="figs">${fig.map(([t, v]) => `<div><span>${t}</span><b>${v}</b></div>`).join('')}</div>`)}<div class="sheet">
<h2 class="t">${L('الشبكة الآن', 'The network now')}</h2>${networkMap(S.list)}<p class="key"><span><i></i>${L('طرود في الفرع', 'Parcels in a branch')}</span><span><i class="o"></i>${L('شحنة في الطريق', 'Shipment on the road')}</span></p>
<h2 class="t">${L('تحتاج انتباهك', 'Needs your attention')}</h2><ul class="rows">${bad.map(parcelRow).join('') || none(L('كل شيء في موعده.', 'Everything is on time.'))}</ul>
<h2 class="t">${L('الحجوزات في آخر 7 أيام', 'Bookings in the last 7 days')}</h2><div class="bars">${week.map(x => `<div><b>${n(x.v)}</b><i style="height:${Math.round(x.v / top * 112)}px"></i>${x.d.toLocaleDateString(L('ar-LY', 'en-GB'), { weekday: 'short' })}</div>`).join('')}</div></div>`;
  },
  all() {
    const f = { active: s => s.stage < LAST, late, unpaid: s => !s.paid, done: s => s.stage === LAST }, at = S.list.filter(s => !S.where || s.from === S.where || s.to === S.where), list = at.filter(f[S.all]);
    return `<div class="page"><h1>${L('كل الشحنات', 'All shipments')}</h1><div class="sheet"><label class="f" style="margin:8px 0">${L('الفرع', 'Branch')}<select id="where" data-state="where"><option value="">${L('كل الفروع', 'All branches')}</option>${Object.keys(CITIES).map(k => `<option value="${k}" ${S.where === k ? 'selected' : ''}>${city(k)}</option>`).join('')}</select></label><div class="chips">${[['active', L('الحالية', 'Active')], ['late', L('متأخرة', 'Late')], ['unpaid', L('غير مدفوعة', 'Unpaid')], ['done', L('تم تسليمها', 'Delivered')]].map(([k, t]) => `<button class="${S.all === k ? 'on' : ''}" aria-pressed="${S.all === k}" data-set="all:${k}">${t} ${n(at.filter(f[k]).length)}</button>`).join('')}</div><ul class="rows">${list.map(parcelRow).join('') || none(L('لا توجد شحنات هنا.', 'No shipments here.'))}</ul></div></div>`;
  },
  network() {
    return `<div class="page"><h1>${L('الفروع', 'Branches')}</h1><div class="sheet"><ul class="rows">${Object.keys(CITIES).map(k => {
      const inside = S.list.filter(s => s.stage < 2 ? s.from === k : s.stage > 2 && s.stage < LAST && s.to === k).length, coming = S.list.filter(s => s.stage === 2 && s.to === k).length;
      return `<li><button class="row" data-set="where:${k}">${icon('store')}<span><b>${city(k)}</b><span class="dim">${L(`في الفرع ${n(inside)}، قادمة ${n(coming)}`, `${n(inside)} in branch, ${n(coming)} on the way`)}</span></span><span class="end"><b>${lyd(sum(till(k)))}</b><span class="dim">${L('نقد اليوم', 'Cash today')}</span></span></button></li>`;
    }).join('')}</ul></div></div>`;
  },
  prices() {
    const row = (k, t, sub, st) => `<label class="unit"><span>${t}<small>${sub}</small></span><input id="rate-${k}" data-rate="${k}" type="number" inputmode="decimal" min="0" step="${st}" dir="ltr" value="${esc(S.rate[k])}"></label>`, d = L('دينار', 'Dinars');
    return `<div class="page"><h1>${L('الأسعار', 'Prices')}</h1><div class="sheet"><p class="dim">${L('يرى العميل السعر الجديد في حجزه التالي.', 'Customers see the new price on their next booking.')}</p><section class="price" id="sample">${samplePrice()}</section><div style="margin-top:14px">${row('base', L('السعر الأساسي', 'Base price'), L('دينار، أول 5 كجم', 'Dinars, first 5 kg'), 1)}${row('kg', L('كل كيلو إضافي', 'Each extra kilo'), d, .1)}${row('express', L('الخدمة السريعة', 'Express service'), L('مضروبة في السعر العادي', 'Times the standard price'), .1)}${row('pickup', L('الاستلام من الباب', 'Door pickup'), d, 1)}${row('door', L('التوصيل إلى الباب', 'Door delivery'), d, 1)}</div></div></div>`;
  },
});

Object.assign(ACT, {
  step() {
    const s = byId(S.id), k = stepOf(s); if (!k) return;
    const to = k === 'dispatch' && s.from === s.to ? 4 : STEPS[k].to;
    if (k === 'receive') {
      const w = S.weigh === '' ? s.kg : +S.weigh;
      if (!(w > 0)) return toast(L('أدخل وزنًا أكبر من صفر.', 'Enter a weight above zero.'));
      s.kg = w; if (!s.paid) s.price = cost(s).total;
    }
    if (STEPS[k].cash && !s.paid) { s.paid = true; S.earned += s.price; S.cash.unshift({ id: s.id, a: s.price, who: S.role, city: S.branch }); }
    for (let i = s.stage + 1; i <= to; i++) s.days[i] = 0;
    s.stage = to; s.p = to > 2 ? 1 : to === 2 ? .04 : 0; delete s.issue;
    if (to === LAST) s.eta = 0;
    if (S.role === 'courier') S.did.unshift({ id: s.id, k, city: S.branch });
    if (S.role === 'branch') S.queue = k;
    S.trail = []; S.at = TABS[S.role][0][1]; render(true);
    toast(`${n(s.id)} ${T(STAGES[to])}`);
  },
  fail() { S.failing = true; render(); },
  handin() { purse().forEach(c => { c.in = true; }); render(); toast(L('سُلّم النقد إلى الفرع', 'Cash handed in')); },
});
FORM.find = () => {
  const c = S.q.trim().toUpperCase(), s = S.list.find(x => x.id === c || x.id === 'OYA-' + c);
  if (!s) return toast(c ? L('لم نجد هذا الرقم.', 'Number not found.') : L('أدخل رقم الشحنة.', 'Enter a shipment number.'));
  S.q = ''; openStaff('parcel', s.id);
};
function openStaff(view, id) {
  S.trail = [...S.trail, [S.at, S.id]].slice(-12);
  S.at = view; S.id = id; S.weigh = ''; S.failing = false; render(true);
}
function setRole(r) {
  if (!ROLES[r]) return;
  S.role = r; S.at = TABS[r][0][1]; S.trail = []; S.id = null; S.q = S.err = S.weigh = '';
  $('#toast').classList.remove('show');
  render(true);
  if (location.hash !== '#' + r) location.hash = r;
}
addEventListener('hashchange', () => { const r = location.hash.slice(1); if (r !== S.role) setRole(r); });
if (ROLES[location.hash.slice(1)] && location.hash.slice(1) !== S.role) setRole(location.hash.slice(1)); else render(true);
