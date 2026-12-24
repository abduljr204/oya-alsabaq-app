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
// The manager can change base, kg, express, door and pickup in the demo.
const RATE = { base: 10, perKm: .02, kg: .5, kgPerKm: .001, express: 1.6, door: 10, pickup: 5 };
const VOLUMETRIC = 5000;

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
  { id: 'OYA-48213', me: true, by: ['شركة النور', 'Al Noor Company'], tel: '0912345601', addr: null, from: 'tripoli', to: 'benghazi', mode: 'standard', cargo: 'electronics', title: ['شاشات ومكبرات صوت', 'Screens and speakers'], pcs: 4, kg: 42, cbm: .2, stage: 2, p: .58, days: [2, 1, 0], eta: 3, price: 88, paid: false, door: false, pickup: false, to_name: ['محمد سالم', 'Mohamed Salem'] },
  { id: 'OYA-48377', me: true, by: ['معرض البيت', 'Al Bayt Furniture'], tel: '0912345602', addr: ['حي الأندلس، قرب المسجد', 'Hay Al-Andalus, near the mosque'], from: 'misrata', to: 'tripoli', mode: 'standard', cargo: 'furniture', title: ['طقم جلوس', 'Living room set'], pcs: 6, kg: 180, cbm: .9, stage: 4, p: 1, days: [3, 2, 1, 0, 0], eta: 0, price: 167, paid: true, door: true, pickup: true, to_name: ['محمد سالم', 'Mohamed Salem'] },
  { id: 'OYA-48420', me: true, by: ['محمد سالم', 'Mohamed Salem'], tel: '0912345603', addr: null, from: 'tripoli', to: 'sabha', mode: 'express', cargo: 'parts', title: ['قطع غيار سيارات', 'Car spare parts'], pcs: 2, kg: 18, cbm: .06, stage: 2, p: .35, days: [1, 0, 0], eta: 1, price: 67, paid: false, door: false, pickup: false, to_name: ['علي بن عمر', 'Ali Ben Omar'] },
  { id: 'OYA-47902', me: true, by: ['محل الطفل', 'Al Tifl Shop'], tel: '0912345602', addr: null, from: 'benghazi', to: 'tobruk', mode: 'standard', cargo: 'clothes', title: ['ملابس أطفال', "Children's clothing"], pcs: 3, kg: 25, cbm: .12, stage: 5, p: 1, days: [12, 11, 11, 10, 9, 9], eta: -9, price: 37, paid: true, door: false, pickup: false, to_name: ['محمد سالم', 'Mohamed Salem'] },
  // Other customers' shipments: only staff see these. Prices come from RATE.
  { id: 'OYA-48402', from: 'benghazi', to: 'tripoli', mode: 'express', cargo: 'electronics', title: ['هاتف', 'Mobile phone'], pcs: 1, kg: 1, cbm: 0.004, stage: 4, p: 1, days: [2, 2, 1, 0, 0], eta: 0, paid: false, pickup: false, paddr: null, door: true, addr: ['بن عاشور، عمارة 14', 'Ben Ashour, building 14'], by: ['إلكترونيات المدينة', 'City Electronics'], to_name: ['سالمة الورفلي', 'Salma Al-Werfalli'], tel: '0912345611' },
  { id: 'OYA-48409', from: 'sabha', to: 'tripoli', mode: 'standard', cargo: 'parcel', title: ['تمور', 'Dates'], pcs: 3, kg: 24, cbm: 0.05, stage: 4, p: 1, days: [5, 4, 3, 0, 0], eta: 0, paid: true, pickup: false, paddr: null, door: true, addr: ['قرقارش، شارع البحر', 'Gargaresh, sea road'], by: ['مزارع الجنوب', 'Southern Farms'], to_name: ['يوسف قريرة', 'Youssef Grera'], tel: '0912345612' },
  { id: 'OYA-48431', from: 'tripoli', to: 'misrata', mode: 'standard', cargo: 'clothes', title: ['فساتين', 'Dresses'], pcs: 2, kg: 7, cbm: 0.04, stage: 0, p: 0, days: [0], eta: 3, paid: false, pickup: true, paddr: ['النوفليين، قرب المدرسة', 'Al-Nofleen, near the school'], door: true, addr: ['وسط المدينة', 'City centre'], by: ['هناء الشريف', 'Hana Al-Sharif'], to_name: ['مريم علي', 'Mariam Ali'], tel: '0912345613' },
  { id: 'OYA-48433', from: 'tripoli', to: 'benghazi', mode: 'express', cargo: 'documents', title: ['عقود', 'Contracts'], pcs: 1, kg: 1, cbm: 0.002, stage: 0, p: 0, days: [0], eta: 2, paid: true, pickup: true, paddr: ['شارع الجمهورية، الدور 3', 'Jumhuria Street, floor 3'], door: false, addr: null, by: ['مكتب الأمان', 'Al Aman Office'], to_name: ['فرج المجبري', 'Faraj Al-Majbri'], tel: '0912345614' },
  { id: 'OYA-48435', from: 'tripoli', to: 'sirte', mode: 'standard', cargo: 'parts', title: ['بطاريات', 'Batteries'], pcs: 2, kg: 32, cbm: 0.03, stage: 0, p: 0, days: [0], eta: 3, paid: false, pickup: false, paddr: null, door: false, addr: null, by: ['ورشة السريع', 'Al Saree Workshop'], to_name: ['عادل عمران', 'Adel Omran'], tel: '0912345615' },
  { id: 'OYA-48436', from: 'tripoli', to: 'benghazi', mode: 'standard', cargo: 'parcel', title: ['مستحضرات تجميل', 'Cosmetics'], pcs: 1, kg: 6, cbm: 0.03, stage: 0, p: 0, days: [0], eta: 5, paid: false, pickup: false, paddr: null, door: true, addr: ['الفويهات', 'Al-Fuwayhat'], by: ['نور للتجميل', 'Noor Beauty'], to_name: ['إيمان بوشناف', 'Eman Bushnaf'], tel: '0912345616' },
  { id: 'OYA-48428', from: 'tripoli', to: 'misrata', mode: 'standard', cargo: 'electronics', title: ['طابعة', 'Printer'], pcs: 1, kg: 12, cbm: 0.07, stage: 1, p: 0, days: [1, 0], eta: 2, paid: true, pickup: false, paddr: null, door: false, addr: null, by: ['دار المكتب', 'Dar Al-Maktab'], to_name: ['طارق بادي', 'Tarek Badi'], tel: '0912345617' },
  { id: 'OYA-48429', from: 'tripoli', to: 'zawiya', mode: 'express', cargo: 'parcel', title: ['هدية', 'Gift'], pcs: 1, kg: 3, cbm: 0.02, stage: 1, p: 0, days: [0, 0], eta: 1, paid: false, pickup: false, paddr: null, door: true, addr: ['شارع عمر المختار', 'Omar Al-Mukhtar Street'], by: ['ليلى منصور', 'Layla Mansour'], to_name: ['أسماء منصور', 'Asma Mansour'], tel: '0912345618' },
  { id: 'OYA-48418', from: 'zawiya', to: 'tripoli', mode: 'standard', cargo: 'furniture', title: ['كراسي', 'Chairs'], pcs: 4, kg: 30, cbm: 0.3, stage: 2, p: 0.6, days: [2, 1, 0], eta: 1, paid: false, pickup: false, paddr: null, door: true, addr: ['عين زارة', 'Ain Zara'], by: ['أثاث الساحل', 'Coast Furniture'], to_name: ['وليد الترهوني', 'Walid Al-Tarhuni'], tel: '0912345619' },
  { id: 'OYA-48411', from: 'tobruk', to: 'tripoli', mode: 'standard', cargo: 'parts', title: ['محرك', 'Engine'], pcs: 1, kg: 95, cbm: 0.25, stage: 2, p: 0.72, days: [8, 7, 6], eta: -2, paid: false, pickup: false, paddr: null, door: false, addr: null, by: ['قطع الشرق', 'East Parts'], to_name: ['نبيل الغرياني', 'Nabil Al-Gharyani'], tel: '0912345620' },
  { id: 'OYA-48405', from: 'misrata', to: 'tripoli', mode: 'standard', cargo: 'clothes', title: ['أحذية', 'Shoes'], pcs: 2, kg: 8, cbm: 0.05, stage: 4, p: 1, days: [3, 3, 2, 1, 1], eta: -1, paid: false, pickup: false, paddr: null, door: false, addr: null, by: ['أحذية مصراتة', 'Misrata Shoes'], to_name: ['رمضان الفيتوري', 'Ramadan Al-Fitouri'], tel: '0912345621' },
  { id: 'OYA-48399', from: 'benghazi', to: 'tripoli', mode: 'standard', cargo: 'documents', title: ['شهادات', 'Certificates'], pcs: 1, kg: 1, cbm: 0.002, stage: 4, p: 1, days: [6, 5, 4, 0, 0], eta: 0, paid: true, pickup: false, paddr: null, door: false, addr: null, by: ['هدى العبيدي', 'Huda Al-Obeidi'], to_name: ['سناء العبيدي', 'Sana Al-Obeidi'], tel: '0912345622' },
  { id: 'OYA-48415', from: 'misrata', to: 'benghazi', mode: 'standard', cargo: 'parcel', title: ['أدوات منزلية', 'Kitchenware'], pcs: 3, kg: 22, cbm: 0.1, stage: 2, p: 0.5, days: [2, 1, 1], eta: 3, paid: true, pickup: false, paddr: null, door: true, addr: ['الصابري', 'Al-Sabri'], by: ['بيت مصراتة', 'Bayt Misrata'], to_name: ['حسن الزوي', 'Hassan Al-Zway'], tel: '0912345623' },
  { id: 'OYA-48416', from: 'benghazi', to: 'bayda', mode: 'express', cargo: 'electronics', title: ['حاسوب', 'Laptop'], pcs: 1, kg: 3, cbm: 0.02, stage: 1, p: 0, days: [0, 0], eta: 1, paid: true, pickup: false, paddr: null, door: false, addr: null, by: ['تقنية بنغازي', 'Benghazi Tech'], to_name: ['منى حمد', 'Mona Hamad'], tel: '0912345624' },
  { id: 'OYA-48408', from: 'sirte', to: 'sabha', mode: 'standard', cargo: 'furniture', title: ['خزانة', 'Wardrobe'], pcs: 2, kg: 60, cbm: 0.5, stage: 4, p: 1, days: [7, 6, 5, 1, 1], eta: -1, paid: false, pickup: false, paddr: null, door: true, addr: ['حي المهدية', 'Al-Mahdia'], by: ['أثاث سرت', 'Sirte Furniture'], to_name: ['إبراهيم السبهاوي', 'Ibrahim Al-Sabhawi'], tel: '0912345625' },
];

const HOURS = ['السبت إلى الخميس، 9:00 - 18:00', 'Saturday to Thursday, 9:00 - 18:00'];
const WALLET = [
  { t: ['شحن رصيد من فرع طرابلس', 'Top-up at Tripoli branch'], d: 1, a: 200 },
  { t: ['دفع الشحنة OYA-48377', 'Payment for OYA-48377'], d: 3, a: -167 },
  { t: ['دفع الشحنة OYA-47902', 'Payment for OYA-47902'], d: 12, a: -37 },
  { t: ['شحن رصيد من فرع طرابلس', 'Top-up at Tripoli branch'], d: 14, a: 300 },
];

// Manager's sample figures: bookings by weekday, Sunday first, and the average price.
const BY_WEEKDAY = [46, 41, 44, 39, 52, 8, 43];
const AVERAGE_PRICE = 34;
