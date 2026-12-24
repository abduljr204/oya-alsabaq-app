// Sample data for the demo. Every rate, branch and shipment here is made up
// and must be replaced with Oya Al Sabaq's real figures before launch.
// Text pairs are [Arabic, English]. All shipping is inside Libya.

// at is [longitude, latitude].
const CITIES = {
  tripoli:  { n: ['طرابلس', 'Tripoli'], at: [13.19, 32.86] },
  zawiya:   { n: ['الزاوية', 'Zawiya'], at: [12.73, 32.74] },
  misrata:  { n: ['مصراتة', 'Misrata'], at: [15.09, 32.36] },
  sirte:    { n: ['سرت', 'Sirte'], at: [16.59, 31.18] },
  benghazi: { n: ['بنغازي', 'Benghazi'], at: [20.1, 32.1] },
  bayda:    { n: ['البيضاء', 'Al Bayda'], at: [21.74, 32.76] },
  tobruk:   { n: ['طبرق', 'Tobruk'], at: [23.94, 32.05] },
  sabha:    { n: ['سبها', 'Sabha'], at: [14.43, 27.04] },
};
// Points where the main roads bend or meet.
const JUNCTIONS = {
  khoms: [14.26, 32.6], grein: [15.24, 31.45], lanuf: [18.5, 30.42], brega: [19.6, 30.33], ajdabiya: [20.22, 30.76],
  marj: [20.83, 32.49], derna: [22.6, 32.7], gharyan: [13.02, 32.17], mizda: [12.98, 31.44], shwayrif: [14.26, 29.99], brak: [14.27, 27.55], waddan: [16.14, 29.16],
};
const ROADS = [
  ['zawiya', 'tripoli'], ['tripoli', 'khoms'], ['khoms', 'misrata'], ['misrata', 'grein'], ['grein', 'sirte'], ['sirte', 'lanuf'], ['lanuf', 'brega'], ['brega', 'ajdabiya'], ['ajdabiya', 'benghazi'],
  ['benghazi', 'marj'], ['marj', 'bayda'], ['bayda', 'derna'], ['derna', 'tobruk'], ['ajdabiya', 'tobruk'],
  ['tripoli', 'gharyan'], ['gharyan', 'mizda'], ['mizda', 'shwayrif'], ['shwayrif', 'brak'], ['brak', 'sabha'], ['grein', 'waddan'], ['waddan', 'sabha'],
];

const MODES = {
  standard: { i: 'truck', n: ['عادي', 'Standard'], hint: ['السعر الأوفر', 'Lowest price'] },
  express:  { i: 'bolt', n: ['سريع', 'Express'], hint: ['الأسرع وصولًا', 'Fastest arrival'] },
};
// Libyan dinars. The base covers the first BASE_KG; more distance costs more.
const BASE_KG = 5;
const RATE = { base: 10, perKm: .02, kg: .5, kgPerKm: .001, express: 1.6 };
const VOLUMETRIC = 5000;
const DOOR_FEE = 10, PICKUP_FEE = 5;

const CARGO = {
  parcel:      ['طرد', 'Parcel'],
  documents:   ['مستندات', 'Documents'],
  electronics: ['إلكترونيات', 'Electronics'],
  clothes:     ['ملابس', 'Clothing'],
  furniture:   ['أثاث', 'Furniture'],
  parts:       ['قطع غيار', 'Spare parts'],
};

const STAGES = [
  ['تم إنشاء الحجز', 'Booking created'],
  ['استلمناها من المرسل', 'Received from sender'],
  ['في الطريق', 'On the road'],
  ['وصلت إلى مدينة المستلم', 'Arrived in destination city'],
  ['جاهزة للتسليم', 'Ready for delivery'],
  ['تم التسليم', 'Delivered'],
];
const LAST = STAGES.length - 1;

// days[i] is how many days ago stage i happened. eta is days from today.
const SHIPMENTS = [
  { id: 'OYA-48213', from: 'tripoli', to: 'benghazi', mode: 'standard', cargo: 'electronics', title: ['شاشات ومكبرات صوت', 'Screens and speakers'], pcs: 4, kg: 42, cbm: .2, stage: 2, p: .58, days: [2, 1, 0], eta: 3, price: 88, paid: false, door: false, pickup: false, to_name: ['محمد سالم', 'Mohamed Salem'] },
  { id: 'OYA-48377', from: 'misrata', to: 'tripoli', mode: 'standard', cargo: 'furniture', title: ['طقم جلوس', 'Living room set'], pcs: 6, kg: 180, cbm: .9, stage: 4, p: 1, days: [3, 2, 1, 0, 0], eta: 0, price: 167, paid: true, door: true, pickup: true, to_name: ['محمد سالم', 'Mohamed Salem'] },
  { id: 'OYA-48420', from: 'tripoli', to: 'sabha', mode: 'express', cargo: 'parts', title: ['قطع غيار سيارات', 'Car spare parts'], pcs: 2, kg: 18, cbm: .06, stage: 2, p: .35, days: [1, 0, 0], eta: 1, price: 67, paid: false, door: false, pickup: false, to_name: ['علي بن عمر', 'Ali Ben Omar'] },
  { id: 'OYA-47902', from: 'benghazi', to: 'tobruk', mode: 'standard', cargo: 'clothes', title: ['ملابس أطفال', "Children's clothing"], pcs: 3, kg: 25, cbm: .12, stage: 5, p: 1, days: [12, 11, 11, 10, 9, 9], eta: -9, price: 37, paid: true, door: false, pickup: false, to_name: ['محمد سالم', 'Mohamed Salem'] },
];

const HOURS = ['السبت إلى الخميس، 9:00 - 18:00', 'Saturday to Thursday, 9:00 - 18:00'];
const WALLET = [
  { t: ['شحن رصيد من فرع طرابلس', 'Top-up at Tripoli branch'], d: 1, a: 200 },
  { t: ['دفع الشحنة OYA-48377', 'Payment for OYA-48377'], d: 3, a: -167 },
  { t: ['دفع الشحنة OYA-47902', 'Payment for OYA-47902'], d: 12, a: -37 },
  { t: ['شحن رصيد من فرع طرابلس', 'Top-up at Tripoli branch'], d: 14, a: 300 },
];
