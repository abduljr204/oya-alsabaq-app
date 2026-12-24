// Sample data for the demo. Every rate, address, branch and shipment here is made up
// and must be replaced with Oya Al Sabaq's real figures before launch.
// Text pairs are [Arabic, English].

const ORIGINS = {
  guangzhou: { n: ['غوانزو، الصين', 'Guangzhou, China'], at: [113.6, 22.6], modes: ['sea', 'air'] },
  istanbul:  { n: ['إسطنبول، تركيا', 'Istanbul, Türkiye'], at: [28.9, 41], modes: ['sea', 'air'] },
  dubai:     { n: ['دبي، الإمارات', 'Dubai, UAE'], at: [55.1, 25.1], modes: ['sea', 'air'] },
  cairo:     { n: ['القاهرة، مصر', 'Cairo, Egypt'], at: [31.2, 30], modes: ['land'] },
  tunis:     { n: ['تونس العاصمة', 'Tunis, Tunisia'], at: [10.2, 36.8], modes: ['land'] },
};
const DESTS = {
  tripoli:  { n: ['طرابلس', 'Tripoli'], at: [13.2, 32.9] },
  misrata:  { n: ['مصراتة', 'Misrata'], at: [15.1, 32.4] },
  benghazi: { n: ['بنغازي', 'Benghazi'], at: [20.05, 32.1] },
};
const MODES = {
  sea:  { n: ['بحري', 'Sea'], hint: ['الأوفر للكميات الكبيرة', 'Lowest cost for large loads'] },
  air:  { n: ['جوي', 'Air'], hint: ['الأسرع للطرود', 'Fastest for parcels'] },
  land: { n: ['بري', 'Land'], hint: ['من الدول المجاورة', 'From neighbouring countries'] },
};
// USD. Sea is priced per cubic metre, air and land per chargeable kilogram.
const RATES = {
  guangzhou: { sea: [195, 38, 45], air: [9.5, 7, 12] },
  istanbul:  { sea: [120, 10, 14], air: [4.8, 3, 6] },
  dubai:     { sea: [150, 22, 28], air: [5.5, 3, 6] },
  cairo:     { land: [1.4, 4, 7] },
  tunis:     { land: [1.2, 2, 4] },
};
const MINIMUM = { sea: 40, air: 15, land: 15 };
const VOLUMETRIC = { air: 6000, land: 4000 };
const DOOR_FEE = 8;

const CARGO = {
  general:     ['بضائع عامة', 'General goods'],
  electronics: ['إلكترونيات', 'Electronics'],
  clothes:     ['ملابس', 'Clothing'],
  furniture:   ['أثاث', 'Furniture'],
  parts:       ['قطع غيار', 'Spare parts'],
};

const STAGES = [
  ['تم إنشاء الحجز', 'Booking created'],
  ['وصلت إلى المخزن', 'Received at warehouse'],
  ['غادرت بلد الشحن', 'Departed origin'],
  ['في الطريق', 'In transit'],
  ['وصلت إلى ليبيا', 'Arrived in Libya'],
  ['التخليص الجمركي', 'Customs clearance'],
  ['جاهزة للتسليم', 'Ready for delivery'],
  ['تم التسليم', 'Delivered'],
];

