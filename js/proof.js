// Parcel labels, scanning, and proof that a parcel reached its recipient.

// A QR code for a shipment number: version 1, error level M, mask 0. It holds up to
// 20 characters from the set below.
function qrCells(text) {
  const SET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:', bin = (v, len) => v.toString(2).padStart(len, '0');
  let bits = '0010' + bin(text.length, 9);
  for (let i = 0; i < text.length; i += 2) {
    const a = SET.indexOf(text[i]), b = SET.indexOf(text[i + 1]);
    bits += i + 1 < text.length ? bin(a * 45 + b, 11) : bin(a, 6);
  }
  bits = (bits + '0000').slice(0, 128);
  bits = bits.padEnd(Math.ceil(bits.length / 8) * 8, '0');
  const data = bits.match(/.{8}/g).map(b => parseInt(b, 2));
  for (let i = 0; data.length < 16; i++) data.push(i % 2 ? 17 : 236);
  // Reed-Solomon: ten check bytes over GF(256).
  const mul = (a, b) => { let r = 0; for (; b; b >>= 1) { if (b & 1) r ^= a; a = a << 1 ^ (a > 127 ? 285 : 0); } return r; };
  let gen = [1], root = 1;
  for (let i = 0; i < 10; i++) { gen = [...gen, 0].map((c, j) => c ^ (j ? mul(gen[j - 1], root) : 0)); root = mul(root, 2); }
  const rest = [...data, ...Array(10).fill(0)];
  for (let i = 0; i < 16; i++) { const lead = rest[i]; gen.forEach((c, j) => { rest[i + j] ^= mul(c, lead); }); }
  const stream = [...data, ...rest.slice(16)].map(b => bin(b, 8)).join('');

  const size = 21, m = Array.from({ length: size }, () => Array(size).fill(null));
  for (const [r, c] of [[0, 0], [0, 14], [14, 0]]) for (let y = -1; y < 8; y++) for (let x = -1; x < 8; x++) {
    if (m[r + y]?.[c + x] === undefined) continue;
    const ring = Math.max(Math.abs(y - 3), Math.abs(x - 3));
    m[r + y][c + x] = +(ring !== 2 && ring < 4);
  }
  for (let i = 8; i < 13; i++) m[6][i] = m[i][6] = +(i % 2 === 0);
  const format = [...'101010000010010'].map(Number);
  format.forEach((v, i) => {
    if (i < 8) m[8][i < 6 ? i : i + 1] = v; else m[i < 9 ? 7 : 14 - i][8] = v;
    if (i < 7) m[20 - i][8] = v; else m[8][6 + i] = v;
  });
  m[13][8] = 1;
  let at = 0;
  for (let c = 20, up = true; c > 0; c -= 2, up = !up) {
    if (c === 6) c--;
    for (let i = 0; i < size; i++) for (const x of [c, c - 1]) {
      const y = up ? size - 1 - i : i;
      if (m[y][x] === null) m[y][x] = +stream[at++] ^ +((y + x) % 2 === 0);
    }
  }
  return m;
}
const qr = id => `<svg class="qr" viewBox="-4 -4 29 29" role="img" aria-label="${L('رمز الشحنة', 'Shipment code')} ${esc(id)}" shape-rendering="crispEdges"><path fill="#fff" d="M-4-4h29v29H-4z"/><path d="${qrCells(id).flatMap((row, y) => row.map((v, x) => v ? `M${x} ${y}h1v1h-1z` : '')).join('')}"/></svg>`;

// Cash the recipient still has to hand over, for the label.
const onDelivery = s => goodsDue(s) + (s.payer === 'to' && !s.paid ? s.price : 0);
const label = s => `<article class="label"><header><img src="assets/logo.svg" alt="${L('أويا السبق', 'Oya Al Sabaq')}"><b>${city(s.from)}<br>${L('إلى', 'to')} ${city(s.to)}</b></header>
<div class="code">${qr(s.id)}<strong class="num">${esc(s.id)}</strong></div>
<p><small>${L('المستلم', 'Recipient')}</small><b>${esc(T(s.to_name))}</b>${n(s.tel)}<br>${s.door ? esc(T(s.addr)) : L(`يستلم من مكتب ${officeName(hub(s.to))}`, `Collects from the ${officeName(hub(s.to))} office`)}</p>
<p><small>${L('المرسل', 'Sender')}</small>${esc(T(s.by))}</p>
<footer><span>${kg(s.kg)}</span><b>${onDelivery(s) ? L(`يُحصّل ${lyd(onDelivery(s))}`, `Collect ${lyd(onDelivery(s))}`) : L('لا يوجد مبلغ للتحصيل', 'Nothing to collect')}</b></footer>${s.fragile ? `<p class="frag">${L('قابل للكسر', 'FRAGILE')}</p>` : ''}</article>`;

