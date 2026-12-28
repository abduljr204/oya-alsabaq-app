// Sample data for the demo. People and shipments are made up. Areas and prices come from the
// leaflet the company confirmed, except the towns marked "shop": those are missing from the
// leaflet and come from the page of a shop that ships with the same carrier. To be confirmed.
// Text pairs are [Arabic, English]. All shipping is inside Libya.

// Delivery areas. Each tier is a price in dinars and its towns:
// [key, Arabic, English, longitude, latitude, office that serves it]. Positions are approximate.
const AREAS = [
  { n: ['طرابلس', 'Tripoli'], tiers: [
    [10, [['tripoli', 'طرابلس', 'Tripoli', 13.19, 32.86, 'tripoli'], ['andalus', 'حي الأندلس', 'Hay Al-Andalus', 13.13, 32.87, 'andalus']]],
    // shop
    [15, [['tajoura', 'تاجوراء', 'Tajoura', 13.36, 32.88, 'tajoura'], ['janzour', 'جنزور', 'Janzour', 13.01, 32.82, 'andalus'], ['sarraj', 'السراج', 'Al Sarraj', 13.09, 32.83, 'andalus'], ['sidislim', 'سيدي سليم', 'Sidi Slim', 13.18, 32.81, 'tripoli']]],
  ] },
  { n: ['ضواحي طرابلس', 'Tripoli suburbs'], tiers: [
    [20, [['injila', 'إنجيلة', 'Injila', 13.0, 32.77, 'andalus'], ['sawani', 'السواني', 'Al Sawani', 13.07, 32.72, 'tripoli'], ['zahra', 'الزهراء', 'Al Zahra', 12.88, 32.68, 'tripoli'], ['saadiya', 'الساعدية', 'Al Saadiya', 12.98, 32.6, 'tripoli'], ['aziziya', 'العزيزية', 'Al Aziziya', 13.02, 32.53, 'tripoli'], ['benghashir', 'قصر بن غشير', 'Qasr Bin Ghashir', 13.18, 32.68, 'tripoli'], ['khamis', 'سوق الخميس مسيحل', 'Souq Al Khamis Msihel', 13.26, 32.54, 'tripoli'], ['karimiya', 'الكريمية', 'Al Karimiya', 13.13, 32.77, 'tripoli'], ['sabt', 'سوق السبت', 'Souq Al Sabt', 13.12, 32.6, 'tripoli']]],
    [30, [['warshefana', 'ورشفانة', 'Warshefana', 12.92, 32.63, 'tripoli']]],
  ] },
  { n: ['غرب طرابلس', 'West of Tripoli'], tiers: [
    [20, [['maya', 'الماية', 'Al Maya', 12.89, 32.78, 'zawiya'], ['zawiya', 'الزاوية', 'Zawiya', 12.73, 32.74, 'zawiya'], ['mutrud', 'المطرد', 'Al Mutrud', 12.65, 32.77, 'zawiya']]],
    [25, [['surman', 'صرمان', 'Surman', 12.57, 32.75, 'sabratha'], ['sabratha', 'صبراتة', 'Sabratha', 12.48, 32.78, 'sabratha'], ['zuwara', 'زوارة', 'Zuwara', 12.08, 32.92, 'zuwara']]],
    [30, [['ajaylat', 'العجيلات', 'Al Ajaylat', 12.38, 32.75, 'sabratha'], ['jamil', 'الجميل', 'Al Jamil', 12.06, 32.85, 'zuwara'], ['riqdalin', 'رقدالين', 'Riqdalin', 12.0, 32.9, 'zuwara'], ['zaltan', 'زلطن', 'Zaltan', 11.87, 32.95, 'zuwara']]],
    [40, [['rasajdir', 'رأس جدير', 'Ras Ajdir', 11.56, 33.13, 'zuwara']]],
  ] },
  { n: ['شرق طرابلس', 'East of Tripoli'], tiers: [
    [20, [['garabulli', 'القرة بوللي', 'Garabulli', 13.72, 32.74, 'tajoura'], ['qamata', 'قماطة', 'Qamata', 13.85, 32.7, 'khoms'], ['ghanima', 'الغنيمة', 'Al Ghanima', 14.07, 32.68, 'khoms'], ['khiyar', 'قصر خيار', 'Qasr Khiyar', 13.95, 32.69, 'khoms'], ['khoms', 'الخمس', 'Al Khoms', 14.26, 32.6, 'khoms'], ['zliten', 'زليتن', 'Zliten', 14.57, 32.45, 'khoms'], ['misrata', 'مصراتة', 'Misrata', 15.09, 32.36, 'misrata']]],
    [25, [['msallata', 'مسلاتة', 'Msallata', 14.04, 32.58, 'khoms']]],
  ] },
  { n: ['جنوب طرابلس', 'South of Tripoli'], tiers: [
    [30, [['tarhuna', 'ترهونة', 'Tarhuna', 13.63, 32.43, 'tripoli'], ['baniwalid', 'بني وليد', 'Bani Walid', 13.99, 31.75, 'tripoli']]],
  ] },
  { n: ['الجبل الغربي', 'Western Mountain'], tiers: [
    [25, [['gharyan', 'غريان', 'Gharyan', 13.02, 32.17, 'tripoli']]],
    [35, [['asabiah', 'الأصابعة', 'Al Asabiah', 12.86, 32.03, 'tripoli'], ['rabta', 'الرابطة', 'Al Rabta', 12.84, 32.15, 'tripoli'], ['qawalish', 'القواليش', 'Al Qawalish', 12.7, 32.02, 'tripoli'], ['yafran', 'يفرن', 'Yafran', 12.53, 32.06, 'tripoli'], ['rujban', 'الرجبان', 'Al Rujban', 12.1, 31.97, 'tripoli'], ['zintan', 'الزنتان', 'Zintan', 12.25, 31.93, 'tripoli'], /* shop */ ['riyayna', 'الريانية', 'Al Riyayna', 12.37, 31.98, 'tripoli']]],
    [40, [['rehibat', 'الرحيبات', 'Al Rehibat', 11.9, 31.88, 'tripoli'], ['jadu', 'جادو', 'Jadu', 12.03, 31.95, 'tripoli'], ['kabaw', 'كاباو', 'Kabaw', 11.32, 31.86, 'tripoli'], ['ruqayat', 'الرقيعات', 'Al Ruqayat', 11.95, 31.75, 'tripoli']]],
    [45, [['tiji', 'تيجي', 'Tiji', 11.36, 32.02, 'tripoli'], ['badr', 'بدر', 'Badr', 11.5, 32.03, 'tripoli'], ['jawsh', 'الجوش', 'Al Jawsh', 11.67, 32.07, 'tripoli']]],
    // shop
    [50, [['nalut', 'نالوت', 'Nalut', 10.98, 31.87, 'zuwara']]],
  ] },
  { n: ['المنطقة الوسطى', 'Central region'], tiers: [
    [30, [['sirte', 'سرت', 'Sirte', 16.59, 31.18, 'sirte'], ['harawa', 'هراوة', 'Harawa', 17.2, 30.95, 'sirte'], ['binjawad', 'بن جواد', 'Bin Jawad', 18.08, 30.8, 'sirte'], ['nofaliya', 'النوفلية', 'Al Nofaliya', 17.83, 30.78, 'sirte'], ['lanuf', 'رأس لانوف', 'Ras Lanuf', 18.5, 30.42, 'ajdabiya'], ['brega', 'البريقة', 'Brega', 19.6, 30.33, 'ajdabiya'], ['agheila', 'العقيلة', 'Al Agheila', 19.2, 30.26, 'ajdabiya'], ['ajdabiya', 'اجدابيا', 'Ajdabiya', 20.22, 30.76, 'ajdabiya']]],
    [35, [['hun', 'هون', 'Hun', 15.94, 29.12, 'jufra'], ['sokna', 'سوكنة', 'Sokna', 15.78, 29.07, 'jufra'], ['waddan', 'ودان', 'Waddan', 16.14, 29.16, 'jufra'], ['jufra', 'الجفرة', 'Al Jufra', 15.9, 29.25, 'jufra']]],
    [40, [['zella', 'زلة', 'Zella', 17.55, 28.55, 'jufra']]],
  ] },
  { n: ['المنطقة الشرقية', 'Eastern region'], tiers: [
    [30, [['benghazi', 'بنغازي', 'Benghazi', 20.1, 32.1, 'benghazi']]],
    [35, [['tocra', 'توكرة', 'Tocra', 20.57, 32.5, 'benghazi'], ['marj', 'المرج', 'Al Marj', 20.83, 32.49, 'benghazi'], ['abyar', 'الأبيار', 'Al Abyar', 20.6, 32.19, 'benghazi'], ['bayda', 'البيضاء', 'Al Bayda', 21.74, 32.76, 'bayda']]],
    [40, [['qaminis', 'قمينس', 'Qaminis', 20.02, 31.66, 'benghazi'], ['suluq', 'سلوق', 'Suluq', 20.25, 31.67, 'benghazi'], ['shahhat', 'شحات', 'Shahhat', 21.86, 32.81, 'bayda'], ['susa', 'سوسة', 'Susa', 21.97, 32.88, 'bayda'], ['derna', 'درنة', 'Derna', 22.6, 32.7, 'derna'], ['qubba', 'القبة', 'Al Qubba', 22.25, 32.76, 'derna'], ['tobruk', 'طبرق', 'Tobruk', 23.94, 32.05, 'tobruk']]],
    [50, [['musaid', 'امساعد', 'Musaid', 25.04, 31.6, 'tobruk']]],
  ] },
  { n: ['المنطقة الجنوبية', 'Southern region'], tiers: [
    [35, [['sabha', 'سبها', 'Sabha', 14.43, 27.04, 'sabha'], ['mizda', 'مزدة', 'Mizda', 12.98, 31.44, 'tripoli'], ['shwayrif', 'الشويرف', 'Al Shwayrif', 14.26, 29.99, 'tripoli'], ['qaryat', 'القريات', 'Al Qaryat', 13.58, 30.4, 'tripoli']]],
    [40, [['brak', 'براك الشاطئ', 'Brak Al Shati', 14.27, 27.55, 'sabha']]],
    [45, [['ubari', 'أوباري', 'Ubari', 12.78, 26.59, 'sabha'], ['ummaranib', 'أم الأرانب', 'Umm Al Aranib', 14.75, 26.13, 'sabha'], ['wadiutba', 'وادي عتبة', 'Wadi Utba', 13.5, 25.95, 'sabha'], ['murzuq', 'مرزق', 'Murzuq', 13.92, 25.92, 'sabha'], ['traghen', 'تراغن', 'Traghen', 14.4, 25.93, 'sabha'], ['qatrun', 'القطرون', 'Al Qatrun', 14.63, 24.93, 'sabha']]],
    [50, [['ghat', 'غات', 'Ghat', 10.18, 24.96, 'sabha']]],
  ] },
  { n: ['الجنوب الشرقي', 'South-east'], tiers: [
    [50, [['jalu', 'جالو', 'Jalu', 21.55, 29.03, 'ajdabiya'], ['awjila', 'أوجلة', 'Awjila', 21.29, 29.11, 'ajdabiya'], ['wahat', 'الواحات', 'Al Wahat', 21.4, 29.25, 'ajdabiya'], ['kufra', 'الكفرة', 'Kufra', 23.31, 24.18, 'kufra']]],
  ] },
];
const TOWNS = {}, PRICES = {};
AREAS.forEach((a, i) => a.tiers.forEach(([price, towns], j) => {
  PRICES[`${i}-${j}`] = price;
  for (const [k, ar, en, x, y, office] of towns) TOWNS[k] = { n: [ar, en], at: [x, y], office, tier: `${i}-${j}` };
}));
// Offices, by the town each is in: the same places as the reference carrier, as the company
// asked. Name and address are given where the page of that carrier has more than the town.
const CITIES = Object.fromEntries(Object.entries({
  tripoli: { name: ['طرابلس (زناتة)', 'Tripoli (Zanata)'], street: ['طريق زناتة الجديدة الرئيسي', 'New Zanata main road'] },
  andalus: { name: ['طرابلس (حي الأندلس)', 'Tripoli (Hay Al-Andalus)'] },
  tajoura: { name: ['طرابلس (تاجوراء)', 'Tripoli (Tajoura)'], street: ['القمودي', 'Al Qamoudi'] },
  zuwara: {}, sabratha: {}, zawiya: {}, khoms: {},
  misrata: { street: ['شارع طرابلس', 'Tripoli Street'] },
  sirte: {}, jufra: { street: ['هون', 'Hun'] }, sabha: {}, ajdabiya: {}, benghazi: {}, bayda: {}, derna: {}, tobruk: {}, kufra: {},
}).map(([k, x]) => [k, { ...TOWNS[k], ...x }]));

