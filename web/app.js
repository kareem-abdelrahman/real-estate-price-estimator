const form = document.getElementById('price-form');
const fields = form.elements;
const submit = document.getElementById('submit-price');
const example = document.getElementById('example');
const status = document.getElementById('form-status');
const price = document.getElementById('price');
const meterPrice = document.getElementById('meter-price');
const resultDescription = document.getElementById('result-description');
const resultPanel = document.querySelector('.result-panel');
const format = new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 0 });
const formatArea = new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 10 });
const collator = new Intl.Collator('ar-EG');
let options;
let activeRequest;

const names = {
  Apartment: 'شقة', Villa: 'فيلا', Chalet: 'شاليه', Townhouse: 'تاون هاوس',
  'Twin House': 'توين هاوس', Penthouse: 'بنتهاوس', Duplex: 'دوبلكس', iVilla: 'آي فيلا',
  'Hotel Apartment': 'شقة فندقية', completed: 'جاهزة', completed_primary: 'جاهزة من المطوّر',
  off_plan: 'تحت الإنشاء', off_plan_primary: 'تحت الإنشاء من المطوّر',
  cash: 'كاش', installments: 'تقسيط', 'cash | installments': 'كاش أو تقسيط',
  Cairo: 'القاهرة', Giza: 'الجيزة', Alexandria: 'الإسكندرية', 'North Coast': 'الساحل الشمالي',
  'Red Sea': 'البحر الأحمر', Suez: 'السويس', Qalyubia: 'القليوبية', Sharqia: 'الشرقية',
  'South Sainai': 'جنوب سيناء', Matrouh: 'مطروح', Demyat: 'دمياط', 'Al Daqahlya': 'الدقهلية',
  'New Cairo City': 'القاهرة الجديدة', 'New Capital City': 'العاصمة الإدارية الجديدة',
  'Sheikh Zayed City': 'الشيخ زايد', '6 October City': 'مدينة ٦ أكتوبر', 'Shorouk City': 'مدينة الشروق',
  'Badr City': 'مدينة بدر', 'Nasr City': 'مدينة نصر', 'Hay El Maadi': 'المعادي',
  'Hay El Haram': 'الهرم', 'Hadayek El Ahram': 'حدائق الأهرام', Dokki: 'الدقي',
  Mohandessin: 'المهندسين', 'Al Agouza': 'العجوزة', 'Ganoub El Giza': 'جنوب الجيزة',
  'Cairo Alexandria Desert Road': 'طريق القاهرة – الإسكندرية الصحراوي',
  'Heliopolis - Masr El Gedida': 'مصر الجديدة', 'New Heliopolis': 'هليوبوليس الجديدة',
  'Mostakbal City - Future City': 'مدينة المستقبل', Madinaty: 'مدينتي', Mokattam: 'المقطم',
  'Al Salam City': 'مدينة السلام', 'Cairo - Ismailia Desert Road': 'طريق القاهرة – الإسماعيلية الصحراوي',
  Downtown: 'وسط البلد', 'El Khalifa': 'الخليفة', 'El Nozha': 'النزهة', 'Garden City': 'جاردن سيتي',
  'Hay El Manial': 'المنيل', 'Hay El Zaytoun': 'الزيتون', 'Hay Helwan': 'حلوان',
  'Hay Masr El Kadima': 'مصر القديمة', 'Noor City': 'مدينة نور', 'Ring Road': 'الطريق الدائري',
  Zamalek: 'الزمالك', 'Al Alamein': 'العلمين', Hacienda: 'هاسيندا', 'Markaz Al Hamam': 'مركز الحمام',
  'North Coast Resorts': 'منتجعات الساحل الشمالي', 'Qesm Ad Dabaah': 'الضبعة',
  'Qesm Borg El Arab': 'برج العرب', 'Qesm Marsa Matrouh': 'مرسى مطروح',
  'Ras Al Hekma': 'رأس الحكمة', 'Sidi Abdel Rahman': 'سيدي عبد الرحمن', 'Sidi Heneish': 'سيدي حنيش',
  Hurghada: 'الغردقة', 'Marsa Alam': 'مرسى علم', 'The 1st Settlement': 'التجمع الأول',
  'The 3rd Settlement': 'التجمع الثالث', 'The 5th Settlement': 'التجمع الخامس',
  'The 6th Settlement': 'التجمع السادس', '5th Settlement Compounds': 'كمبوندات التجمع الخامس',
  'Al Rehab': 'الرحاب', 'Al Narges': 'النرجس', 'New Narges': 'النرجس الجديدة',
  'El Banafseg': 'البنفسج', 'El Katameya': 'القطامية', 'El Lotus': 'اللوتس', 'El Yasmeen': 'الياسمين',
  'Al Andalus District': 'حي الأندلس', 'North Investors Area': 'المستثمرين الشمالية',
  'South Investors Area': 'المستثمرين الجنوبية', 'East The Academy': 'شرق الأكاديمية',
  'Ganoob El Acadimia': 'جنوب الأكاديمية', 'Suez Road': 'طريق السويس', 'Abou El Houl': 'أبو الهول',
  'New Mansoura': 'المنصورة الجديدة', 'Alexandria Compounds': 'كمبوندات الإسكندرية',
  'Borg El Arab City': 'مدينة برج العرب', 'Hay Al Agami': 'حي العجمي', 'Hay Al Amereyah': 'حي العامرية',
  'Hay Awal El Montazah': 'حي المنتزه أول', 'Hay El Gomrok': 'حي الجمرك', 'Hay Sharq': 'حي شرق',
  'Hay Than El Montazah': 'حي المنتزه ثان', 'Hay Wasat': 'حي وسط', 'New Damietta': 'دمياط الجديدة',
  'Marsa Matrouh': 'مرسى مطروح', 'New Obour City': 'العبور الجديدة', 'Obour City': 'مدينة العبور',
  '10th of Ramadan City': 'مدينة العاشر من رمضان', 'Ras Sedr': 'رأس سدر', 'Al Ain Al Sokhna': 'العين السخنة',
};