// The recipient has a four-digit code and gives it over once the parcel is in their hands.
const codeOf = s => String(1000 + +s.id.slice(4) * 7919 % 9000);
const codeBox = s => s.me && !sentByMe(s) && s.stage > 1 && s.stage < LAST && !s.back ? `<div class="pass"><span><b>${L('رمز التسليم', 'Delivery code')}</b><br><small>${s.door ? L('أعطه للمندوب بعد أن تستلم الطرد فقط.', 'Give it to the courier only once you have the parcel.') : L('أعطه لموظف المكتب بعد أن تستلم الطرد فقط.', 'Give it to the office only once you have the parcel.')}</small></span><strong class="num">${codeOf(s)}</strong></div>` : '';
const digits = v => v.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '');
function proofGiven(s) {
  if (S.photo) return { how: 'photo', img: S.photo };
  if (digits(S.code) === codeOf(s)) return { how: 'code' };
  return S.role === 'office' && S.idok ? { how: 'id' } : null;
}
const proofError = () => digits(S.code) ? L('الرمز غير صحيح. اطلبه من المستلم مرة أخرى.', 'That code is wrong. Ask the recipient again.') : S.role === 'office' ? L('أدخل رمز التسليم أو أكّد الهوية.', 'Enter the delivery code or confirm the ID.') : L('أدخل رمز التسليم أو التقط صورة.', 'Enter the delivery code or take a photo.');
// A stand-in for people trying the demo without a camera.
const doorPhoto = () => `<svg class="shot" viewBox="0 0 320 200" role="img" aria-label="${L('طرد أمام الباب', 'A parcel at the door')}"><path fill="#d9c7ab" d="M0 0h320v160H0z"/><path fill="#a9967c" d="M0 160h320v40H0z"/><path fill="#6d4a30" d="M104 14h96v146h-96z"/><path fill="#80593b" d="M114 24h34v54h-34zM156 24h34v54h-34zM114 88h34v62h-34zM156 88h34v62h-34z"/><circle cx="192" cy="92" r="4" fill="#e2c26c"/><path fill="#8d7a61" d="M92 160h120v8H92z"/><path fill="#c58f55" d="M170 126h84v56h-84z"/><path fill="#e0b27a" d="M170 126h84v10h-84z"/><path fill="#fff" d="M196 144h34v26h-34z"/><path d="M201 149h8v8h-8zM213 149h12v3h-12zM213 155h9v3h-9zM201 162h24v3h-24z"/></svg>`;
const photo = img => img === 'sample' ? doorPhoto() : `<img class="shot" src="${esc(img)}" alt="${L('صورة التسليم', 'Delivery photo')}">`;
function proofForm(s) {
  const office = S.role === 'office';
  return `<h2 class="t">${L('إثبات التسليم', 'Proof of delivery')}</h2>${S.photo ? `${photo(S.photo)}<button class="btn alt" data-act="retake">${L('احذف الصورة', 'Remove the photo')}</button>` : `<label class="f" style="margin:0">${L('رمز التسليم من المستلم', "The recipient's delivery code")}<input id="code" class="digits" inputmode="numeric" maxlength="4" dir="ltr" autocomplete="off" value="${esc(S.code)}"></label><p class="note" style="margin-top:6px">${L(`للتجربة، الرمز هو ${n(codeOf(s))}.`, `For this demo, the code is ${n(codeOf(s))}.`)}</p>${office ? `<button class="tog" role="switch" aria-checked="${!!S.idok}" data-act="idok"><span><b>${L('ليس لديه الرمز', 'They have no code')}</b><br><span class="dim">${L('راجعت هويته بدلًا منه', 'I checked their ID instead')}</span></span></button>` : `<label class="btn alt shoot">${icon('camera')}${L('أو التقط صورة للطرد', 'Or take a photo of the parcel')}<input id="photo" type="file" accept="image/*" capture="environment"></label><button class="link" data-act="sample">${L('استخدم صورة تجريبية', 'Use a sample photo')}</button>`}`}<p class="err" role="alert">${S.err}</p>`;
}
const proofShown = s => s.stage === LAST && s.proof ? `<h2 class="t">${L('إثبات التسليم', 'Proof of delivery')}</h2>${s.proof.img ? photo(s.proof.img) : ''}<p class="proof">${icon('check')}<span>${{ code: L('أعطى المستلم رمز التسليم', 'The recipient gave the delivery code'), photo: L('صوّر المندوب الطرد عند التسليم', 'The courier took a photo at delivery'), id: L('راجع المكتب هوية المستلم', "The office checked the recipient's ID") }[s.proof.how]}<br><span class="dim">${date(-s.days[LAST])}</span></span></p>` : '';