const JUNCTIONS = { grein: [15.24, 31.45] };
const ROADS = [
  ['zawiya', 'andalus'], ['andalus', 'tripoli'], ['tripoli', 'tajoura'], ['tajoura', 'garabulli'], ['garabulli', 'khoms'], ['khoms', 'misrata'], ['misrata', 'grein'], ['grein', 'sirte'], ['sirte', 'lanuf'], ['lanuf', 'brega'], ['brega', 'ajdabiya'], ['ajdabiya', 'benghazi'],
  ['benghazi', 'marj'], ['marj', 'bayda'], ['bayda', 'derna'], ['derna', 'tobruk'], ['ajdabiya', 'tobruk'], ['tobruk', 'musaid'],
  ['tripoli', 'gharyan'], ['gharyan', 'mizda'], ['mizda', 'shwayrif'], ['shwayrif', 'brak'], ['brak', 'sabha'], ['grein', 'waddan'], ['waddan', 'jufra'], ['jufra', 'sabha'],
  ['zawiya', 'sabratha'], ['sabratha', 'zuwara'], ['zuwara', 'rasajdir'], ['tripoli', 'tarhuna'], ['tarhuna', 'baniwalid'], ['gharyan', 'yafran'], ['yafran', 'zintan'], ['zintan', 'jadu'], ['jadu', 'jawsh'], ['jawsh', 'tiji'], ['tiji', 'nalut'],
  ['sabha', 'ubari'], ['ubari', 'ghat'], ['sabha', 'murzuq'], ['murzuq', 'qatrun'], ['ajdabiya', 'jalu'], ['jalu', 'kufra'],
];

