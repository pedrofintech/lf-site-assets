// Testa brokermatch/ar-tools.js em Node com stubs: traduz o innerHTML que cada ferramenta escreve.
const fs = require('fs');
const SRC = fs.readFileSync(process.argv[2] || require('path').join(__dirname, 'ar-tools.js'), 'utf8');
function load(page) {
  const window = {}; const document = { readyState: 'loading', addEventListener() {}, documentElement: {}, body: null };
  const location = { pathname: '/ar/' + page };
  new Function('window', 'document', 'location', 'setTimeout', 'MutationObserver', SRC)(window, document, location, () => 0, undefined);
  return window.__bmArToolsT;
}
// replica a logica de espacos do pass()
function node(tr, raw, scope) {
  if (!/[A-Za-z]/.test(raw) && !/^\s*درهم\s?[0-9-]/.test(raw)) return raw;
  const core = raw.replace(/\s+/g, ' ').replace(/^ | $/g, '');
  const out = core ? tr(core, scope) : null;
  if (out === null || out === core) return raw;
  let lead = /^\s/.test(raw) ? ' ' : '', trail = /\s$/.test(raw) ? ' ' : '';
  if (/^[،.)]/.test(out)) lead = '';
  if (/(^|\s)و$/.test(out)) trail = '';
  return out === '' ? ' ' : lead + out + trail;
}
function html(tr, h, scope) { return h.split(/(<[^>]+>)/).map(p => p.startsWith('<') ? p : node(tr, p, scope)).join(''); }
const OKLATIN = /\b(APR|EIBOR|DBR|EMI|SIP|Special 95|Super 98|E-Plus 91|S&P 500|M)\b/g;
let fails = 0;
function check(label, tr, h, scope) {
  const out = html(tr, h, scope);
  const again = html(tr, out, scope);
  const vis = out.replace(/<[^>]+>/g, ' ').replace(OKLATIN, '');
  const latin = /[A-Za-z]{2,}/.test(vis);
  const bad = latin || again !== out;
  if (bad) fails++;
  console.log((bad ? 'FAIL ' : 'ok   ') + label + (latin ? ' [LATIN LEFT]' : '') + (again !== out ? ' [NOT STABLE]' : ''));
  console.log('     ' + out.replace(/<\/?(b|strong|span)[^>]*>/g, m => m[1] === '/' ? '«' : '»').trim());
}
const A = (n) => 'AED ' + n;
// --- compound / sip
let t = load('compound-interest-calculator');
const res = (c1, c2, r, y, f, d, j) => `\n  If you start with an <b>initial investment of ${c1}</b> and invest <b>${c2}</b> per month at an <b>annual rate of ${r}%</b> for <b>${y} years</b>, you will reach a <b>final capital of ${f}</b>. This amount consists of <b>${d} in investments</b> and <b>${j} in accumulated interest</b>.\n  `;
check('compound resume', t, res(A('10,000.00'), A('100.00'), '10,00', 10, A('45,923.81'), A('22,000.00'), A('23,923.81')), 'res');
check('compound 1 year', t, res(A('1,000.00'), A('0.00'), '5,00', 1, A('1,050.00'), A('1,000.00'), A('50.00')), 'res');
check('compound 25 years', t, res(A('1,000.00'), A('50.00'), '7,50', 25, A('1.00'), A('2.00'), A('3.00')), 'res');
['Period', 'Total investments', 'Accumulated interest', 'Final balance', 'Years', '1 year', '2 years', '7 years', '30 years', 'AED 45,923.81'].forEach(s => check('compound misc ' + s, t, s, null));
t = load('sp500-calculator');
check('sp500 resume', t, res('$10.000,00', '$100,00', '9,82', 10, '$45.315,68', '$22.000,00', '$23.315,68'), 'res');
['Período', 'Total de investimentos', 'Juros acumulados', 'Montante total', 'Total investment returns'].forEach(s => check('sp500 misc ' + s, t, s, null));
t = load('sip-calculator');
check('sip faq', t, 'Do I pay tax on SIP returns in the UAE?', null);
// --- fire
t = load('fire-calculator');
check('fire age', t, '43 years old', null);
check('fire left', t, 'You are 15 years away from your early retirement, at 43 years old.', null);
check('fire left 1', t, 'You are 1 years away from your early retirement, at 31 years old.', null);
check('fire value', t, 'AED 350,340.00', null);
// --- fixed deposit
t = load('fixed-deposit-calculator-uae');
const fd = (m, mode) => 'If you place <strong>AED 50,000</strong> in a fixed deposit for <strong>' + m + ' months</strong> at <strong>4%</strong>' + (mode ? ' with interest paid at maturity' : ' with interest reinvested') + ', you earn <strong>AED 2,000</strong> in interest and receive <strong>AED 52,000</strong> at the end of the term.';
check('fd resume maturity', t, fd(12, 1), 'fd'); check('fd resume reinvest', t, fd(3, 0), 'fd'); check('fd 120', t, fd(120, 1), 'fd');
check('fd sub', t, 'AED 50,000 · 4% · 12 months', null);
check('fd legend', t, '<div class="fd-legend-row"><span class="lbl">Deposit</span><span class="val">AED 50,000</span><span class="pct">96.2%</span></div><span class="lbl">Interest earned</span>', null);
check('fd table', t, '<th>Month</th><th>Interest to date</th><th>Balance</th>', null);
check('fd canvas', t, 'Total value', null); check('fd tooltip', t, ' Deposit: AED 50,000', null); check('fd head', t, 'Income distribution', null);
// --- dbr
t = load('dbr-calculator-uae');
const S_ = x => '<strong>' + x + '</strong>', B = x => '<b>' + x + '</b>';
check('dbr verdict a', t, 'Your DBR is ' + S_('22.5%') + ' - comfortably below the 50% Central Bank cap. Banks see this as a healthy level, and you still have ' + S_('AED 5,500.00/month') + ' of borrowing room.', null);
check('dbr verdict b', t, 'Your DBR is ' + S_('37.5%') + ' - under the 50% Central Bank cap, but getting close. You have ' + S_('AED 3,000.00/month') + ' of room left before new credit is off the table.', null);
check('dbr verdict c', t, 'Your DBR is ' + S_('61.0%') + ' - above the 50% cap set by the UAE Central Bank. Banks cannot approve new credit at this level - see the FAQ below for ways to bring it down.', null);
const dbr = (card, nova) => 'With a monthly income of ' + B(A('20,000.00')) + ' and counted commitments of ' + B(A('7,500.00')) + (card || nova ? ' (of which ' + (card ? B(A('500.00')) + ' for credit cards at 5% of the limit' : '') + (card && nova ? ' and ' : '') + (nova ? B(A('1,000.00')) + ' for the new payment you are considering' : '') + ')' : '') + ', your debt burden ratio is ' + B('37.5%') + '. You can still add up to ' + B(A('2,500.00') + '/month') + ' in new payments before reaching the 50% cap.';
check('dbr resume both', t, dbr(1, 1), 'dbrd'); check('dbr resume card', t, dbr(1, 0), 'dbrd'); check('dbr resume nova', t, dbr(0, 1), 'dbrd'); check('dbr resume none', t, dbr(0, 0), 'dbrd');
// --- car
t = load('car-loan-calculator-uae');
const car = (ent) => 'If you buy a <b>AED 80,000.00</b> car' + (ent ? ' with a down payment of <b>AED 16,000.00</b>' : '') + ', you finance <b>AED 64,000.00</b> over <b>48 months</b> at an <b>APR of 6.50%</b>. Monthly payment: <b>AED 1,512.27</b>. In total you will pay <b>AED 88,588.96</b>, of which <b>AED 8,588.96 is interest and charges</b>.';
check('car resume', t, car(1), 'card'); check('car resume no down', t, car(0), 'card');
check('car hint used', t, 'Typical APR for used cars: 6.5%. Banks often advertise flat rates - 3% flat is roughly 5.7% APR. Use the APR from your quote, if you have one.', null);
check('car hint new', t, 'Typical APR for new cars: 4.5%. Banks often advertise flat rates - 3% flat is roughly 5.7% APR. Use the APR from your quote, if you have one.', null);
check('car aviso', t, 'This rate looks unusually high for the UAE - double-check your quote.', null);
check('car legend', t, '<span><span class="dot"></span>Loan payment: AED 1,512.27</span><span>Fuel: AED 600.00</span><span>Insurance: AED 200.00</span><span>Salik & parking: AED 250.00</span><span>Maintenance: AED 166.67</span>', null);
['comfortably within the recommended range.', 'watch out, especially if you have other loans. UAE banks cap your total DBR at 50%.', 'above the 50% Central Bank cap. Consider a longer term, a bigger down payment or a cheaper car.'].forEach((v, i) => check('car verdict ' + i, t, 'This payment represents <strong>18.9%</strong> of your income - ' + v, null));
check('car table', t, '<th>Month</th><th>Principal repaid</th><th>Interest</th><th>Outstanding balance</th><th>Monthly payment</th>', null);
['Interest', 'Principal repayment', 'Monthly payment breakdown', 'Payment nº', 'Month 12', 'Interest: AED 123.45', 'Principal repayment: AED 1,000.00'].forEach(s => check('car canvas ' + s, t, s, null));
// --- personal loan
t = load('personal-loan-calculator-uae');
const pl = (flat) => 'If you borrow ' + B(A('50,000.00')) + ' over ' + B('36 months') + ' at ' + B(flat ? '5.50% flat' : '10.00% APR') + (flat ? ' (equivalent to ' + B('9.87% APR') + ')' : '') + ', your monthly payment is ' + B(A('1,618.06')) + '. In total you will pay ' + B(A('58,250.16')) + ', of which ' + B(A('8,250.16') + ' is interest') + '.';
check('pl resume flat', t, pl(1), 'pld'); check('pl resume apr', t, pl(0), 'pld');
check('pl hint flat', t, 'Typical advertised flat rate: ~5.5% (roughly 10% APR). Use the rate from your quote.', null);
check('pl hint apr', t, 'Typical APR: ~10%. This is the rate on the reducing balance - the true comparable cost.', null);
check('pl verdict', t, 'This payment represents <strong>55.0%</strong> of your income - above the 50% Central Bank cap. Consider a longer term or a smaller amount.', null);
// --- mortgage (AED e a forma ja trocada pelo script antigo)
t = load('mortgage-calculator-uae');
const mg = (c) => 'If you buy a ' + B(c + ' 1,500,000.00') + ' home with a down payment of ' + B(c + ' 300,000.00') + ', you finance ' + B(c + ' 1,200,000.00') + ' over ' + B('25 years') + ' at ' + B('4.50% APR') + '. Monthly payment: ' + B(c + ' 6,669.99') + '. In total you will pay ' + B(c + ' 2,000,997.00') + ', of which ' + B(c + ' 800,997.00 is interest') + ', plus about ' + B(c + ' 110,370.00 in upfront costs') + '.';
check('mg resume AED', t, mg('AED'), 'mgd'); check('mg resume dirham', t, mg('درهم'), 'mgd');
check('mg hint', t, 'Most UAE mortgages are EIBOR 3M + a bank margin (about 1.5-2%), often fixed for the first 1-5 years. Around 4-5% APR is typical - use your quoted rate if you have one.', null);
check('mg aviso', t, 'This rate looks unusually high for a UAE mortgage - double-check your quote.', null);
check('mg min 1', t, 'Minimum down payment for expats on a first home under AED 5M is 20% - at least AED 240,000.', null);
check('mg min 2', t, 'Minimum down payment for UAE nationals on properties of درهم 5M or more is 25% - at least درهم 1,500,000.', null);
check('mg legend', t, '<span>DLD transfer fee (4%): درهم 60,580.00</span><span>Agency + 5% VAT: AED 31,500.00</span><span>Mortgage registration (0.25%): AED 3,290.00</span><span>Valuation: AED 3,000.00</span><span>Bank fee: AED 12,000.00</span>', null);
['comfortably within the range banks like for a mortgage.', 'watch out, especially with other loans. UAE banks cap your total DBR at 50%.', 'above the 50% Central Bank cap. Consider a longer term, a bigger down payment or a cheaper property.'].forEach((v, i) => check('mg verdict ' + i, t, 'This payment represents <strong>33.3%</strong> of your income - ' + v, null));
['Show all 300 months', 'Show first 30 months', 'Payment n.', 'درهم 800,997.00'].forEach(s => check('mg misc ' + s, t, s, null));
// --- petrol
t = load('petrol-prices-uae');
const lm = 'أكتوبر 2026', mo = 'نوفمبر 2026', nm = 'ديسمبر 2026';
check('pf headline cut', t, 'For <strong>' + mo + '</strong>, the Fuel Price Committee cut pump prices by around <strong>36 fils per litre</strong> (Special 95) versus ' + lm + '. Prices stay fixed until the next monthly announcement.', 'pfh');
check('pf headline raised', t, 'For <strong>' + mo + '</strong>, the Fuel Price Committee raised pump prices by around <strong>5 fils per litre</strong> (Special 95) versus ' + lm + '. Prices stay fixed until the next monthly announcement.', 'pfh');
check('pf headline flat', t, 'For <strong>' + mo + '</strong>, the Fuel Price Committee kept pump prices broadly unchanged versus ' + lm + '. Prices stay fixed until the next monthly announcement.', 'pfh');
['higher', 'lower', 'broadly stable'].forEach(d => check('pf next ' + d, t, 'Brent crude trends so far point to <strong>' + d + '</strong> pump prices in ' + nm + '.', 'pfn'));
check('pf next note', t, 'Brent crude trends so far point to <strong>lower</strong> pump prices in ' + nm + '. Announced: Special 95 will be AED 3.16 (down 88 fils) from 1 December 2026.', 'pfn');
check('pf next tbd', t, 'The committee announces ' + nm + ' prices in the last days of the month.', 'pfn');
check('pf fill', t, 'Filling a <strong>60 L</strong> tank with Special 95 costs about <strong>AED 197.40</strong> this month - <span class="pf-d is-down">AED 21.60 less</span> than last month.', 'pff');
check('pf fill diesel more', t, 'Filling a <strong>74.5 L</strong> tank with Diesel costs about <strong>AED 268.20</strong> this month - <span class="pf-d is-up">AED 4.00 more</span> than last month.', 'pff');
check('pf fill same', t, 'Filling a <strong>60 L</strong> tank with Super 98 costs about <strong>AED 204.00</strong> this month.', 'pff');
check('pf fill empty', t, 'Enter your tank size to see the cost of a full tank.', 'pff');
check('pf month', t, 'Driving <strong>1500 km</strong> a month at <strong>12 L/100 km</strong> uses about 180 litres: around <strong>AED 592</strong> per month - <span class="pf-d is-down">AED 65 less</span> than last month.', 'pfm');
check('pf month same', t, 'Driving <strong>100 km</strong> a month at <strong>7.5 L/100 km</strong> uses about 8 litres: around <strong>AED 26</strong> per month.', 'pfm');
check('pf month empty', t, 'Enter your monthly driving and consumption to see your fuel budget.', 'pfm');
check('pf delta', t, '<span class="pf-tri is-d"></span><span>-64 fils</span>', 'pfd'); check('pf delta up', t, '<span>+1 fil</span>', 'pfd'); check('pf delta none', t, 'no change', 'pfd');
check('pf table', t, '<th>Month</th><th>Super 98</th><th>Special 95</th><th>E-Plus 91</th><th>Diesel</th>', null);
['Official pump price by month (AED/L)', 'Diesel', 'Diesel: AED 3.60', 'Super 98: AED 3.40'].forEach(s => check('pf canvas ' + s, t, s, null));
// --- eibor
t = load('eibor-rate-today');
check('eibor ref', t, 'Official Central Bank of the UAE fixings. Latest fixing: <strong>Friday, 27/11/2026</strong> · new fixings are published every UAE business day (Mon–Fri) around 12:15 UAE time; the Friday fixing holds over the weekend.', null);
check('eibor shock', t, 'If EIBOR rises <strong>+0.50 p.p.</strong>, your payment goes up by about <strong>AED 232</strong> per month.', null);
check('eibor foot', t, 'Indicative simulation (constant installment / reducing balance). It excludes insurance, fees and bank rounding and is not financial advice. Run the full numbers in our <a href="/x">mortgage calculator</a> or the <a href="/y">personal loan calculator</a>.', null);
check('eibor simrow', t, '<span>EIBOR <span>3 months</span></span><span>4.123%</span><span>+ Bank margin</span><span>= Your rate</span>', null);
['EIBOR today (updated every UAE business day)', 'EIBOR 3 months - the UAE mortgage benchmark', 'All tenors', 'EIBOR rates today', 'Tenor', 'Today', 'Previous day', 'Change', 'Overnight', '1 week', '1 month', '3 months', '6 months', '12 months', 'Chart', 'EIBOR trend - 1M, 3M, 6M and 12M', 'Daily', '1 year', 'Last 30 business days', 'Last 10 business days', 'Daily history', 'Date', 'Show more days', 'Show fewer days', 'Simulator', 'How EIBOR moves your mortgage payment', 'Outstanding balance (AED)', 'Remaining term (years)', 'Bank margin (%)', 'EIBOR tenor (how often your rate resets)', 'Estimated monthly payment', '▲ +0.012 p.p.', '▼ -0.004 p.p.', ' 3 months: 4.123%', ' 12 months: -', 'AED 5,558', 'Could not load the EIBOR data. Please try again in a moment.',
 'Changes are in percentage points (p.p.) versus the previous business day. A rise in EIBOR makes variable-rate borrowing more expensive; a fall makes it cheaper. Most UAE mortgages track the 3 month tenor (highlighted).',
 'Hover the chart to see the values on each date. "Daily" shows the recent official fixings; "1 year" shows monthly averages.',
 "Enter your outstanding balance, the remaining term and your bank margin. We apply today's EIBOR for the tenor you pick. It is an estimate - your bank rounds and may apply other conditions."].forEach(s => check('eibor ' + s.slice(0, 28), t, s, null));
// --- nao corre fora das 11 paginas
const w2 = {}; new Function('window', 'document', 'location', SRC)(w2, {}, { pathname: '/ar/articles' }); console.log(w2.__bmArTools ? 'FAIL runs on other AR pages' : 'ok   does not run on /ar/articles');
const w3 = {}; new Function('window', 'document', 'location', SRC)(w3, {}, { pathname: '/mortgage-calculator-uae' }); console.log(w3.__bmArTools ? 'FAIL runs on EN page' : 'ok   does not run on EN page'); if (w2.__bmArTools || w3.__bmArTools) fails++;
console.log('\nFAILS: ' + fails);