// days[i] is how many days ago stage i happened. eta is days from today.
const SHIPMENTS = [
  { id: 'OYA-48213', from: 'guangzhou', to: 'misrata', mode: 'sea', cargo: 'electronics', title: ['شاشات ومكبرات صوت', 'Screens and speakers'], pcs: 14, kg: 386, cbm: 2.4, stage: 3, p: .67, days: [38, 33, 27, 25], eta: 13, price: 468, paid: false, door: false, to_name: ['محمد سالم', 'Mohamed Salem'] },
  { id: 'OYA-48377', from: 'istanbul', to: 'tripoli', mode: 'sea', cargo: 'furniture', title: ['طقم جلوس', 'Living room set'], pcs: 6, kg: 240, cbm: 3.1, stage: 5, p: 1, days: [19, 16, 14, 13, 2, 1], eta: 2, price: 380, paid: true, door: true, to_name: ['محمد سالم', 'Mohamed Salem'] },
  { id: 'OYA-48420', from: 'dubai', to: 'benghazi', mode: 'air', cargo: 'parts', title: ['قطع غيار سيارات', 'Car spare parts'], pcs: 2, kg: 18, cbm: .06, stage: 3, p: .45, days: [3, 2, 1, 0], eta: 3, price: 99, paid: false, door: false, to_name: ['علي بن عمر', 'Ali Ben Omar'] },
  { id: 'OYA-47902', from: 'cairo', to: 'tripoli', mode: 'land', cargo: 'clothes', title: ['ملابس أطفال', "Children's clothing"], pcs: 9, kg: 130, cbm: .8, stage: 7, p: 1, days: [24, 23, 22, 21, 18, 17, 16, 15], eta: -15, price: 280, paid: true, door: false, to_name: ['محمد سالم', 'Mohamed Salem'] },
];

const WAREHOUSES = [
  { k: 'guangzhou', lines: ['Oya Al Sabaq / OYA-2047', 'Sample Road 18, Baiyun District', 'Guangzhou, 510000, China'] },
  { k: 'istanbul', lines: ['Oya Al Sabaq / OYA-2047', 'Örnek Sokak 12, Laleli', 'Istanbul, 34130, Türkiye'] },
  { k: 'dubai', lines: ['Oya Al Sabaq / OYA-2047', 'Sample Street 7, Deira', 'Dubai, UAE'] },
];
const BRANCHES = [
  { k: 'tripoli', hours: ['السبت إلى الخميس، 9:00 - 18:00', 'Saturday to Thursday, 9:00 - 18:00'] },
  { k: 'misrata', hours: ['السبت إلى الخميس، 9:00 - 17:00', 'Saturday to Thursday, 9:00 - 17:00'] },
  { k: 'benghazi', hours: ['السبت إلى الخميس، 9:00 - 17:00', 'Saturday to Thursday, 9:00 - 17:00'] },
];
const WALLET = [
  { t: ['شحن رصيد من فرع طرابلس', 'Top-up at Tripoli branch'], d: 4, a: 300 },
  { t: ['دفع الشحنة OYA-48377', 'Payment for OYA-48377'], d: 14, a: -380 },
  { t: ['شحن رصيد من فرع طرابلس', 'Top-up at Tripoli branch'], d: 17, a: 700 },
  { t: ['دفع الشحنة OYA-47902', 'Payment for OYA-47902'], d: 22, a: -280 },
];

// Shipping lanes as [longitude, latitude].
const SUEZ = [[101, 2.8], [97, 5.8], [80, 5.4], [60, 11], [51.5, 12.4], [45, 12], [43.2, 12.8], [41, 16], [38, 21], [34.6, 27], [32.6, 29.8], [32.4, 31.6]];
const LANES = {
  guangzhou: { sea: [[113.6, 21.8], [111.5, 16], [109.5, 9], [104.8, 1.4], [103.4, 1.2], ...SUEZ, [25, 33.6]] },
  istanbul: { sea: [[28.2, 40.8], [26.6, 40.4], [25.8, 39.8], [25, 38.4], [24.4, 37.2], [22.9, 36.1], [20, 34.8]] },
  dubai: { sea: [[55.6, 26], [56.5, 26.5], [57.4, 25.2], [60, 22.3], [57, 17], [52, 13], [45, 12], [43.2, 12.8], [41, 16], [38, 21], [34.6, 27], [32.6, 29.8], [32.4, 31.6], [25, 33.6]] },
  cairo: { land: [[29.8, 30.9], [27.2, 31.2], [25.1, 31.5], [23.9, 32], [21.6, 32.6], [20.05, 32.1], [20.2, 30.75], [18.5, 30.4], [16.6, 31.1], [15.1, 32.2]] },
  tunis: { land: [[10.6, 35.8], [10.6, 34.7], [10.1, 33.9], [11.5, 33.1]] },
};