function label(value) {
  return Object.hasOwn(names, value) ? names[value] : value;
}

function populate(select, values, placeholder, getLabel = label) {
  select.replaceChildren(new Option(placeholder, ''));
  for (const value of values) {
    if (!value) continue;
    const option = new Option(getLabel(value), value);
    option.dir = 'auto';
    select.add(option);
  }
}

function sorted(values) {
  return [...values].sort((a, b) => collator.compare(label(a), label(b)));
}

function updateSubdistricts() {
  const branch = options.locations[fields.city.value]?.[fields.town.value];
  const values = branch?.[fields.district.value] ?? [];
  fields.subdistrict.disabled = values.length === 0;
  const placeholder = !fields.district.value ? 'اختار الحي الأول' : values.length ? 'غير محدد' : 'مفيش تقسيمات فرعية متاحة';
  populate(fields.subdistrict, sorted(values), placeholder);
}

function updateDistricts() {
  const branch = options.locations[fields.city.value]?.[fields.town.value];
  const values = Object.keys(branch ?? {}).filter(Boolean);
  fields.district.disabled = values.length === 0;
  const placeholder = !fields.town.value ? 'اختار المنطقة الأول' : values.length ? 'غير محدد' : 'مفيش أحياء متاحة';
  populate(fields.district, sorted(values), placeholder);
  updateSubdistricts();
}

function updateTowns() {
  const city = fields.city.value;
  fields.town.disabled = !city;
  populate(fields.town, sorted(Object.keys(options.locations[city] ?? {})), city ? 'اختار المنطقة' : 'اختار المدينة الأول');
  updateDistricts();
}

function areaNumber(value) {
  const normalized = value.trim()
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 0x6f0))
    .replace('٫', '.');
  return /^\d+(\.\d+)?$/.test(normalized) ? Number(normalized) : NaN;
}

function clearResult() {
  activeRequest?.abort();
  activeRequest = undefined;
  submit.disabled = !options;
  submit.textContent = 'احسب السعر المقدّر';
  price.textContent = '—';
  meterPrice.textContent = '—';
  resultDescription.textContent = 'املأ المواصفات واحسب السعر.';
  resultPanel.classList.remove('updated');
  status.textContent = '';
}