// Confirmed by the company: one small parcel per shipment, up to these limits.
// side is a parcel's longest side in centimetres.
const MAX = { kg: 5, side: 40 };

const CARGO = {
  parcel:      ['طرد', 'Parcel'],
  documents:   ['مستندات', 'Documents'],
  electronics: ['إلكترونيات', 'Electronics'],
  clothes:     ['ملابس', 'Clothing'],
  home:        ['أدوات منزلية', 'Home goods'],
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

// goods is the product price the recipient pays on delivery, apart from the delivery fee.
// paid means the delivery fee was taken when the parcel was collected. out means the courier has it.
// days[i] is how many days ago stage i happened. eta is days from today.
const SHIPMENTS = [
  { id: 'OYA-48213', goods: 120, me: true, by: ['شركة النور', 'Al Noor Company'], tel: '0912345601', addr: null, from: 'tripoli', to: 'benghazi', cargo: 'electronics', title: ['سماعات', 'Headphones'], kg: 1.2, side: 25, stage: 2, p: .58, days: [2, 1, 0], eta: 3, paid: false, door: false, pickup: false, to_name: ['محمد سالم', 'Mohamed Salem'] },
  { id: 'OYA-48377', goods: 45, items: 3, part: true, fragile: true, me: true, by: ['معرض البيت', 'Al Bayt Home'], tel: '0912345602', addr: ['زاوية الدهماني، قرب المسجد', 'Zawiyat Al-Dahmani, near the mosque'], from: 'misrata', to: 'tripoli', cargo: 'home', title: ['طقم فناجين', 'Coffee cups'], kg: 3.5, side: 35, stage: 4, p: 1, days: [3, 2, 1, 0, 0], eta: 0, paid: true, out: true, door: true, pickup: true, to_name: ['محمد سالم', 'Mohamed Salem'] },
  { id: 'OYA-48420', me: true, by: ['محمد سالم', 'Mohamed Salem'], tel: '0912345603', addr: null, from: 'tripoli', to: 'sabha', cargo: 'parts', title: ['فلتر سيارة', 'Car filter'], kg: 2, side: 30, stage: 2, p: .35, days: [1, 0, 0], eta: 1, paid: false, door: false, pickup: false, to_name: ['علي بن عمر', 'Ali Ben Omar'] },
  { id: 'OYA-47902', proof: { how: 'code' }, me: true, by: ['محل الطفل', 'Al Tifl Shop'], tel: '0912345602', addr: null, from: 'benghazi', to: 'tobruk', cargo: 'clothes', title: ['ملابس أطفال', "Children's clothing"], kg: 2, side: 35, stage: 5, p: 1, days: [12, 11, 11, 10, 9, 9], eta: -9, paid: true, door: false, pickup: false, to_name: ['محمد سالم', 'Mohamed Salem'] },
  // Other customers' shipments: only staff see these. Prices come from PRICES.
  { id: 'OYA-48402', goods: 650, fragile: true, tries: 1, issue: 'away', from: 'benghazi', to: 'tripoli', cargo: 'electronics', title: ['هاتف', 'Mobile phone'], kg: 0.6, side: 20, stage: 4, p: 1, days: [2, 2, 1, 0, 0], eta: 0, paid: false, out: true, pickup: false, paddr: null, door: true, addr: ['بن عاشور، عمارة 14', 'Ben Ashour, building 14'], by: ['إلكترونيات المدينة', 'City Electronics'], to_name: ['سالمة الورفلي', 'Salma Al-Werfalli'], tel: '0912345611' },
  { id: 'OYA-48409', from: 'sabha', to: 'tripoli', cargo: 'parcel', title: ['سجاد صلاة', 'Prayer mats'], kg: 4.5, side: 35, stage: 4, p: 1, days: [5, 4, 3, 0, 0], eta: 0, paid: true, pickup: false, paddr: null, door: true, addr: ['سوق الجمعة، شارع البحر', 'Souq Al-Juma, sea road'], by: ['نسيج الجنوب', 'Southern Weaving'], to_name: ['يوسف قريرة', 'Youssef Grera'], tel: '0912345612' },
  { id: 'OYA-48431', goods: 180, from: 'tripoli', to: 'misrata', cargo: 'clothes', title: ['فساتين', 'Dresses'], kg: 1.5, side: 38, stage: 0, p: 0, days: [0], eta: 3, paid: false, pickup: true, paddr: ['النوفليين، قرب المدرسة', 'Al-Nofleen, near the school'], door: true, addr: ['وسط المدينة', 'City centre'], by: ['هناء الشريف', 'Hana Al-Sharif'], to_name: ['مريم علي', 'Mariam Ali'], tel: '0912345613' },
  { id: 'OYA-48433', from: 'tripoli', to: 'benghazi', cargo: 'documents', title: ['عقود', 'Contracts'], kg: 0.4, side: 32, stage: 0, p: 0, days: [0], eta: 2, paid: true, pickup: true, paddr: ['شارع الجمهورية، الدور 3', 'Jumhuria Street, floor 3'], door: false, addr: null, by: ['مكتب الأمان', 'Al Aman Office'], to_name: ['فرج المجبري', 'Faraj Al-Majbri'], tel: '0912345614' },
  { id: 'OYA-48435', from: 'tripoli', to: 'sirte', cargo: 'parts', title: ['أساور ساعات', 'Watch straps'], kg: 0.8, side: 15, stage: 0, p: 0, days: [0], eta: 3, paid: false, pickup: false, paddr: null, door: false, addr: null, by: ['ورشة السريع', 'Al Saree Workshop'], to_name: ['عادل عمران', 'Adel Omran'], tel: '0912345615' },
  { id: 'OYA-48436', goods: 75, from: 'tripoli', to: 'benghazi', cargo: 'parcel', title: ['حقيبة يد', 'Handbag'], kg: 2.4, side: 28, stage: 0, p: 0, days: [0], eta: 5, paid: false, pickup: false, paddr: null, door: true, addr: ['الفويهات', 'Al-Fuwayhat'], by: ['نور للحقائب', 'Noor Bags'], to_name: ['إيمان بوشناف', 'Eman Bushnaf'], tel: '0912345616' },
  { id: 'OYA-48428', from: 'tripoli', to: 'misrata', cargo: 'electronics', title: ['فأرة حاسوب', 'Computer mouse'], kg: 1.8, side: 30, stage: 1, p: 0, days: [1, 0], eta: 2, paid: true, pickup: false, paddr: null, door: false, addr: null, by: ['دار المكتب', 'Dar Al-Maktab'], to_name: ['طارق بادي', 'Tarek Badi'], tel: '0912345617' },
  { id: 'OYA-48429', from: 'tripoli', to: 'zuwara', cargo: 'parcel', title: ['هدية', 'Gift'], kg: 1, side: 25, stage: 1, p: 0, days: [0, 0], eta: 1, paid: false, pickup: false, paddr: null, door: true, addr: ['شارع عمر المختار', 'Omar Al-Mukhtar Street'], by: ['ليلى منصور', 'Layla Mansour'], to_name: ['أسماء منصور', 'Asma Mansour'], tel: '0912345618' },
  { id: 'OYA-48418', from: 'zawiya', to: 'tripoli', cargo: 'home', title: ['مفارش طاولة', 'Tablecloths'], kg: 2.6, side: 38, stage: 2, p: 0.6, days: [2, 1, 0], eta: 1, paid: false, pickup: false, paddr: null, door: true, addr: ['عين زارة', 'Ain Zara'], by: ['مفروشات الساحل', 'Coast Linens'], to_name: ['وليد الترهوني', 'Walid Al-Tarhuni'], tel: '0912345619' },
  { id: 'OYA-48411', goods: 210, from: 'tobruk', to: 'tripoli', cargo: 'parts', title: ['مصابيح سيارة', 'Car headlights'], kg: 3.2, side: 40, stage: 2, p: 0.72, days: [8, 7, 6], eta: -2, paid: false, pickup: false, paddr: null, door: false, addr: null, by: ['قطع الشرق', 'East Parts'], to_name: ['نبيل الغرياني', 'Nabil Al-Gharyani'], tel: '0912345620' },
  { id: 'OYA-48405', goods: 90, from: 'misrata', to: 'tripoli', cargo: 'clothes', title: ['أحذية', 'Shoes'], kg: 1.9, side: 34, stage: 4, p: 1, days: [3, 3, 2, 1, 1], eta: -1, paid: false, pickup: false, paddr: null, door: false, addr: null, by: ['أحذية مصراتة', 'Misrata Shoes'], to_name: ['رمضان الفيتوري', 'Ramadan Al-Fitouri'], tel: '0912345621' },
  { id: 'OYA-48399', from: 'benghazi', to: 'tripoli', cargo: 'documents', title: ['شهادات', 'Certificates'], kg: 0.3, side: 32, stage: 4, p: 1, days: [6, 5, 4, 0, 0], eta: 0, paid: true, pickup: false, paddr: null, door: false, addr: null, by: ['هدى العبيدي', 'Huda Al-Obeidi'], to_name: ['سناء العبيدي', 'Sana Al-Obeidi'], tel: '0912345622' },
  { id: 'OYA-48415', goods: 60, from: 'misrata', to: 'benghazi', cargo: 'home', title: ['ملاعق خشبية', 'Wooden spoons'], kg: 1.4, side: 36, stage: 2, p: 0.5, days: [2, 1, 1], eta: 3, paid: true, pickup: false, paddr: null, door: true, addr: ['الصابري', 'Al-Sabri'], by: ['بيت مصراتة', 'Bayt Misrata'], to_name: ['حسن الزوي', 'Hassan Al-Zway'], tel: '0912345623' },
  { id: 'OYA-48416', from: 'benghazi', to: 'bayda', cargo: 'electronics', title: ['لوحة مفاتيح', 'Keyboard'], kg: 1.1, side: 40, stage: 1, p: 0, days: [0, 0], eta: 1, paid: true, pickup: false, paddr: null, door: false, addr: null, by: ['تقنية بنغازي', 'Benghazi Tech'], to_name: ['منى حمد', 'Mona Hamad'], tel: '0912345624' },
  { id: 'OYA-48408', from: 'sirte', to: 'sabha', cargo: 'home', title: ['ستائر', 'Curtains'], kg: 4.2, side: 40, stage: 4, p: 1, days: [7, 6, 5, 1, 1], eta: -1, paid: false, pickup: false, paddr: null, door: true, addr: ['حي المهدية', 'Al-Mahdia'], by: ['مفروشات سرت', 'Sirte Linens'], to_name: ['إبراهيم السبهاوي', 'Ibrahim Al-Sabhawi'], tel: '0912345625' },
  { id: 'OYA-48390', proof: { how: 'photo', img: 'sample' }, goods: 160, from: 'tripoli', to: 'misrata', cargo: 'clothes', title: ['عباية', 'Abaya'], kg: 1.2, side: 36, stage: 5, p: 1, days: [4, 4, 3, 2, 2, 1], eta: -1, paid: true, pickup: true, paddr: ['النوفليين، قرب المدرسة', 'Al-Nofleen, near the school'], door: true, addr: ['شارع طرابلس', 'Tripoli Street'], by: ['هناء الشريف', 'Hana Al-Sharif'], to_name: ['خديجة سويسي', 'Khadija Swessi'], tel: '0912345626' },
  { id: 'OYA-48371', goods: 95, tries: 3, issue: 'away', back: 2, from: 'tripoli', to: 'benghazi', cargo: 'clothes', title: ['وشاح', 'Scarf'], kg: .5, side: 28, stage: 4, p: 1, days: [8, 8, 7, 5, 5], eta: -3, paid: false, pickup: false, paddr: null, door: true, addr: ['الليثي', 'Al-Laithi'], by: ['نور للحقائب', 'Noor Bags'], to_name: ['سعاد المنفي', 'Suad Al-Menfi'], tel: '0912345627' },
  { id: 'OYA-48362', me: true, goods: 70, tries: 1, issue: 'refused', back: 1, from: 'tripoli', to: 'misrata', cargo: 'home', title: ['إطار صور', 'Photo frame'], kg: 1.1, side: 30, stage: 4, p: 1, days: [5, 4, 3, 1, 1], eta: -1, paid: false, pickup: false, paddr: null, door: true, addr: ['المقاوبة', 'Al-Magawba'], by: ['محمد سالم', 'Mohamed Salem'], to_name: ['أنس الزروق', 'Anas Al-Zarrouq'], tel: '0912345628' },
];
// A parcel that was not delivered goes back to the sender. back is its position here, from 1.
const BACK = [
  ['ملغية، في طريق العودة', 'Cancelled, on its way back'],
  ['مرتجعة، جاهزة للمرسل', 'Returned, ready for the sender'],
  ['استلمها المرسل', 'Returned to the sender'],
  ['ألغاها المرسل', 'Cancelled by the sender'],
];
const MAX_TRIES = 3;
// Typical rules for carriers in Libya. The company still has to confirm its own list.
const BANNED = [
  ['الأدوية والمكملات الغذائية', 'Medicines and supplements'], ['المواد الغذائية', 'Food'], ['العطور والزيوت والسوائل', 'Perfumes, oils and liquids'], ['السجائر', 'Cigarettes'],
  ['الأسلحة والذخيرة والأدوات الحادة', 'Weapons, ammunition and sharp tools'], ['الألعاب النارية والمواد القابلة للاشتعال', 'Fireworks and flammable goods'], ['بطاريات الليثيوم غير المركبة في جهاز', 'Lithium batteries outside a device'],
  ['الطائرات المسيّرة وأجهزة الاتصال اللاسلكي', 'Drones and radio devices'], ['النقود والمعادن الثمينة', 'Cash and precious metals'], ['الحيوانات الحية', 'Live animals'], ['كل ما يمنعه القانون الليبي', 'Anything banned by Libyan law'],
];
// Cash taken so far. goods marks product money, which belongs to the sender.
const CASH = [{ id: 'OYA-48390', a: 160, goods: true, who: 'courier', in: true, city: 'misrata' }];

const HOURS = ['السبت إلى الخميس، 9:00 - 21:00', 'Saturday to Thursday, 9:00 - 21:00'];
// Manager's sample figures: bookings by weekday, Sunday first, and the average price.
const BY_WEEKDAY = [46, 41, 44, 39, 52, 8, 43];
const AVERAGE_PRICE = 28;
