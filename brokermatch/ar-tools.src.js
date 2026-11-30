/*!
 * BrokerMatch - texto em arabe nos resultados das ferramentas (so paginas /ar/).
 * Os scripts das ferramentas sao os mesmos em ingles e em arabe e escrevem os
 * resultados em ingles. Este ficheiro traduz o que eles escrevem, na pagina e
 * nos graficos. Fonte: brokermatch/ar-tools.src.js. O ficheiro publicado
 * (ar-tools.js) e gerado por brokermatch/build-ar-tools.py.
 */
(function () {
  'use strict';
  var W = window, doc = document;
  var mm = String(location.pathname).replace(/\/+$/, '').match(/^\/ar\/([a-z0-9-]+)$/);
  var PAGE = mm ? mm[1] : '';
  var PAGES = ' compound-interest-calculator sip-calculator sp500-calculator fire-calculator' +
    ' fixed-deposit-calculator-uae dbr-calculator-uae car-loan-calculator-uae' +
    ' personal-loan-calculator-uae mortgage-calculator-uae petrol-prices-uae eibor-rate-today ';
  if (!PAGE || PAGES.indexOf(' ' + PAGE + ' ') < 0 || W.__bmArTools) return;
  W.__bmArTools = 1;

  /* ---------- numeros, moeda e plurais ---------- */
  var N = '-?[0-9][0-9.,]*';
  var CUR = '(?:AED|درهم)';
  var MONEY = new RegExp('^' + CUR + '\\s?(' + N + ')$');

  function cnt(n, one, two, few, many, rest) {
    n = parseInt(String(n).replace(/[^0-9]/g, ''), 10) || 0;
    var r = n % 100;
    if (n === 1) return one;
    if (n === 2) return two;
    if (r >= 3 && r <= 10) return n + ' ' + few;
    if (r >= 11) return n + ' ' + many;
    return n + ' ' + rest;
  }
  function months(n) { return cnt(n, 'شهر واحد', 'شهرين', 'أشهر', 'شهرًا', 'شهر'); }
  function years(n) { return cnt(n, 'سنة واحدة', 'سنتين', 'سنوات', 'سنة', 'سنة'); }
  function ages(n) { return cnt(n, 'عام واحد', 'عامين', 'أعوام', 'عامًا', 'عام'); }
  function fils(n) { return cnt(n, 'فلس واحد', 'فلسين', 'فلوس', 'فلسًا', 'فلس'); }
  function litres(n) { return cnt(n, 'لتر واحد', 'لترين', 'لترات', 'لترًا', 'لتر'); }
  function bdays(n) { return cnt(n, 'يوم عمل واحد', 'يومي عمل', 'أيام عمل', 'يوم عمل', 'يوم عمل'); }
  function money(s) {
    var k = String(s).replace(/^\s+|\s+$/g, '').match(MONEY);
    return k ? k[1] + ' درهم' : String(s);
  }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  /* ---------- textos exatos, comuns a varias ferramentas ---------- */
  var X = {
    'Month': 'الشهر',
    'Principal repaid': 'أصل الدين المسدَّد',
    'Interest': 'الفائدة',
    'Outstanding balance': 'الرصيد المتبقي',
    'Monthly payment': 'القسط الشهري',
    'Principal repayment': 'سداد أصل الدين',
    'Monthly payment breakdown': 'تفصيل القسط الشهري',
    'Payment nº': 'رقم القسط',
    'Payment no.': 'رقم القسط',
    'Payment n.': 'رقم القسط',
    'Show first 30 months': 'عرض أول 30 شهرًا',
    'Period': 'الفترة',
    'Período': 'الفترة',
    'Total investments': 'إجمالي الاستثمارات',
    'Total de investimentos': 'إجمالي الاستثمارات',
    'Accumulated interest': 'الفوائد المتراكمة',
    'Juros acumulados': 'الفوائد المتراكمة',
    'Total investment returns': 'إجمالي عوائد الاستثمار',
    'Final balance': 'الرصيد النهائي',
    'Montante total': 'الرصيد النهائي',
    'Years': 'السنوات',
    '1 year': 'سنة واحدة',
    'This rate looks unusually high for the UAE - double-check your quote.':
      'يبدو هذا المعدل مرتفعًا على غير العادة في الإمارات. راجع عرضك مرة أخرى.',
    'This payment represents': 'يمثل هذا القسط',
    'of your income - comfortably within the recommended range.':
      'من دخلك، وهي نسبة مريحة ضمن النطاق الموصى به.',
    'of your income - watch out, especially if you have other loans. UAE banks cap your total DBR at 50%.':
      'من دخلك. انتبه، خصوصًا إذا كانت لديك قروض أخرى: تحدد بنوك الإمارات سقف إجمالي نسبة عبء الديون (DBR) عند 50%.',
    'of your income - above the 50% Central Bank cap. Consider a longer term, a bigger down payment or a cheaper car.':
      'من دخلك، وهي نسبة أعلى من سقف 50% الذي حدده المصرف المركزي. فكّر في مدة أطول أو دفعة أولى أكبر أو سيارة أرخص.',
    'of your income - above the 50% Central Bank cap. Consider a longer term or a smaller amount.':
      'من دخلك، وهي نسبة أعلى من سقف 50% الذي حدده المصرف المركزي. فكّر في مدة أطول أو مبلغ أقل.',
    'of your income - comfortably within the range banks like for a mortgage.':
      'من دخلك، وهي نسبة مريحة ضمن النطاق الذي تفضّله البنوك للتمويل العقاري.',
    'of your income - watch out, especially with other loans. UAE banks cap your total DBR at 50%.':
      'من دخلك. انتبه، خصوصًا مع وجود قروض أخرى: تحدد بنوك الإمارات سقف إجمالي نسبة عبء الديون (DBR) عند 50%.',
    'of your income - above the 50% Central Bank cap. Consider a longer term, a bigger down payment or a cheaper property.':
      'من دخلك، وهي نسبة أعلى من سقف 50% الذي حدده المصرف المركزي. فكّر في مدة أطول أو دفعة أولى أكبر أو عقار أرخص.'
  };

  /* ---------- textos exatos por pagina ---------- */
  var XP = {
    'sip-calculator': {
      'Do I pay tax on SIP returns in the UAE?': 'هل أدفع ضريبة على عوائد SIP في الإمارات؟'
    },
    'fixed-deposit-calculator-uae': {
      'Income distribution': 'توزيع المبلغ عند الاستحقاق',
      'Deposit': 'الوديعة',
      'Interest earned': 'الفائدة المحققة',
      'Interest to date': 'الفائدة حتى تاريخه',
      'Balance': 'الرصيد',
      'Total value': 'القيمة الإجمالية'
    },
    'dbr-calculator-uae': {
      'Your DBR is': 'نسبة عبء الديون لديك',
      '- comfortably below the 50% Central Bank cap. Banks see this as a healthy level, and you still have':
        '، وهي أقل بفارق مريح من سقف 50% الذي حدده المصرف المركزي. تعدّها البنوك مستوى صحيًا، وما زال لديك هامش اقتراض قدره',
      'of borrowing room.': '.',
      '- under the 50% Central Bank cap, but getting close. You have':
        '، وهي دون سقف 50% الذي حدده المصرف المركزي لكنها تقترب منه. يتبقى لك',
      'of room left before new credit is off the table.': 'قبل أن يتعذر الحصول على ائتمان جديد.',
      '- above the 50% cap set by the UAE Central Bank. Banks cannot approve new credit at this level - see the FAQ below for ways to bring it down.':
        '، وهي أعلى من سقف 50% الذي حدده مصرف الإمارات المركزي. لا يمكن للبنوك الموافقة على ائتمان جديد عند هذا المستوى. راجع الأسئلة الشائعة أدناه لمعرفة طرق خفضها.'
    },
    'car-loan-calculator-uae': {
      'Loan payment': 'قسط القرض',
      'Fuel': 'الوقود',
      'Insurance': 'التأمين',
      'Salik & parking': 'سالك ومواقف السيارات',
      'Maintenance': 'الصيانة'
    },
    'personal-loan-calculator-uae': {
      'Typical advertised flat rate: ~5.5% (roughly 10% APR). Use the rate from your quote.':
        'الفائدة الثابتة المعلنة المعتادة: نحو 5.5% (ما يعادل تقريبًا 10% APR). استخدم المعدل الوارد في عرضك.',
      'Typical APR: ~10%. This is the rate on the reducing balance - the true comparable cost.':
        'معدل APR المعتاد: نحو 10%. هذا هو المعدل على الرصيد المتناقص، أي التكلفة الحقيقية القابلة للمقارنة.'
    },
    'mortgage-calculator-uae': {
      'Most UAE mortgages are EIBOR 3M + a bank margin (about 1.5-2%), often fixed for the first 1-5 years. Around 4-5% APR is typical - use your quoted rate if you have one.':
        'تُسعَّر معظم التمويلات العقارية في الإمارات على أساس إيبور 3 أشهر زائد هامش البنك (نحو 1.5-2%)، وغالبًا بمعدل ثابت في أول سنة إلى 5 سنوات. المعتاد نحو 4-5% APR. استخدم المعدل الوارد في عرضك إن وُجد.',
      'This rate looks unusually high for a UAE mortgage - double-check your quote.':
        'يبدو هذا المعدل مرتفعًا على غير العادة لتمويل عقاري في الإمارات. راجع عرضك مرة أخرى.',
      'DLD transfer fee (4%)': 'رسوم نقل الملكية لدائرة الأراضي والأملاك (4%)',
      'Agency + 5% VAT': 'عمولة الوكالة + 5% ضريبة القيمة المضافة',
      'Mortgage registration (0.25%)': 'رسوم تسجيل الرهن (0.25%)',
      'Valuation': 'رسوم التقييم',
      'Bank fee': 'رسوم ترتيب البنك'
    },
    'petrol-prices-uae': {
      'Diesel': 'ديزل',
      'Official pump price by month (AED/L)': 'السعر الرسمي في المضخة حسب الشهر (درهم/لتر)',
      'Enter your tank size to see the cost of a full tank.': 'أدخل سعة الخزان لمعرفة تكلفة تعبئته بالكامل.',
      'Enter your monthly driving and consumption to see your fuel budget.':
        'أدخل المسافة الشهرية ومعدّل الاستهلاك لمعرفة ميزانية الوقود.'
    },
    'eibor-rate-today': {
      'EIBOR today (updated every UAE business day)': 'إيبور اليوم (يُحدَّث كل يوم عمل في الإمارات)',
      'EIBOR 3 months - the UAE mortgage benchmark': 'إيبور 3 أشهر: المرجع الأساسي للتمويل العقاري في الإمارات',
      'Official Central Bank of the UAE fixings. Latest fixing:': 'التثبيتات الرسمية لمصرف الإمارات المركزي. آخر تثبيت:',
      '· new fixings are published every UAE business day (Mon–Fri) around 12:15 UAE time; the Friday fixing holds over the weekend.':
        '· تُنشر التثبيتات الجديدة كل يوم عمل في الإمارات (من الاثنين إلى الجمعة) نحو الساعة 12:15 بتوقيت الإمارات، ويبقى تثبيت الجمعة ساريًا خلال عطلة نهاية الأسبوع.',
      'All tenors': 'جميع الآجال',
      'EIBOR rates today': 'أسعار إيبور اليوم',
      'Tenor': 'الأجل',
      'Today': 'اليوم',
      'Previous day': 'اليوم السابق',
      'Change': 'التغيّر',
      'Overnight': 'ليلة واحدة',
      '1 week': 'أسبوع',
      '1 month': 'شهر',
      '3 months': '3 أشهر',
      '6 months': '6 أشهر',
      '12 months': '12 شهرًا',
      'Changes are in percentage points (p.p.) versus the previous business day. A rise in EIBOR makes variable-rate borrowing more expensive; a fall makes it cheaper. Most UAE mortgages track the 3 month tenor (highlighted).':
        'التغيّرات بالنقاط المئوية مقارنةً بيوم العمل السابق. ارتفاع إيبور يزيد تكلفة الاقتراض بفائدة متغيرة، وانخفاضه يخفّضها. معظم التمويلات العقارية في الإمارات مرتبطة بأجل 3 أشهر (المظلَّل).',
      'Chart': 'الرسم البياني',
      'EIBOR trend - 1M, 3M, 6M and 12M': 'اتجاه إيبور: شهر و3 أشهر و6 أشهر و12 شهرًا',
      'Daily': 'يومي',
      'Hover the chart to see the values on each date. "Daily" shows the recent official fixings; "1 year" shows monthly averages.':
        'مرّر المؤشر على الرسم البياني لعرض القيم في كل تاريخ. يعرض «يومي» أحدث التثبيتات الرسمية، ويعرض «سنة واحدة» المتوسطات الشهرية.',
      'Daily history': 'السجل اليومي',
      'Date': 'التاريخ',
      'Show more days': 'عرض أيام أكثر',
      'Show fewer days': 'عرض أيام أقل',
      'Simulator': 'المحاكي',
      'How EIBOR moves your mortgage payment': 'كيف يغيّر إيبور قسط تمويلك العقاري',
      'Enter your outstanding balance, the remaining term and your bank margin. We apply today\'s EIBOR for the tenor you pick. It is an estimate - your bank rounds and may apply other conditions.':
        'أدخل الرصيد المتبقي والمدة المتبقية وهامش بنكك. نطبّق إيبور اليوم للأجل الذي تختاره. هذا تقدير: بنكك يقرّب الأرقام وقد يطبّق شروطًا أخرى.',
      'Outstanding balance (AED)': 'الرصيد المتبقي (درهم)',
      'Remaining term (years)': 'المدة المتبقية (سنوات)',
      'Bank margin (%)': 'هامش البنك (%)',
      'EIBOR tenor (how often your rate resets)': 'أجل إيبور (وتيرة إعادة تثبيت معدلك)',
      'EIBOR': 'إيبور',
      '+ Bank margin': '+ هامش البنك',
      '= Your rate': '= معدلك',
      'Estimated monthly payment': 'القسط الشهري التقديري',
      'If EIBOR rises': 'إذا ارتفع إيبور',
      ', your payment goes up by about': '، يرتفع قسطك بنحو',
      'per month.': 'شهريًا.',
      'Indicative simulation (constant installment / reducing balance). It excludes insurance, fees and bank rounding and is not financial advice. Run the full numbers in our':
        'محاكاة استرشادية (قسط ثابت / رصيد متناقص). لا تشمل التأمين والرسوم وتقريب البنك، وليست نصيحة مالية. احسب الأرقام كاملة في',
      'mortgage calculator': 'حاسبة التمويل العقاري',
      'or the': 'أو في',
      'personal loan calculator': 'حاسبة القرض الشخصي',
      'Could not load the EIBOR data. Please try again in a moment.': 'تعذّر تحميل بيانات إيبور. يُرجى المحاولة بعد قليل.'
    }
  };
  var PX = XP[PAGE] || {};

  /* ---------- fragmentos de frases, validos so dentro de um bloco ---------- */
  var SHARED_LOAN = {
    'over': 'على مدى',
    'at': 'بمعدل',
    ', you finance': '، فستموّل',
    '. Monthly payment:': '. القسط الشهري:',
    '. In total you will pay': '. ستدفع إجمالًا',
    ', of which': '، منها'
  };
  function mix(a, b) { var o = {}, k; for (k in a) if (has(a, k)) o[k] = a[k]; for (k in b) if (has(b, k)) o[k] = b[k]; return o; }
  var RX_INT = new RegExp('^(' + CUR + '\\s?' + N + ') is interest$');
  var RX_INTCH = new RegExp('^(' + CUR + '\\s?' + N + ') is interest and charges$');
  var RX_UPF = new RegExp('^(' + CUR + '\\s?' + N + ') in upfront costs$');
  var RX_LESS = new RegExp('^' + CUR + '\\s?(' + N + ') (less|more)$');
  function lessMore(k) { return (k[2] === 'less' ? 'أقل بـ ' : 'أكثر بـ ') + k[1] + ' درهم'; }
  var FUEL = { 'Diesel': 'الديزل' };
  var EN_MONTH = { January: 'يناير', February: 'فبراير', March: 'مارس', April: 'أبريل', May: 'مايو', June: 'يونيو', July: 'يوليو', August: 'أغسطس', September: 'سبتمبر', October: 'أكتوبر', November: 'نوفمبر', December: 'ديسمبر' };
  function note(s) {
    var k = s.match(/^Announced: (Super 98|Special 95|E-Plus 91|Diesel) will be AED ([0-9.]+) \((down|up) (\d+) fils?\) from (\d{1,2}) ([A-Za-z]+) (\d{4})\.$/);
    if (!k || !has(EN_MONTH, k[6])) return s;
    return 'أُعلن: سيصبح سعر ' + (FUEL[k[1]] || k[1]) + ' عند ' + k[2] + ' درهم (' + (k[3] === 'down' ? 'بانخفاض ' : 'بارتفاع ') + fils(k[4]) + ') اعتبارًا من ' + k[5] + ' ' + EN_MONTH[k[6]] + ' ' + k[7] + '.';
  }

  var S = {
    res: {
      x: {
        'If you start with an': 'إذا بدأت',
        'and invest': 'واستثمرت',
        'per month at an': 'شهريًا',
        'for': 'لمدة',
        ', you will reach a': '، فستصل إلى',
        '. This amount consists of': '. يتكون هذا المبلغ من',
        'and': 'و'
      },
      r: [
        [/^initial investment of (.+)$/, function (k) { return 'باستثمار أولي قدره ' + money(k[1]); }],
        [/^annual rate of ([0-9.,]+%)$/, function (k) { return 'بمعدل سنوي قدره ' + k[1]; }],
        [/^final capital of (.+)$/, function (k) { return 'رصيد نهائي قدره ' + money(k[1]); }],
        [/^(.+) in investments$/, function (k) { return money(k[1]) + ' من إجمالي الاستثمارات'; }],
        [/^(.+) in accumulated interest$/, function (k) { return money(k[1]) + (PAGE === 'sp500-calculator' ? ' من إجمالي عوائد الاستثمار' : ' من الفوائد المتراكمة'); }]
      ]
    },
    fd: {
      x: {
        'If you place': 'إذا أودعت',
        'in a fixed deposit for': 'في وديعة ثابتة لمدة',
        'at': 'بمعدل',
        'with interest paid at maturity, you earn': 'مع دفع الفائدة عند الاستحقاق، فستكسب',
        'with interest reinvested, you earn': 'مع إعادة استثمار الفائدة، فستكسب',
        'in interest and receive': 'من الفوائد وتستلم',
        'at the end of the term.': 'في نهاية المدة.'
      },
      r: []
    },
    dbrd: {
      x: {
        'With a monthly income of': 'بدخل شهري قدره',
        'and counted commitments of': 'والتزامات محتسبة قدرها',
        '(of which': '(منها',
        'for credit cards at 5% of the limit and': 'للبطاقات الائتمانية بنسبة 5% من الحد و',
        'for credit cards at 5% of the limit), your debt burden ratio is': 'للبطاقات الائتمانية بنسبة 5% من الحد)، تبلغ نسبة عبء الديون لديك',
        'for the new payment you are considering), your debt burden ratio is': 'للقسط الجديد الذي تفكر فيه)، تبلغ نسبة عبء الديون لديك',
        ', your debt burden ratio is': '، تبلغ نسبة عبء الديون لديك',
        '. You can still add up to': '. ما زال بإمكانك إضافة ما يصل إلى',
        'in new payments before reaching the 50% cap.': 'من الأقساط الجديدة قبل بلوغ سقف 50%.'
      },
      r: []
    },
    card: {
      x: mix(SHARED_LOAN, {
        'If you buy a': 'إذا اشتريت سيارة بسعر',
        'car with a down payment of': 'بدفعة أولى قدرها',
        'car, you finance': '، فستموّل',
        'at an': ''
      }),
      r: [
        [/^APR of ([0-9.]+%)$/, function (k) { return 'بمعدل فائدة سنوي (APR) قدره ' + k[1]; }],
        [RX_INTCH, function (k) { return money(k[1]) + ' فوائد ورسوم'; }]
      ]
    },
    pld: {
      x: mix(SHARED_LOAN, {
        'If you borrow': 'إذا اقترضت',
        '(equivalent to': '(ما يعادل',
        '), your monthly payment is': ')، فسيكون قسطك الشهري',
        ', your monthly payment is': '، فسيكون قسطك الشهري'
      }),
      r: [
        [/^([0-9.]+%) flat$/, function (k) { return k[1] + ' فائدة ثابتة'; }],
        [RX_INT, function (k) { return money(k[1]) + ' فوائد'; }]
      ]
    },
    mgd: {
      x: mix(SHARED_LOAN, {
        'If you buy a': 'إذا اشتريت منزلًا بسعر',
        'home with a down payment of': 'بدفعة أولى قدرها',
        ', plus about': '، إضافةً إلى نحو'
      }),
      r: [
        [RX_INT, function (k) { return money(k[1]) + ' فوائد'; }],
        [RX_UPF, function (k) { return money(k[1]) + ' تكاليف مسبقة'; }]
      ]
    },
    pfh: {
      x: {
        'For': 'في',
        ', the Fuel Price Committee cut pump prices by around': '، خفّضت لجنة تسعير الوقود أسعار المضخات بنحو',
        ', the Fuel Price Committee raised pump prices by around': '، رفعت لجنة تسعير الوقود أسعار المضخات بنحو'
      },
      r: [
        [/^(\d+) fils? per litre$/, function (k) { return fils(k[1]) + ' للتر'; }],
        [/^\(Special 95\) versus (.+?)\. Prices stay fixed until the next monthly announcement\.$/, function (k) { return '(Special 95) مقارنةً بشهر ' + k[1] + '. تبقى الأسعار ثابتة حتى الإعلان الشهري التالي.'; }],
        [/^, the Fuel Price Committee kept pump prices broadly unchanged versus (.+?)\. Prices stay fixed until the next monthly announcement\.$/, function (k) { return '، أبقت لجنة تسعير الوقود أسعار المضخات دون تغيير يُذكر مقارنةً بشهر ' + k[1] + '. تبقى الأسعار ثابتة حتى الإعلان الشهري التالي.'; }]
      ]
    },
    pfn: {
      x: {
        'Brent crude trends so far point to': 'تشير اتجاهات خام برنت حتى الآن إلى',
        'higher': 'ارتفاع',
        'lower': 'انخفاض',
        'broadly stable': 'استقرار نسبي'
      },
      r: [
        [/^pump prices in ([^.]+)\.(?: (.+))?$/, function (k) { return 'في أسعار المضخات خلال ' + k[1] + '.' + (k[2] ? ' ' + note(k[2]) : ''); }],
        [/^The committee announces (.+?) prices in the last days of the month\.(?: (.+))?$/, function (k) { return 'تعلن اللجنة أسعار ' + k[1] + ' في الأيام الأخيرة من الشهر.' + (k[2] ? ' ' + note(k[2]) : ''); }]
      ]
    },
    pff: {
      x: {
        'Filling a': 'تعبئة خزان بسعة',
        'this month -': 'هذا الشهر، أي',
        'this month.': 'هذا الشهر.',
        'than last month.': 'مقارنةً بالشهر الماضي.'
      },
      r: [
        [/^(\d+) L$/, function (k) { return litres(k[1]); }],
        [/^([0-9.]+) L$/, function (k) { return k[1] + ' لتر'; }],
        [/^tank with (Super 98|Special 95|E-Plus 91|Diesel) costs about$/, function (k) { return 'بوقود ' + (FUEL[k[1]] || k[1]) + ' تكلّف نحو'; }],
        [RX_LESS, lessMore]
      ]
    },
    pfm: {
      x: {
        'Driving': 'قيادة',
        'a month at': 'شهريًا بمعدل استهلاك',
        'per month -': 'شهريًا، أي',
        'per month.': 'شهريًا.',
        'than last month.': 'مقارنةً بالشهر الماضي.'
      },
      r: [
        [/^([0-9.,]+) km$/, function (k) { return k[1] + ' كم'; }],
        [/^([0-9.]+) L\/100 km$/, function (k) { return k[1] + ' لتر/100كم'; }],
        [/^uses about (\d+) litres: around$/, function (k) { return 'تستهلك نحو ' + litres(k[1]) + '، أي نحو'; }],
        [RX_LESS, lessMore]
      ]
    },
    pfd: {
      x: { 'no change': 'بلا تغيير' },
      r: [[/^([+-])(\d+) fils?$/, function (k) { return k[1] + fils(k[2]); }]]
    }
  };

  var SCOPES = {
    'compound-interest-calculator': [['res', '[resume-text]']],
    'sip-calculator': [['res', '[resume-text]']],
    'sp500-calculator': [['res', '[resume-text]']],
    'fixed-deposit-calculator-uae': [['fd', '.all-results_wrapper .text-size-small']],
    'dbr-calculator-uae': [['dbrd', '[data-disclaimer]']],
    'car-loan-calculator-uae': [['card', '[data-disclaimer]']],
    'personal-loan-calculator-uae': [['pld', '[data-disclaimer]']],
    'mortgage-calculator-uae': [['mgd', '[data-disclaimer]']],
    'petrol-prices-uae': [['pfh', '#pf-headline'], ['pfn', '#pf-next-note'], ['pff', '#pf-fill-out'], ['pfm', '#pf-month-out'], ['pfd', '.pf-delta']]
  };
  var SC = SCOPES[PAGE] || [];

  /* ---------- regras gerais (texto com numeros), na pagina e nos graficos ---------- */
  var DAYS = { Sunday: 'الأحد', Monday: 'الاثنين', Tuesday: 'الثلاثاء', Wednesday: 'الأربعاء', Thursday: 'الخميس', Friday: 'الجمعة', Saturday: 'السبت' };
  function label(s) { return has(PX, s) ? PX[s] : (has(X, s) ? X[s] : s); }

  var G = [
    [MONEY, function (k) { return k[1] + ' درهم'; }],
    [new RegExp('^' + CUR + '\\s?(' + N + ')/month$'), function (k) { return k[1] + ' درهم شهريًا'; }],
    [/^(\d+) years$/, function (k) { return years(k[1]); }],
    [/^(\d+) months$/, function (k) { return months(k[1]); }],
    [/^Month (\d+)$/, function (k) { return 'الشهر ' + k[1]; }],
    [/^Show all (\d+) months$/, function (k) { return 'عرض كل الأشهر (' + k[1] + ')'; }],
    [new RegExp('^(.{1,60}?): (' + CUR + '\\s?' + N + ')$'), function (k) { return label(k[1]) + ': ' + money(k[2]); }]
  ];
  var GP = {
    'fire-calculator': [
      [/^(\d+) years old$/, function (k) { return ages(k[1]); }],
      [/^You are (-?\d+) years away from your early retirement, at (\d+) years old\.$/, function (k) { return 'أنت على بعد ' + ages(k[1]) + ' من التقاعد المبكر في سن ' + k[2] + '.'; }]
    ],
    'fixed-deposit-calculator-uae': [
      [new RegExp('^(' + CUR + '\\s?' + N + ') · ([0-9.]+%) · (\\d+) months$'), function (k) { return money(k[1]) + ' · ' + k[2] + ' · ' + months(k[3]); }]
    ],
    'car-loan-calculator-uae': [
      [/^Typical APR for (new|used) cars: ([0-9.]+%)\. Banks often advertise flat rates - 3% flat is roughly 5\.7% APR\. Use the APR from your quote, if you have one\.$/, function (k) {
        return 'معدل الفائدة السنوي (APR) المعتاد للسيارات ' + (k[1] === 'new' ? 'الجديدة' : 'المستعملة') + ': ' + k[2] + '. كثيرًا ما تعلن البنوك عن فائدة ثابتة: 3% ثابتة تعادل نحو 5.7% APR. استخدم معدل APR الوارد في عرضك إن وُجد.';
      }]
    ],
    'mortgage-calculator-uae': [
      [new RegExp('^Minimum down payment for (UAE nationals|expats) on (properties of ' + CUR + ' 5M or more|a first home under ' + CUR + ' 5M) is (\\d+)% - at least ' + CUR + '\\s?(' + N + ')\\.$'), function (k) {
        return 'الحد الأدنى للدفعة الأولى ' + (k[1] === 'expats' ? 'للوافدين' : 'لمواطني الإمارات') + ' ' + (/^properties/.test(k[2]) ? 'على العقارات بقيمة 5 ملايين درهم أو أكثر' : 'على أول منزل بقيمة أقل من 5 ملايين درهم') + ' هو ' + k[3] + '%، أي ما لا يقل عن ' + k[4] + ' درهم.';
      }]
    ],
    'eibor-rate-today': [
      [/^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday), (\d{2}\/\d{2}\/\d{4})$/, function (k) { return DAYS[k[1]] + '، ' + k[2]; }],
      [/^Last (\d+) business days$/, function (k) { return 'آخر ' + bdays(k[1]); }],
      [/^([▲▼•] )?([+-]?[0-9.]+) p\.p\.$/, function (k) { return (k[1] || '') + k[2] + ' نقطة مئوية'; }],
      [/^(Overnight|1 week|1 month|3 months|6 months|12 months): (.+)$/, function (k) { return label(k[1]) + ': ' + k[2]; }]
    ]
  };
  G = (GP[PAGE] || []).concat(G);

  /* ---------- traducao de um texto ---------- */
  function tr(core, scope) {
    var i, k, set = scope ? S[scope] : null;
    if (set) {
      if (has(set.x, core)) return set.x[core];
      for (i = 0; i < set.r.length; i++) { k = core.match(set.r[i][0]); if (k) return set.r[i][1](k); }
    }
    if (has(PX, core)) return PX[core];
    if (has(X, core)) return X[core];
    for (i = 0; i < G.length; i++) { k = core.match(G[i][0]); if (k) return G[i][1](k); }
    return null;
  }
  W.__bmArToolsT = tr;

  /* ---------- pagina ---------- */
  var LATIN = /[A-Za-z]/, AEDFIRST = /^\s*درهم\s?[0-9-]/;
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, OPTION: 1, CODE: 1, PRE: 1 };
  var missed = typeof WeakMap === 'function' ? new WeakMap() : null;
  var mo = null, timer = 0, stopped = false, stamps = [], trips = 0;

  function scopeOf(el) {
    for (var i = 0; i < SC.length; i++) { if (el.closest && el.closest(SC[i][1])) return SC[i][0]; }
    return null;
  }

  function pass() {
    timer = 0;
    if (stopped || !doc.body) return;
    var w = doc.createTreeWalker(doc.body, 4, null), n, todo = [];
    while ((n = w.nextNode())) {
      var raw = n.nodeValue;
      if (!raw || !(LATIN.test(raw) || AEDFIRST.test(raw))) continue;
      if (missed && missed.get(n) === raw) continue;
      var p = n.parentNode;
      if (!p || p.nodeType !== 1 || SKIP[p.nodeName]) continue;
      var core = raw.replace(/\s+/g, ' ').replace(/^ | $/g, '');
      var out = core ? tr(core, scopeOf(p)) : null;
      if (out === null || out === core) { if (missed) missed.set(n, raw); continue; }
      var lead = /^\s/.test(raw) ? ' ' : '', trail = /\s$/.test(raw) ? ' ' : '';
      if (/^[،.)]/.test(out)) lead = '';
      if (/(^|\s)و$/.test(out)) trail = '';
      todo.push([n, out === '' ? ' ' : lead + out + trail]);
    }
    for (var i = 0; i < todo.length; i++) { if (todo[i][0].nodeValue !== todo[i][1]) todo[i][0].nodeValue = todo[i][1]; }
    links();
    if (mo && mo.takeRecords) mo.takeRecords();
    if (todo.length) guard();
  }

  /* os links do widget do EIBOR apontam para as paginas em ingles: passam para /ar/ */
  function links() {
    if (PAGE !== 'eibor-rate-today') return;
    var a = doc.querySelectorAll('#bmc-eibor a[href^="/"]');
    for (var i = 0; i < a.length; i++) {
      var h = a[i].getAttribute('href');
      if (h && h.charAt(1) !== '/' && !/^\/ar(\/|$)/.test(h)) a[i].setAttribute('href', '/ar' + h);
    }
  }

  /* trava de seguranca: se outra coisa na pagina reescrever sempre o mesmo texto, faz uma pausa */
  function guard() {
    var now = Date.now();
    stamps.push(now);
    while (stamps.length && now - stamps[0] > 5000) stamps.shift();
    if (stamps.length > 70) {
      stamps = []; trips++;
      stopped = true;
      if (trips < 5) setTimeout(function () { stopped = false; schedule(); }, 5000);
      else if (mo) { try { mo.disconnect(); } catch (e) {} }
    }
  }

  function schedule() { if (!timer && !stopped) timer = setTimeout(pass, 60); }

  /* ---------- graficos (canvas) ---------- */
  var cache = {}, cached = 0;
  function canvasText(t) {
    if (has(cache, t)) return cache[t];
    if (++cached > 3000) { cache = {}; cached = 0; }
    var core = t.replace(/\s+/g, ' ').replace(/^ | $/g, '');
    var out = core ? tr(core, null) : null;
    var v = out === null ? t : (/^\s/.test(t) ? ' ' : '') + out;
    cache[t] = v;
    return v;
  }
  var C2D = W.CanvasRenderingContext2D && W.CanvasRenderingContext2D.prototype;
  if (C2D && !C2D.__bmAr) {
    C2D.__bmAr = 1;
    ['fillText', 'strokeText', 'measureText'].forEach(function (fn) {
      var orig = C2D[fn];
      if (typeof orig !== 'function') return;
      C2D[fn] = function (t) {
        if (typeof t === 'string' && LATIN.test(t)) arguments[0] = canvasText(t);
        return orig.apply(this, arguments);
      };
    });
  }
  /* graficos desenhados antes deste script carregar: redesenhar uma vez */
  function redraw() {
    var C = W.Chart, id;
    if (!C || !C.instances) return;
    for (id in C.instances) {
      if (has(C.instances, id) && C.instances[id] && !C.instances[id].$bmAr) {
        C.instances[id].$bmAr = 1;
        try { C.instances[id].update('none'); } catch (e) {}
      }
    }
  }

  /* ---------- arranque ---------- */
  function start() {
    redraw();
    pass();
    try {
      mo = new MutationObserver(schedule);
      mo.observe(doc.documentElement, { childList: true, subtree: true, characterData: true });
    } catch (e) {}
    setTimeout(schedule, 400); setTimeout(schedule, 1500); setTimeout(schedule, 4000);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start);
  else start();
})();