form.addEventListener('input', event => {
  event.target.removeAttribute('aria-invalid');
  clearResult();
});
fields.city.addEventListener('change', updateTowns);
fields.town.addEventListener('change', updateDistricts);
fields.district.addEventListener('change', updateSubdistricts);

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  clearResult();
  form.querySelectorAll('[aria-invalid]').forEach(field => field.removeAttribute('aria-invalid'));
  const area = areaNumber(fields.area_value.value);
  const checks = [
    [fields.property_type, fields.property_type.value, 'اختار نوع العقار.'],
    [fields.city, fields.city.value, 'اختار المدينة أو المحافظة.'],
    [fields.town, fields.town.value, 'اختار المنطقة.'],
    [fields.area_value, area >= 10 && area <= 3000, 'اكتب مساحة من ١٠ إلى ٣٬٠٠٠ متر مربع.'],
  ];
  const invalid = checks.find(([, valid]) => !valid);
  if (invalid) {
    const [field, , message] = invalid;
    field.setAttribute('aria-invalid', 'true');
    status.textContent = message;
    field.focus();
    return;
  }

  const payload = Object.fromEntries(new FormData(form));
  payload.area_value = area;
  for (const key of ['bedrooms', 'bathrooms']) {
    payload[key] = payload[key] === '' ? null : Number(payload[key]);
  }
  const request = new AbortController();
  activeRequest = request;
  submit.disabled = true;
  submit.textContent = 'بنحسب السعر…';
  resultDescription.textContent = 'بنحسب السعر بناءً على المواصفات…';

  try {
    const response = await fetch('/api/estimate', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload), signal: request.signal,
    });
    const result = await response.json();
    if (request.signal.aborted) return;
    if (!response.ok) {
      status.textContent = result.error || 'تعذّر حساب السعر. جرّب مرة تانية.';
      resultDescription.textContent = 'لسه مفيش تقدير.';
      return;
    }
    price.textContent = format.format(result.price_egp);
    meterPrice.textContent = `${format.format(result.price_per_sqm_egp)} جنيه`;
    resultDescription.textContent = `${label(payload.property_type)} · ${label(payload.town)} · ${formatArea.format(area)} م²`;
    resultPanel.classList.add('updated');
    if (resultPanel.getBoundingClientRect().top >= window.innerHeight - 100) {
      resultPanel.scrollIntoView({ block: 'nearest' });
    }
  } catch (error) {
    if (request.signal.aborted) return;
    status.textContent = 'الاتصال بالخادم تعذّر. جرّب مرة تانية.';
    resultDescription.textContent = 'لسه مفيش تقدير.';
  } finally {
    if (activeRequest === request) {
      activeRequest = undefined;
      submit.disabled = false;
      submit.textContent = 'احسب السعر المقدّر';
    }
  }
});

example.addEventListener('click', () => {
  clearResult();
  fields.property_type.value = 'Apartment';
  fields.city.value = 'Cairo';
  updateTowns();
  fields.town.value = 'New Cairo City';
  updateDistricts();
  fields.district.value = 'The 5th Settlement';
  updateSubdistricts();
  fields.area_value.value = '١٦٥';
  fields.bedrooms.value = '3';
  fields.bathrooms.value = '2';
  fields.completion_status.value = 'completed';
  fields.payment_method.value = 'cash';
  form.requestSubmit();
});

async function initialize() {
  try {
    const response = await fetch('/api/options');
    if (!response.ok) throw new Error('Options unavailable');
    options = await response.json();
    populate(fields.property_type, options.property_type, 'اختار النوع');
    populate(fields.city, sorted(Object.keys(options.locations)), 'اختار المدينة');
    populate(fields.completion_status, options.completion_status, 'غير محدد');
    populate(fields.payment_method, options.payment_method, 'غير محدد');
    const rooms = ['0', '1', '2', '3', '4', '5', '6', '7'];
    const roomLabel = value => value === '7' ? '٧ أو أكتر' : format.format(value);
    populate(fields.bedrooms, rooms, 'غير محدد', value => value === '0' ? 'استوديو' : roomLabel(value));
    populate(fields.bathrooms, rooms, 'غير محدد', roomLabel);
    form.reset();
    updateTowns();
    submit.disabled = false;
    example.disabled = false;
    status.textContent = '';
  } catch (error) {
    status.textContent = 'تعذّر تحميل خيارات العقار. حدّث الصفحة وحاول تاني.';
  }
}

initialize();