// S.want is what the scan is for: the shipment being delivered, 'load' for parcels the
// courier takes from the office, or '' for any parcel the office has work on.
const scanList = () => S.want === 'load' ? waiting() : S.want ? S.list.filter(s => s.out && s.door && s.stage === 4 && !s.back && hub(s.to) === S.office).sort((a, b) => a.id < b.id ? 1 : -1) : S.list.filter(s => stepOf(s));
Object.assign(V, {
  label() {
    const s = byId(S.id);
    return `${bar(L('ملصق الطرد', 'Parcel label'))}<div class="sheet" style="padding-top:18px">${label(s)}${s.label ? `<p class="due">${L('الملصق جاهز. ألصقه على الطرد.', 'Label done. Stick it on the parcel.')}${icon('check')}</p><button class="btn" data-act="back">${L('تم', 'Done')}</button><button class="btn alt" data-act="print">${icon('print')}${L('اطبعه مرة أخرى', 'Print it again')}</button>` : `<button class="btn" data-act="print">${icon('print')}${L('اطبع الملصق', 'Print label')}</button>`}</div>`;
  },
  scan() {
    const a = scanList(), t = S.want === 'load' ? L('امسح كل طرد تأخذه معك', 'Scan each parcel you take') : S.want ? L(`امسح الطرد ${n(S.want)}`, `Scan parcel ${n(S.want)}`) : L('امسح ملصق الطرد', 'Scan the parcel label');
    return `${bar(L('مسح الطرد', 'Scan parcel'))}<div class="cam" id="cam"><i></i></div><div class="sheet"><h2 class="t">${t}</h2><p class="dim">${L('في هذا النموذج، اضغط على ملصق بدل توجيه الكاميرا إليه.', 'In this demo, tap a label instead of pointing the camera at it.')}</p><ul class="rows">${a.map(s => `<li><button class="row" data-scan="${esc(s.id)}">${qr(s.id)}<span><b>${title(s)}</b><span class="dim num">${esc(s.id)}</span></span></button></li>`).join('') || none(L('لا توجد طرود هنا.', 'No parcels here.'))}</ul>
<form data-form="scan"><label class="f" style="margin:18px 0 0">${L('الملصق تالف؟ اكتب الرقم', 'Label damaged? Type the number')}<input id="typed" dir="ltr" autocomplete="off" placeholder="48402"></label><button class="btn alt">${L('تحقق من الرقم', 'Check number')}</button></form></div>`;
  },
});

const startScan = want => { const id = S.id; openStaff('scan', id); S.want = want; render(true); };
let scanning = 0;
function scanned(id) {
  if (scanning) return;
  const s = scanList().find(x => x.id === id), ok = s && (!S.want || S.want === 'load' || S.want === id), cam = $('#cam');
  cam.innerHTML = s ? qr(id) : '<i></i>'; cam.className = `cam ${ok ? 'good' : 'bad'}`; $('#screen').scrollTop = 0;
  if (!ok) return toast(s ? L(`طرد خاطئ. المطلوب ${n(S.want)}.`, `Wrong parcel. You need ${n(S.want)}.`) : L('هذا الطرد ليس في قائمتك.', 'This parcel is not on your list.'));
  scanning = setTimeout(() => {
    scanning = 0;
    if (S.at !== 'scan') return;
    if (!S.want) { S.trail.pop(); S.at = 'desk'; S.id = null; return openStaff('parcel', id); }
    if (S.want === 'load') {
      s.out = true;
      return waiting().length ? (render(true), toast(L(`${n(id)} معك الآن`, `You have ${n(id)}`))) : home(L('كل الطرود معك الآن', 'You have all the parcels'));
    }
    S.scanned = id; ACT.back(); toast(L('هذا هو الطرد الصحيح', 'This is the right parcel'));
  }, 700);
}
FORM.scan = () => { const c = digits($('#typed').value); scanned('OYA-' + c); };

Object.assign(ACT, {
  scan() { startScan(''); },
  load() { startScan('load'); },
  check() { startScan(S.id); },
  label() { openStaff('label', S.id); },
  print() {
    let opened = false;
    const box = $('#print'), seen = () => { opened = true; };
    box.innerHTML = label(byId(S.id)); addEventListener('beforeprint', seen);
    try { print(); } catch {}
    removeEventListener('beforeprint', seen);
    byId(S.id).label = true; render();
    // A preview inside another page may not be allowed to open the print window.
    if (!opened) toast(L('الطباعة غير متاحة في هذه المعاينة، واعتبرنا الملصق مطبوعًا.', "This preview can't print, so we marked the label as printed."));
  },
  idok() { S.idok = !S.idok; S.err = ''; render(); },
  sample() { S.photo = 'sample'; S.err = ''; render(); },
  retake() { S.photo = ''; render(); },
});
document.addEventListener('click', e => { const b = e.target.closest('[data-scan]'); if (b) scanned(b.dataset.scan); });
document.addEventListener('input', e => { if (e.target.id === 'code') { S.code = e.target.value; save(); } });
document.addEventListener('change', async e => {
  const file = e.target.id === 'photo' && e.target.files[0], id = S.id;
  if (!file) return;
  try {
    // Kept small, because it is stored in the browser.
    const img = await createImageBitmap(file), k = Math.min(1, 480 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    if (S.at !== 'stop' || S.id !== id) return;
    S.photo = c.toDataURL('image/jpeg', .6); S.err = ''; render();
  } catch { toast(L('تعذر فتح الصورة. جرّب صورة أخرى.', 'Could not open the photo. Try another one.')); }
});
