/*! BrokerMatch ar-tools - gerado de brokermatch/ar-tools.src.js. Nao editar a mao. */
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
  var CUR = '(?:AED|\u062f\u0631\u0647\u0645)';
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
  function months(n) { return cnt(n, '\u0634\u0647\u0631 \u0648\u0627\u062d\u062f', '\u0634\u0647\u0631\u064a\u0646', '\u0623\u0634\u0647\u0631', '\u0634\u0647\u0631\u064b\u0627', '\u0634\u0647\u0631'); }
  function years(n) { return cnt(n, '\u0633\u0646\u0629 \u0648\u0627\u062d\u062f\u0629', '\u0633\u0646\u062a\u064a\u0646', '\u0633\u0646\u0648\u0627\u062a', '\u0633\u0646\u0629', '\u0633\u0646\u0629'); }
  function ages(n) { return cnt(n, '\u0639\u0627\u0645 \u0648\u0627\u062d\u062f', '\u0639\u0627\u0645\u064a\u0646', '\u0623\u0639\u0648\u0627\u0645', '\u0639\u0627\u0645\u064b\u0627', '\u0639\u0627\u0645'); }
  function fils(n) { return cnt(n, '\u0641\u0644\u0633 \u0648\u0627\u062d\u062f', '\u0641\u0644\u0633\u064a\u0646', '\u0641\u0644\u0648\u0633', '\u0641\u0644\u0633\u064b\u0627', '\u0641\u0644\u0633'); }
  function litres(n) { return cnt(n, '\u0644\u062a\u0631 \u0648\u0627\u062d\u062f', '\u0644\u062a\u0631\u064a\u0646', '\u0644\u062a\u0631\u0627\u062a', '\u0644\u062a\u0631\u064b\u0627', '\u0644\u062a\u0631'); }
  function bdays(n) { return cnt(n, '\u064a\u0648\u0645 \u0639\u0645\u0644 \u0648\u0627\u062d\u062f', '\u064a\u0648\u0645\u064a \u0639\u0645\u0644', '\u0623\u064a\u0627\u0645 \u0639\u0645\u0644', '\u064a\u0648\u0645 \u0639\u0645\u0644', '\u064a\u0648\u0645 \u0639\u0645\u0644'); }
  function money(s) {
    var k = String(s).replace(/^\s+|\s+$/g, '').match(MONEY);
    return k ? k[1] + ' \u062f\u0631\u0647\u0645' : String(s);
  }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  /* ---------- textos exatos, comuns a varias ferramentas ---------- */
  var X = {
    'Month': '\u0627\u0644\u0634\u0647\u0631',
    'Principal repaid': '\u0623\u0635\u0644 \u0627\u0644\u062f\u064a\u0646 \u0627\u0644\u0645\u0633\u062f\u064e\u0651\u062f',
    'Interest': '\u0627\u0644\u0641\u0627\u0626\u062f\u0629',
    'Outstanding balance': '\u0627\u0644\u0631\u0635\u064a\u062f \u0627\u0644\u0645\u062a\u0628\u0642\u064a',
    'Monthly payment': '\u0627\u0644\u0642\u0633\u0637 \u0627\u0644\u0634\u0647\u0631\u064a',
    'Principal repayment': '\u0633\u062f\u0627\u062f \u0623\u0635\u0644 \u0627\u0644\u062f\u064a\u0646',
    'Monthly payment breakdown': '\u062a\u0641\u0635\u064a\u0644 \u0627\u0644\u0642\u0633\u0637 \u0627\u0644\u0634\u0647\u0631\u064a',
    'Payment n\u00ba': '\u0631\u0642\u0645 \u0627\u0644\u0642\u0633\u0637',
    'Payment no.': '\u0631\u0642\u0645 \u0627\u0644\u0642\u0633\u0637',
    'Payment n.': '\u0631\u0642\u0645 \u0627\u0644\u0642\u0633\u0637',
    'Show first 30 months': '\u0639\u0631\u0636 \u0623\u0648\u0644 30 \u0634\u0647\u0631\u064b\u0627',
    'Period': '\u0627\u0644\u0641\u062a\u0631\u0629',
    'Per\u00edodo': '\u0627\u0644\u0641\u062a\u0631\u0629',
    'Total investments': '\u0625\u062c\u0645\u0627\u0644\u064a \u0627\u0644\u0627\u0633\u062a\u062b\u0645\u0627\u0631\u0627\u062a',
    'Total de investimentos': '\u0625\u062c\u0645\u0627\u0644\u064a \u0627\u0644\u0627\u0633\u062a\u062b\u0645\u0627\u0631\u0627\u062a',
    'Accumulated interest': '\u0627\u0644\u0641\u0648\u0627\u0626\u062f \u0627\u0644\u0645\u062a\u0631\u0627\u0643\u0645\u0629',
    'Juros acumulados': '\u0627\u0644\u0641\u0648\u0627\u0626\u062f \u0627\u0644\u0645\u062a\u0631\u0627\u0643\u0645\u0629',
    'Total investment returns': '\u0625\u062c\u0645\u0627\u0644\u064a \u0639\u0648\u0627\u0626\u062f \u0627\u0644\u0627\u0633\u062a\u062b\u0645\u0627\u0631',
    'Final balance': '\u0627\u0644\u0631\u0635\u064a\u062f \u0627\u0644\u0646\u0647\u0627\u0626\u064a',
    'Montante total': '\u0627\u0644\u0631\u0635\u064a\u062f \u0627\u0644\u0646\u0647\u0627\u0626\u064a',
    'Years': '\u0627\u0644\u0633\u0646\u0648\u0627\u062a',
    '1 year': '\u0633\u0646\u0629 \u0648\u0627\u062d\u062f\u0629',
    'This rate looks unusually high for the UAE - double-check your quote.':
      '\u064a\u0628\u062f\u0648 \u0647\u0630\u0627 \u0627\u0644\u0645\u0639\u062f\u0644 \u0645\u0631\u062a\u0641\u0639\u064b\u0627 \u0639\u0644\u0649 \u063a\u064a\u0631 \u0627\u0644\u0639\u0627\u062f\u0629 \u0641\u064a \u0627\u0644\u0625\u0645\u0627\u0631\u0627\u062a. \u0631\u0627\u062c\u0639 \u0639\u0631\u0636\u0643 \u0645\u0631\u0629 \u0623\u062e\u0631\u0649.',
    'This payment represents': '\u064a\u0645\u062b\u0644 \u0647\u0630\u0627 \u0627\u0644\u0642\u0633\u0637',
    'of your income - comfortably within the recommended range.':
      '\u0645\u0646 \u062f\u062e\u0644\u0643\u060c \u0648\u0647\u064a \u0646\u0633\u0628\u0629 \u0645\u0631\u064a\u062d\u0629 \u0636\u0645\u0646 \u0627\u0644\u0646\u0637\u0627\u0642 \u0627\u0644\u0645\u0648\u0635\u0649 \u0628\u0647.',
    'of your income - watch out, especially if you have other loans. UAE banks cap your total DBR at 50%.':
      '\u0645\u0646 \u062f\u062e\u0644\u0643. \u0627\u0646\u062a\u0628\u0647\u060c \u062e\u0635\u0648\u0635\u064b\u0627 \u0625\u0630\u0627 \u0643\u0627\u0646\u062a \u0644\u062f\u064a\u0643 \u0642\u0631\u0648\u0636 \u0623\u062e\u0631\u0649: \u062a\u062d\u062f\u062f \u0628\u0646\u0648\u0643 \u0627\u0644\u0625\u0645\u0627\u0631\u0627\u062a \u0633\u0642\u0641 \u0625\u062c\u0645\u0627\u0644\u064a \u0646\u0633\u0628\u0629 \u0639\u0628\u0621 \u0627\u0644\u062f\u064a\u0648\u0646 (DBR) \u0639\u0646\u062f 50%.',
    'of your income - above the 50% Central Bank cap. Consider a longer term, a bigger down payment or a cheaper car.':
      '\u0645\u0646 \u062f\u062e\u0644\u0643\u060c \u0648\u0647\u064a \u0646\u0633\u0628\u0629 \u0623\u0639\u0644\u0649 \u0645\u0646 \u0633\u0642\u0641 50% \u0627\u0644\u0630\u064a \u062d\u062f\u062f\u0647 \u0627\u0644\u0645\u0635\u0631\u0641 \u0627\u0644\u0645\u0631\u0643\u0632\u064a. \u0641\u0643\u0651\u0631 \u0641\u064a \u0645\u062f\u0629 \u0623\u0637\u0648\u0644 \u0623\u0648 \u062f\u0641\u0639\u0629 \u0623\u0648\u0644\u0649 \u0623\u0643\u0628\u0631 \u0623\u0648 \u0633\u064a\u0627\u0631\u0629 \u0623\u0631\u062e\u0635.',
    'of your income - above the 50% Central Bank cap. Consider a longer term or a smaller amount.':
      '\u0645\u0646 \u062f\u062e\u0644\u0643\u060c \u0648\u0647\u064a \u0646\u0633\u0628\u0629 \u0623\u0639\u0644\u0649 \u0645\u0646 \u0633\u0642\u0641 50% \u0627\u0644\u0630\u064a \u062d\u062f\u062f\u0647 \u0627\u0644\u0645\u0635\u0631\u0641 \u0627\u0644\u0645\u0631\u0643\u0632\u064a. \u0641\u0643\u0651\u0631 \u0641\u064a \u0645\u062f\u0629 \u0623\u0637\u0648\u0644 \u0623\u0648 \u0645\u0628\u0644\u063a \u0623\u0642\u0644.',
    'of your income - comfortably within the range banks like for a mortgage.':
      '\u0645\u0646 \u062f\u062e\u0644\u0643\u060c \u0648\u0647\u064a \u0646\u0633\u0628\u0629 \u0645\u0631\u064a\u062d\u0629 \u0636\u0645\u0646 \u0627\u0644\u0646\u0637\u0627\u0642 \u0627\u0644\u0630\u064a \u062a\u0641\u0636\u0651\u0644\u0647 \u0627\u0644\u0628\u0646\u0648\u0643 \u0644\u0644\u062a\u0645\u0648\u064a\u0644 \u0627\u0644\u0639\u0642\u0627\u0631\u064a.',
    'of your income - watch out, especially with other loans. UAE banks cap your total DBR at 50%.':
      '\u0645\u0646 \u062f\u062e\u0644\u0643. \u0627\u0646\u062a\u0628\u0647\u060c \u062e\u0635\u0648\u0635\u064b\u0627 \u0645\u0639 \u0648\u062c\u0648\u062f \u0642\u0631\u0648\u0636 \u0623\u062e\u0631\u0649: \u062a\u062d\u062f\u062f \u0628\u0646\u0648\u0643 \u0627\u0644\u0625\u0645\u0627\u0631\u0627\u062a \u0633\u0642\u0641 \u0625\u062c\u0645\u0627\u0644\u064a \u0646\u0633\u0628\u0629 \u0639\u0628\u0621 \u0627\u0644\u062f\u064a\u0648\u0646 (DBR) \u0639\u0646\u062f 50%.',
    'of your income - above the 50% Central Bank cap. Consider a longer term, a bigger down payment or a cheaper property.':
      '\u0645\u0646 \u062f\u062e\u0644\u0643\u060c \u0648\u0647\u064a \u0646\u0633\u0628\u0629 \u0623\u0639\u0644\u0649 \u0645\u0646 \u0633\u0642\u0641 50% \u0627\u0644\u0630\u064a \u062d\u062f\u062f\u0647 \u0627\u0644\u0645\u0635\u0631\u0641 \u0627\u0644\u0645\u0631\u0643\u0632\u064a. \u0641\u0643\u0651\u0631 \u0641\u064a \u0645\u062f\u0629 \u0623\u0637\u0648\u0644 \u0623\u0648 \u062f\u0641\u0639\u0629 \u0623\u0648\u0644\u0649 \u0623\u0643\u0628\u0631 \u0623\u0648 \u0639\u0642\u0627\u0631 \u0623\u0631\u062e\u0635.'
  };

  /* ---------- textos exatos por pagina ---------- */
  var XP = {
    'sip-calculator': {
      'Do I pay tax on SIP returns in the UAE?': '\u0647\u0644 \u0623\u062f\u0641\u0639 \u0636\u0631\u064a\u0628\u0629 \u0639\u0644\u0649 \u0639\u0648\u0627\u0626\u062f SIP \u0641\u064a \u0627\u0644\u0625\u0645\u0627\u0631\u0627\u062a\u061f'
    },
    'fixed-deposit-calculator-uae': {
      'Income distribution': '\u062a\u0648\u0632\u064a\u0639 \u0627\u0644\u0645\u0628\u0644\u063a \u0639\u0646\u062f \u0627\u0644\u0627\u0633\u062a\u062d\u0642\u0627\u0642',
      'Deposit': '\u0627\u0644\u0648\u062f\u064a\u0639\u0629',
      'Interest earned': '\u0627\u0644\u0641\u0627\u0626\u062f\u0629 \u0627\u0644\u0645\u062d\u0642\u0642\u0629',
      'Interest to date': '\u0627\u0644\u0641\u0627\u0626\u062f\u0629 \u062d\u062a\u0649 \u062a\u0627\u0631\u064a\u062e\u0647',
      'Balance': '\u0627\u0644\u0631\u0635\u064a\u062f',
      'Total value': '\u0627\u0644\u0642\u064a\u0645\u0629 \u0627\u0644\u0625\u062c\u0645\u0627\u0644\u064a\u0629'
    },
    'dbr-calculator-uae': {
      'Your DBR is': '\u0646\u0633\u0628\u0629 \u0639\u0628\u0621 \u0627\u0644\u062f\u064a\u0648\u0646 \u0644\u062f\u064a\u0643',
      '- comfortably below the 50% Central Bank cap. Banks see this as a healthy level, and you still have':
        '\u060c \u0648\u0647\u064a \u0623\u0642\u0644 \u0628\u0641\u0627\u0631\u0642 \u0645\u0631\u064a\u062d \u0645\u0646 \u0633\u0642\u0641 50% \u0627\u0644\u0630\u064a \u062d\u062f\u062f\u0647 \u0627\u0644\u0645\u0635\u0631\u0641 \u0627\u0644\u0645\u0631\u0643\u0632\u064a. \u062a\u0639\u062f\u0651\u0647\u0627 \u0627\u0644\u0628\u0646\u0648\u0643 \u0645\u0633\u062a\u0648\u0649 \u0635\u062d\u064a\u064b\u0627\u060c \u0648\u0645\u0627 \u0632\u0627\u0644 \u0644\u062f\u064a\u0643 \u0647\u0627\u0645\u0634 \u0627\u0642\u062a\u0631\u0627\u0636 \u0642\u062f\u0631\u0647',
      'of borrowing room.': '.',
      '- under the 50% Central Bank cap, but getting close. You have':
        '\u060c \u0648\u0647\u064a \u062f\u0648\u0646 \u0633\u0642\u0641 50% \u0627\u0644\u0630\u064a \u062d\u062f\u062f\u0647 \u0627\u0644\u0645\u0635\u0631\u0641 \u0627\u0644\u0645\u0631\u0643\u0632\u064a \u0644\u0643\u0646\u0647\u0627 \u062a\u0642\u062a\u0631\u0628 \u0645\u0646\u0647. \u064a\u062a\u0628\u0642\u0649 \u0644\u0643',
      'of room left before new credit is off the table.': '\u0642\u0628\u0644 \u0623\u0646 \u064a\u062a\u0639\u0630\u0631 \u0627\u0644\u062d\u0635\u0648\u0644 \u0639\u0644\u0649 \u0627\u0626\u062a\u0645\u0627\u0646 \u062c\u062f\u064a\u062f.',
      '- above the 50% cap set by the UAE Central Bank. Banks cannot approve new credit at this level - see the FAQ below for ways to bring it down.':
        '\u060c \u0648\u0647\u064a \u0623\u0639\u0644\u0649 \u0645\u0646 \u0633\u0642\u0641 50% \u0627\u0644\u0630\u064a \u062d\u062f\u062f\u0647 \u0645\u0635\u0631\u0641 \u0627\u0644\u0625\u0645\u0627\u0631\u0627\u062a \u0627\u0644\u0645\u0631\u0643\u0632\u064a. \u0644\u0627 \u064a\u0645\u0643\u0646 \u0644\u0644\u0628\u0646\u0648\u0643 \u0627\u0644\u0645\u0648\u0627\u0641\u0642\u0629 \u0639\u0644\u0649 \u0627\u0626\u062a\u0645\u0627\u0646 \u062c\u062f\u064a\u062f \u0639\u0646\u062f \u0647\u0630\u0627 \u0627\u0644\u0645\u0633\u062a\u0648\u0649. \u0631\u0627\u062c\u0639 \u0627\u0644\u0623\u0633\u0626\u0644\u0629 \u0627\u0644\u0634\u0627\u0626\u0639\u0629 \u0623\u062f\u0646\u0627\u0647 \u0644\u0645\u0639\u0631\u0641\u0629 \u0637\u0631\u0642 \u062e\u0641\u0636\u0647\u0627.'
    },
    'car-loan-calculator-uae': {
      'Loan payment': '\u0642\u0633\u0637 \u0627\u0644\u0642\u0631\u0636',
      'Fuel': '\u0627\u0644\u0648\u0642\u0648\u062f',
      'Insurance': '\u0627\u0644\u062a\u0623\u0645\u064a\u0646',
      'Salik & parking': '\u0633\u0627\u0644\u0643 \u0648\u0645\u0648\u0627\u0642\u0641 \u0627\u0644\u0633\u064a\u0627\u0631\u0627\u062a',
      'Maintenance': '\u0627\u0644\u0635\u064a\u0627\u0646\u0629'
    },
    'personal-loan-calculator-uae': {
      'Typical advertised flat rate: ~5.5% (roughly 10% APR). Use the rate from your quote.':
        '\u0627\u0644\u0641\u0627\u0626\u062f\u0629 \u0627\u0644\u062b\u0627\u0628\u062a\u0629 \u0627\u0644\u0645\u0639\u0644\u0646\u0629 \u0627\u0644\u0645\u0639\u062a\u0627\u062f\u0629: \u0646\u062d\u0648 5.5% (\u0645\u0627 \u064a\u0639\u0627\u062f\u0644 \u062a\u0642\u0631\u064a\u0628\u064b\u0627 10% APR). \u0627\u0633\u062a\u062e\u062f\u0645 \u0627\u0644\u0645\u0639\u062f\u0644 \u0627\u0644\u0648\u0627\u0631\u062f \u0641\u064a \u0639\u0631\u0636\u0643.',
      'Typical APR: ~10%. This is the rate on the reducing balance - the true comparable cost.':
        '\u0645\u0639\u062f\u0644 APR \u0627\u0644\u0645\u0639\u062a\u0627\u062f: \u0646\u062d\u0648 10%. \u0647\u0630\u0627 \u0647\u0648 \u0627\u0644\u0645\u0639\u062f\u0644 \u0639\u0644\u0649 \u0627\u0644\u0631\u0635\u064a\u062f \u0627\u0644\u0645\u062a\u0646\u0627\u0642\u0635\u060c \u0623\u064a \u0627\u0644\u062a\u0643\u0644\u0641\u0629 \u0627\u0644\u062d\u0642\u064a\u0642\u064a\u0629 \u0627\u0644\u0642\u0627\u0628\u0644\u0629 \u0644\u0644\u0645\u0642\u0627\u0631\u0646\u0629.'
    },
    'mortgage-calculator-uae': {
      'Most UAE mortgages are EIBOR 3M + a bank margin (about 1.5-2%), often fixed for the first 1-5 years. Around 4-5% APR is typical - use your quoted rate if you have one.':
        '\u062a\u064f\u0633\u0639\u064e\u0651\u0631 \u0645\u0639\u0638\u0645 \u0627\u0644\u062a\u0645\u0648\u064a\u0644\u0627\u062a \u0627\u0644\u0639\u0642\u0627\u0631\u064a\u0629 \u0641\u064a \u0627\u0644\u0625\u0645\u0627\u0631\u0627\u062a \u0639\u0644\u0649 \u0623\u0633\u0627\u0633 \u0625\u064a\u0628\u0648\u0631 3 \u0623\u0634\u0647\u0631 \u0632\u0627\u0626\u062f \u0647\u0627\u0645\u0634 \u0627\u0644\u0628\u0646\u0643 (\u0646\u062d\u0648 1.5-2%)\u060c \u0648\u063a\u0627\u0644\u0628\u064b\u0627 \u0628\u0645\u0639\u062f\u0644 \u062b\u0627\u0628\u062a \u0641\u064a \u0623\u0648\u0644 \u0633\u0646\u0629 \u0625\u0644\u0649 5 \u0633\u0646\u0648\u0627\u062a. \u0627\u0644\u0645\u0639\u062a\u0627\u062f \u0646\u062d\u0648 4-5% APR. \u0627\u0633\u062a\u062e\u062f\u0645 \u0627\u0644\u0645\u0639\u062f\u0644 \u0627\u0644\u0648\u0627\u0631\u062f \u0641\u064a \u0639\u0631\u0636\u0643 \u0625\u0646 \u0648\u064f\u062c\u062f.',
      'This rate looks unusually high for a UAE mortgage - double-check your quote.':
        '\u064a\u0628\u062f\u0648 \u0647\u0630\u0627 \u0627\u0644\u0645\u0639\u062f\u0644 \u0645\u0631\u062a\u0641\u0639\u064b\u0627 \u0639\u0644\u0649 \u063a\u064a\u0631 \u0627\u0644\u0639\u0627\u062f\u0629 \u0644\u062a\u0645\u0648\u064a\u0644 \u0639\u0642\u0627\u0631\u064a \u0641\u064a \u0627\u0644\u0625\u0645\u0627\u0631\u0627\u062a. \u0631\u0627\u062c\u0639 \u0639\u0631\u0636\u0643 \u0645\u0631\u0629 \u0623\u062e\u0631\u0649.',
      'DLD transfer fee (4%)': '\u0631\u0633\u0648\u0645 \u0646\u0642\u0644 \u0627\u0644\u0645\u0644\u0643\u064a\u0629 \u0644\u062f\u0627\u0626\u0631\u0629 \u0627\u0644\u0623\u0631\u0627\u0636\u064a \u0648\u0627\u0644\u0623\u0645\u0644\u0627\u0643 (4%)',
      'Agency + 5% VAT': '\u0639\u0645\u0648\u0644\u0629 \u0627\u0644\u0648\u0643\u0627\u0644\u0629 + 5% \u0636\u0631\u064a\u0628\u0629 \u0627\u0644\u0642\u064a\u0645\u0629 \u0627\u0644\u0645\u0636\u0627\u0641\u0629',
      'Mortgage registration (0.25%)': '\u0631\u0633\u0648\u0645 \u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u0631\u0647\u0646 (0.25%)',
      'Valuation': '\u0631\u0633\u0648\u0645 \u0627\u0644\u062a\u0642\u064a\u064a\u0645',
      'Bank fee': '\u0631\u0633\u0648\u0645 \u062a\u0631\u062a\u064a\u0628 \u0627\u0644\u0628\u0646\u0643'
    },
    'petrol-prices-uae': {
      'Diesel': '\u062f\u064a\u0632\u0644',
      'Official pump price by month (AED/L)': '\u0627\u0644\u0633\u0639\u0631 \u0627\u0644\u0631\u0633\u0645\u064a \u0641\u064a \u0627\u0644\u0645\u0636\u062e\u0629 \u062d\u0633\u0628 \u0627\u0644\u0634\u0647\u0631 (\u062f\u0631\u0647\u0645/\u0644\u062a\u0631)',
      'Enter your tank size to see the cost of a full tank.': '\u0623\u062f\u062e\u0644 \u0633\u0639\u0629 \u0627\u0644\u062e\u0632\u0627\u0646 \u0644\u0645\u0639\u0631\u0641\u0629 \u062a\u0643\u0644\u0641\u0629 \u062a\u0639\u0628\u0626\u062a\u0647 \u0628\u0627\u0644\u0643\u0627\u0645\u0644.',
      'Enter your monthly driving and consumption to see your fuel budget.':
        '\u0623\u062f\u062e\u0644 \u0627\u0644\u0645\u0633\u0627\u0641\u0629 \u0627\u0644\u0634\u0647\u0631\u064a\u0629 \u0648\u0645\u0639\u062f\u0651\u0644 \u0627\u0644\u0627\u0633\u062a\u0647\u0644\u0627\u0643 \u0644\u0645\u0639\u0631\u0641\u0629 \u0645\u064a\u0632\u0627\u0646\u064a\u0629 \u0627\u0644\u0648\u0642\u0648\u062f.'
    },
    'eibor-rate-today': {
      'EIBOR today (updated every UAE business day)': '\u0625\u064a\u0628\u0648\u0631 \u0627\u0644\u064a\u0648\u0645 (\u064a\u064f\u062d\u062f\u064e\u0651\u062b \u0643\u0644 \u064a\u0648\u0645 \u0639\u0645\u0644 \u0641\u064a \u0627\u0644\u0625\u0645\u0627\u0631\u0627\u062a)',
      'EIBOR 3 months - the UAE mortgage benchmark': '\u0625\u064a\u0628\u0648\u0631 3 \u0623\u0634\u0647\u0631: \u0627\u0644\u0645\u0631\u062c\u0639 \u0627\u0644\u0623\u0633\u0627\u0633\u064a \u0644\u0644\u062a\u0645\u0648\u064a\u0644 \u0627\u0644\u0639\u0642\u0627\u0631\u064a \u0641\u064a \u0627\u0644\u0625\u0645\u0627\u0631\u0627\u062a',
      'Official Central Bank of the UAE fixings. Latest fixing:': '\u0627\u0644\u062a\u062b\u0628\u064a\u062a\u0627\u062a \u0627\u0644\u0631\u0633\u0645\u064a\u0629 \u0644\u0645\u0635\u0631\u0641 \u0627\u0644\u0625\u0645\u0627\u0631\u0627\u062a \u0627\u0644\u0645\u0631\u0643\u0632\u064a. \u0622\u062e\u0631 \u062a\u062b\u0628\u064a\u062a:',
      '\u00b7 new fixings are published every UAE business day (Mon\u2013Fri) around 12:15 UAE time; the Friday fixing holds over the weekend.':
        '\u00b7 \u062a\u064f\u0646\u0634\u0631 \u0627\u0644\u062a\u062b\u0628\u064a\u062a\u0627\u062a \u0627\u0644\u062c\u062f\u064a\u062f\u0629 \u0643\u0644 \u064a\u0648\u0645 \u0639\u0645\u0644 \u0641\u064a \u0627\u0644\u0625\u0645\u0627\u0631\u0627\u062a (\u0645\u0646 \u0627\u0644\u0627\u062b\u0646\u064a\u0646 \u0625\u0644\u0649 \u0627\u0644\u062c\u0645\u0639\u0629) \u0646\u062d\u0648 \u0627\u0644\u0633\u0627\u0639\u0629 12:15 \u0628\u062a\u0648\u0642\u064a\u062a \u0627\u0644\u0625\u0645\u0627\u0631\u0627\u062a\u060c \u0648\u064a\u0628\u0642\u0649 \u062a\u062b\u0628\u064a\u062a \u0627\u0644\u062c\u0645\u0639\u0629 \u0633\u0627\u0631\u064a\u064b\u0627 \u062e\u0644\u0627\u0644 \u0639\u0637\u0644\u0629 \u0646\u0647\u0627\u064a\u0629 \u0627\u0644\u0623\u0633\u0628\u0648\u0639.',
      'All tenors': '\u062c\u0645\u064a\u0639 \u0627\u0644\u0622\u062c\u0627\u0644',
      'EIBOR rates today': '\u0623\u0633\u0639\u0627\u0631 \u0625\u064a\u0628\u0648\u0631 \u0627\u0644\u064a\u0648\u0645',
      'Tenor': '\u0627\u0644\u0623\u062c\u0644',
      'Today': '\u0627\u0644\u064a\u0648\u0645',
      'Previous day': '\u0627\u0644\u064a\u0648\u0645 \u0627\u0644\u0633\u0627\u0628\u0642',
      'Change': '\u0627\u0644\u062a\u063a\u064a\u0651\u0631',
      'Overnight': '\u0644\u064a\u0644\u0629 \u0648\u0627\u062d\u062f\u0629',
      '1 week': '\u0623\u0633\u0628\u0648\u0639',
      '1 month': '\u0634\u0647\u0631',
      '3 months': '3 \u0623\u0634\u0647\u0631',
      '6 months': '6 \u0623\u0634\u0647\u0631',
      '12 months': '12 \u0634\u0647\u0631\u064b\u0627',
      'Changes are in percentage points (p.p.) versus the previous business day. A rise in EIBOR makes variable-rate borrowing more expensive; a fall makes it cheaper. Most UAE mortgages track the 3 month tenor (highlighted).':
        '\u0627\u0644\u062a\u063a\u064a\u0651\u0631\u0627\u062a \u0628\u0627\u0644\u0646\u0642\u0627\u0637 \u0627\u0644\u0645\u0626\u0648\u064a\u0629 \u0645\u0642\u0627\u0631\u0646\u0629\u064b \u0628\u064a\u0648\u0645 \u0627\u0644\u0639\u0645\u0644 \u0627\u0644\u0633\u0627\u0628\u0642. \u0627\u0631\u062a\u0641\u0627\u0639 \u0625\u064a\u0628\u0648\u0631 \u064a\u0632\u064a\u062f \u062a\u0643\u0644\u0641\u0629 \u0627\u0644\u0627\u0642\u062a\u0631\u0627\u0636 \u0628\u0641\u0627\u0626\u062f\u0629 \u0645\u062a\u063a\u064a\u0631\u0629\u060c \u0648\u0627\u0646\u062e\u0641\u0627\u0636\u0647 \u064a\u062e\u0641\u0651\u0636\u0647\u0627. \u0645\u0639\u0638\u0645 \u0627\u0644\u062a\u0645\u0648\u064a\u0644\u0627\u062a \u0627\u0644\u0639\u0642\u0627\u0631\u064a\u0629 \u0641\u064a \u0627\u0644\u0625\u0645\u0627\u0631\u0627\u062a \u0645\u0631\u062a\u0628\u0637\u0629 \u0628\u0623\u062c\u0644 3 \u0623\u0634\u0647\u0631 (\u0627\u0644\u0645\u0638\u0644\u064e\u0651\u0644).',
      'Chart': '\u0627\u0644\u0631\u0633\u0645 \u0627\u0644\u0628\u064a\u0627\u0646\u064a',
      'EIBOR trend - 1M, 3M, 6M and 12M': '\u0627\u062a\u062c\u0627\u0647 \u0625\u064a\u0628\u0648\u0631: \u0634\u0647\u0631 \u06483 \u0623\u0634\u0647\u0631 \u06486 \u0623\u0634\u0647\u0631 \u064812 \u0634\u0647\u0631\u064b\u0627',
      'Daily': '\u064a\u0648\u0645\u064a',
      'Hover the chart to see the values on each date. "Daily" shows the recent official fixings; "1 year" shows monthly averages.':
        '\u0645\u0631\u0651\u0631 \u0627\u0644\u0645\u0624\u0634\u0631 \u0639\u0644\u0649 \u0627\u0644\u0631\u0633\u0645 \u0627\u0644\u0628\u064a\u0627\u0646\u064a \u0644\u0639\u0631\u0636 \u0627\u0644\u0642\u064a\u0645 \u0641\u064a \u0643\u0644 \u062a\u0627\u0631\u064a\u062e. \u064a\u0639\u0631\u0636 \u00ab\u064a\u0648\u0645\u064a\u00bb \u0623\u062d\u062f\u062b \u0627\u0644\u062a\u062b\u0628\u064a\u062a\u0627\u062a \u0627\u0644\u0631\u0633\u0645\u064a\u0629\u060c \u0648\u064a\u0639\u0631\u0636 \u00ab\u0633\u0646\u0629 \u0648\u0627\u062d\u062f\u0629\u00bb \u0627\u0644\u0645\u062a\u0648\u0633\u0637\u0627\u062a \u0627\u0644\u0634\u0647\u0631\u064a\u0629.',
      'Daily history': '\u0627\u0644\u0633\u062c\u0644 \u0627\u0644\u064a\u0648\u0645\u064a',
      'Date': '\u0627\u0644\u062a\u0627\u0631\u064a\u062e',
      'Show more days': '\u0639\u0631\u0636 \u0623\u064a\u0627\u0645 \u0623\u0643\u062b\u0631',
      'Show fewer days': '\u0639\u0631\u0636 \u0623\u064a\u0627\u0645 \u0623\u0642\u0644',
      'Simulator': '\u0627\u0644\u0645\u062d\u0627\u0643\u064a',
      'How EIBOR moves your mortgage payment': '\u0643\u064a\u0641 \u064a\u063a\u064a\u0651\u0631 \u0625\u064a\u0628\u0648\u0631 \u0642\u0633\u0637 \u062a\u0645\u0648\u064a\u0644\u0643 \u0627\u0644\u0639\u0642\u0627\u0631\u064a',
      'Enter your outstanding balance, the remaining term and your bank margin. We apply today\'s EIBOR for the tenor you pick. It is an estimate - your bank rounds and may apply other conditions.':
        '\u0623\u062f\u062e\u0644 \u0627\u0644\u0631\u0635\u064a\u062f \u0627\u0644\u0645\u062a\u0628\u0642\u064a \u0648\u0627\u0644\u0645\u062f\u0629 \u0627\u0644\u0645\u062a\u0628\u0642\u064a\u0629 \u0648\u0647\u0627\u0645\u0634 \u0628\u0646\u0643\u0643. \u0646\u0637\u0628\u0651\u0642 \u0625\u064a\u0628\u0648\u0631 \u0627\u0644\u064a\u0648\u0645 \u0644\u0644\u0623\u062c\u0644 \u0627\u0644\u0630\u064a \u062a\u062e\u062a\u0627\u0631\u0647. \u0647\u0630\u0627 \u062a\u0642\u062f\u064a\u0631: \u0628\u0646\u0643\u0643 \u064a\u0642\u0631\u0651\u0628 \u0627\u0644\u0623\u0631\u0642\u0627\u0645 \u0648\u0642\u062f \u064a\u0637\u0628\u0651\u0642 \u0634\u0631\u0648\u0637\u064b\u0627 \u0623\u062e\u0631\u0649.',
      'Outstanding balance (AED)': '\u0627\u0644\u0631\u0635\u064a\u062f \u0627\u0644\u0645\u062a\u0628\u0642\u064a (\u062f\u0631\u0647\u0645)',
      'Remaining term (years)': '\u0627\u0644\u0645\u062f\u0629 \u0627\u0644\u0645\u062a\u0628\u0642\u064a\u0629 (\u0633\u0646\u0648\u0627\u062a)',
      'Bank margin (%)': '\u0647\u0627\u0645\u0634 \u0627\u0644\u0628\u0646\u0643 (%)',
      'EIBOR tenor (how often your rate resets)': '\u0623\u062c\u0644 \u0625\u064a\u0628\u0648\u0631 (\u0648\u062a\u064a\u0631\u0629 \u0625\u0639\u0627\u062f\u0629 \u062a\u062b\u0628\u064a\u062a \u0645\u0639\u062f\u0644\u0643)',
      'EIBOR': '\u0625\u064a\u0628\u0648\u0631',
      '+ Bank margin': '+ \u0647\u0627\u0645\u0634 \u0627\u0644\u0628\u0646\u0643',
      '= Your rate': '= \u0645\u0639\u062f\u0644\u0643',
      'Estimated monthly payment': '\u0627\u0644\u0642\u0633\u0637 \u0627\u0644\u0634\u0647\u0631\u064a \u0627\u0644\u062a\u0642\u062f\u064a\u0631\u064a',
      'If EIBOR rises': '\u0625\u0630\u0627 \u0627\u0631\u062a\u0641\u0639 \u0625\u064a\u0628\u0648\u0631',
      ', your payment goes up by about': '\u060c \u064a\u0631\u062a\u0641\u0639 \u0642\u0633\u0637\u0643 \u0628\u0646\u062d\u0648',
      'per month.': '\u0634\u0647\u0631\u064a\u064b\u0627.',
      'Indicative simulation (constant installment / reducing balance). It excludes insurance, fees and bank rounding and is not financial advice. Run the full numbers in our':
        '\u0645\u062d\u0627\u0643\u0627\u0629 \u0627\u0633\u062a\u0631\u0634\u0627\u062f\u064a\u0629 (\u0642\u0633\u0637 \u062b\u0627\u0628\u062a / \u0631\u0635\u064a\u062f \u0645\u062a\u0646\u0627\u0642\u0635). \u0644\u0627 \u062a\u0634\u0645\u0644 \u0627\u0644\u062a\u0623\u0645\u064a\u0646 \u0648\u0627\u0644\u0631\u0633\u0648\u0645 \u0648\u062a\u0642\u0631\u064a\u0628 \u0627\u0644\u0628\u0646\u0643\u060c \u0648\u0644\u064a\u0633\u062a \u0646\u0635\u064a\u062d\u0629 \u0645\u0627\u0644\u064a\u0629. \u0627\u062d\u0633\u0628 \u0627\u0644\u0623\u0631\u0642\u0627\u0645 \u0643\u0627\u0645\u0644\u0629 \u0641\u064a',
      'mortgage calculator': '\u062d\u0627\u0633\u0628\u0629 \u0627\u0644\u062a\u0645\u0648\u064a\u0644 \u0627\u0644\u0639\u0642\u0627\u0631\u064a',
      'or the': '\u0623\u0648 \u0641\u064a',
      'personal loan calculator': '\u062d\u0627\u0633\u0628\u0629 \u0627\u0644\u0642\u0631\u0636 \u0627\u0644\u0634\u062e\u0635\u064a',
      'Could not load the EIBOR data. Please try again in a moment.': '\u062a\u0639\u0630\u0651\u0631 \u062a\u062d\u0645\u064a\u0644 \u0628\u064a\u0627\u0646\u0627\u062a \u0625\u064a\u0628\u0648\u0631. \u064a\u064f\u0631\u062c\u0649 \u0627\u0644\u0645\u062d\u0627\u0648\u0644\u0629 \u0628\u0639\u062f \u0642\u0644\u064a\u0644.'
    }
  };
  var PX = XP[PAGE] || {};

  /* ---------- fragmentos de frases, validos so dentro de um bloco ---------- */
  var SHARED_LOAN = {
    'over': '\u0639\u0644\u0649 \u0645\u062f\u0649',
    'at': '\u0628\u0645\u0639\u062f\u0644',
    ', you finance': '\u060c \u0641\u0633\u062a\u0645\u0648\u0651\u0644',
    '. Monthly payment:': '. \u0627\u0644\u0642\u0633\u0637 \u0627\u0644\u0634\u0647\u0631\u064a:',
    '. In total you will pay': '. \u0633\u062a\u062f\u0641\u0639 \u0625\u062c\u0645\u0627\u0644\u064b\u0627',
    ', of which': '\u060c \u0645\u0646\u0647\u0627'
  };
  function mix(a, b) { var o = {}, k; for (k in a) if (has(a, k)) o[k] = a[k]; for (k in b) if (has(b, k)) o[k] = b[k]; return o; }
  var RX_INT = new RegExp('^(' + CUR + '\\s?' + N + ') is interest$');
  var RX_INTCH = new RegExp('^(' + CUR + '\\s?' + N + ') is interest and charges$');
  var RX_UPF = new RegExp('^(' + CUR + '\\s?' + N + ') in upfront costs$');
  var RX_LESS = new RegExp('^' + CUR + '\\s?(' + N + ') (less|more)$');
  function lessMore(k) { return (k[2] === 'less' ? '\u0623\u0642\u0644 \u0628\u0640 ' : '\u0623\u0643\u062b\u0631 \u0628\u0640 ') + k[1] + ' \u062f\u0631\u0647\u0645'; }
  var FUEL = { 'Diesel': '\u0627\u0644\u062f\u064a\u0632\u0644' };
  var EN_MONTH = { January: '\u064a\u0646\u0627\u064a\u0631', February: '\u0641\u0628\u0631\u0627\u064a\u0631', March: '\u0645\u0627\u0631\u0633', April: '\u0623\u0628\u0631\u064a\u0644', May: '\u0645\u0627\u064a\u0648', June: '\u064a\u0648\u0646\u064a\u0648', July: '\u064a\u0648\u0644\u064a\u0648', August: '\u0623\u063a\u0633\u0637\u0633', September: '\u0633\u0628\u062a\u0645\u0628\u0631', October: '\u0623\u0643\u062a\u0648\u0628\u0631', November: '\u0646\u0648\u0641\u0645\u0628\u0631', December: '\u062f\u064a\u0633\u0645\u0628\u0631' };
  function note(s) {
    var k = s.match(/^Announced: (Super 98|Special 95|E-Plus 91|Diesel) will be AED ([0-9.]+) \((down|up) (\d+) fils?\) from (\d{1,2}) ([A-Za-z]+) (\d{4})\.$/);
    if (!k || !has(EN_MONTH, k[6])) return s;
    return '\u0623\u064f\u0639\u0644\u0646: \u0633\u064a\u0635\u0628\u062d \u0633\u0639\u0631 ' + (FUEL[k[1]] || k[1]) + ' \u0639\u0646\u062f ' + k[2] + ' \u062f\u0631\u0647\u0645 (' + (k[3] === 'down' ? '\u0628\u0627\u0646\u062e\u0641\u0627\u0636 ' : '\u0628\u0627\u0631\u062a\u0641\u0627\u0639 ') + fils(k[4]) + ') \u0627\u0639\u062a\u0628\u0627\u0631\u064b\u0627 \u0645\u0646 ' + k[5] + ' ' + EN_MONTH[k[6]] + ' ' + k[7] + '.';
  }

  var S = {
    res: {
      x: {
        'If you start with an': '\u0625\u0630\u0627 \u0628\u062f\u0623\u062a',
        'and invest': '\u0648\u0627\u0633\u062a\u062b\u0645\u0631\u062a',
        'per month at an': '\u0634\u0647\u0631\u064a\u064b\u0627',
        'for': '\u0644\u0645\u062f\u0629',
        ', you will reach a': '\u060c \u0641\u0633\u062a\u0635\u0644 \u0625\u0644\u0649',
        '. This amount consists of': '. \u064a\u062a\u0643\u0648\u0646 \u0647\u0630\u0627 \u0627\u0644\u0645\u0628\u0644\u063a \u0645\u0646',
        'and': '\u0648'
      },
      r: [
        [/^initial investment of (.+)$/, function (k) { return '\u0628\u0627\u0633\u062a\u062b\u0645\u0627\u0631 \u0623\u0648\u0644\u064a \u0642\u062f\u0631\u0647 ' + money(k[1]); }],
        [/^annual rate of ([0-9.,]+%)$/, function (k) { return '\u0628\u0645\u0639\u062f\u0644 \u0633\u0646\u0648\u064a \u0642\u062f\u0631\u0647 ' + k[1]; }],
        [/^final capital of (.+)$/, function (k) { return '\u0631\u0635\u064a\u062f \u0646\u0647\u0627\u0626\u064a \u0642\u062f\u0631\u0647 ' + money(k[1]); }],
        [/^(.+) in investments$/, function (k) { return money(k[1]) + ' \u0645\u0646 \u0625\u062c\u0645\u0627\u0644\u064a \u0627\u0644\u0627\u0633\u062a\u062b\u0645\u0627\u0631\u0627\u062a'; }],
        [/^(.+) in accumulated interest$/, function (k) { return money(k[1]) + (PAGE === 'sp500-calculator' ? ' \u0645\u0646 \u0625\u062c\u0645\u0627\u0644\u064a \u0639\u0648\u0627\u0626\u062f \u0627\u0644\u0627\u0633\u062a\u062b\u0645\u0627\u0631' : ' \u0645\u0646 \u0627\u0644\u0641\u0648\u0627\u0626\u062f \u0627\u0644\u0645\u062a\u0631\u0627\u0643\u0645\u0629'); }]
      ]
    },
    fd: {
      x: {
        'If you place': '\u0625\u0630\u0627 \u0623\u0648\u062f\u0639\u062a',
        'in a fixed deposit for': '\u0641\u064a \u0648\u062f\u064a\u0639\u0629 \u062b\u0627\u0628\u062a\u0629 \u0644\u0645\u062f\u0629',
        'at': '\u0628\u0645\u0639\u062f\u0644',
        'with interest paid at maturity, you earn': '\u0645\u0639 \u062f\u0641\u0639 \u0627\u0644\u0641\u0627\u0626\u062f\u0629 \u0639\u0646\u062f \u0627\u0644\u0627\u0633\u062a\u062d\u0642\u0627\u0642\u060c \u0641\u0633\u062a\u0643\u0633\u0628',
        'with interest reinvested, you earn': '\u0645\u0639 \u0625\u0639\u0627\u062f\u0629 \u0627\u0633\u062a\u062b\u0645\u0627\u0631 \u0627\u0644\u0641\u0627\u0626\u062f\u0629\u060c \u0641\u0633\u062a\u0643\u0633\u0628',
        'in interest and receive': '\u0645\u0646 \u0627\u0644\u0641\u0648\u0627\u0626\u062f \u0648\u062a\u0633\u062a\u0644\u0645',
        'at the end of the term.': '\u0641\u064a \u0646\u0647\u0627\u064a\u0629 \u0627\u0644\u0645\u062f\u0629.'
      },
      r: []
    },
    dbrd: {
      x: {
        'With a monthly income of': '\u0628\u062f\u062e\u0644 \u0634\u0647\u0631\u064a \u0642\u062f\u0631\u0647',
        'and counted commitments of': '\u0648\u0627\u0644\u062a\u0632\u0627\u0645\u0627\u062a \u0645\u062d\u062a\u0633\u0628\u0629 \u0642\u062f\u0631\u0647\u0627',
        '(of which': '(\u0645\u0646\u0647\u0627',
        'for credit cards at 5% of the limit and': '\u0644\u0644\u0628\u0637\u0627\u0642\u0627\u062a \u0627\u0644\u0627\u0626\u062a\u0645\u0627\u0646\u064a\u0629 \u0628\u0646\u0633\u0628\u0629 5% \u0645\u0646 \u0627\u0644\u062d\u062f \u0648',
        'for credit cards at 5% of the limit), your debt burden ratio is': '\u0644\u0644\u0628\u0637\u0627\u0642\u0627\u062a \u0627\u0644\u0627\u0626\u062a\u0645\u0627\u0646\u064a\u0629 \u0628\u0646\u0633\u0628\u0629 5% \u0645\u0646 \u0627\u0644\u062d\u062f)\u060c \u062a\u0628\u0644\u063a \u0646\u0633\u0628\u0629 \u0639\u0628\u0621 \u0627\u0644\u062f\u064a\u0648\u0646 \u0644\u062f\u064a\u0643',
        'for the new payment you are considering), your debt burden ratio is': '\u0644\u0644\u0642\u0633\u0637 \u0627\u0644\u062c\u062f\u064a\u062f \u0627\u0644\u0630\u064a \u062a\u0641\u0643\u0631 \u0641\u064a\u0647)\u060c \u062a\u0628\u0644\u063a \u0646\u0633\u0628\u0629 \u0639\u0628\u0621 \u0627\u0644\u062f\u064a\u0648\u0646 \u0644\u062f\u064a\u0643',
        ', your debt burden ratio is': '\u060c \u062a\u0628\u0644\u063a \u0646\u0633\u0628\u0629 \u0639\u0628\u0621 \u0627\u0644\u062f\u064a\u0648\u0646 \u0644\u062f\u064a\u0643',
        '. You can still add up to': '. \u0645\u0627 \u0632\u0627\u0644 \u0628\u0625\u0645\u0643\u0627\u0646\u0643 \u0625\u0636\u0627\u0641\u0629 \u0645\u0627 \u064a\u0635\u0644 \u0625\u0644\u0649',
        'in new payments before reaching the 50% cap.': '\u0645\u0646 \u0627\u0644\u0623\u0642\u0633\u0627\u0637 \u0627\u0644\u062c\u062f\u064a\u062f\u0629 \u0642\u0628\u0644 \u0628\u0644\u0648\u063a \u0633\u0642\u0641 50%.'
      },
      r: []
    },
    card: {
      x: mix(SHARED_LOAN, {
        'If you buy a': '\u0625\u0630\u0627 \u0627\u0634\u062a\u0631\u064a\u062a \u0633\u064a\u0627\u0631\u0629 \u0628\u0633\u0639\u0631',
        'car with a down payment of': '\u0628\u062f\u0641\u0639\u0629 \u0623\u0648\u0644\u0649 \u0642\u062f\u0631\u0647\u0627',
        'car, you finance': '\u060c \u0641\u0633\u062a\u0645\u0648\u0651\u0644',
        'at an': ''
      }),
      r: [
        [/^APR of ([0-9.]+%)$/, function (k) { return '\u0628\u0645\u0639\u062f\u0644 \u0641\u0627\u0626\u062f\u0629 \u0633\u0646\u0648\u064a (APR) \u0642\u062f\u0631\u0647 ' + k[1]; }],
        [RX_INTCH, function (k) { return money(k[1]) + ' \u0641\u0648\u0627\u0626\u062f \u0648\u0631\u0633\u0648\u0645'; }]
      ]
    },
    pld: {
      x: mix(SHARED_LOAN, {
        'If you borrow': '\u0625\u0630\u0627 \u0627\u0642\u062a\u0631\u0636\u062a',
        '(equivalent to': '(\u0645\u0627 \u064a\u0639\u0627\u062f\u0644',
        '), your monthly payment is': ')\u060c \u0641\u0633\u064a\u0643\u0648\u0646 \u0642\u0633\u0637\u0643 \u0627\u0644\u0634\u0647\u0631\u064a',
        ', your monthly payment is': '\u060c \u0641\u0633\u064a\u0643\u0648\u0646 \u0642\u0633\u0637\u0643 \u0627\u0644\u0634\u0647\u0631\u064a'
      }),
      r: [
        [/^([0-9.]+%) flat$/, function (k) { return k[1] + ' \u0641\u0627\u0626\u062f\u0629 \u062b\u0627\u0628\u062a\u0629'; }],
        [RX_INT, function (k) { return money(k[1]) + ' \u0641\u0648\u0627\u0626\u062f'; }]
      ]
    },
    mgd: {
      x: mix(SHARED_LOAN, {
        'If you buy a': '\u0625\u0630\u0627 \u0627\u0634\u062a\u0631\u064a\u062a \u0645\u0646\u0632\u0644\u064b\u0627 \u0628\u0633\u0639\u0631',
        'home with a down payment of': '\u0628\u062f\u0641\u0639\u0629 \u0623\u0648\u0644\u0649 \u0642\u062f\u0631\u0647\u0627',
        ', plus about': '\u060c \u0625\u0636\u0627\u0641\u0629\u064b \u0625\u0644\u0649 \u0646\u062d\u0648'
      }),
      r: [
        [RX_INT, function (k) { return money(k[1]) + ' \u0641\u0648\u0627\u0626\u062f'; }],
        [RX_UPF, function (k) { return money(k[1]) + ' \u062a\u0643\u0627\u0644\u064a\u0641 \u0645\u0633\u0628\u0642\u0629'; }]
      ]
    },
    pfh: {
      x: {
        'For': '\u0641\u064a',
        ', the Fuel Price Committee cut pump prices by around': '\u060c \u062e\u0641\u0651\u0636\u062a \u0644\u062c\u0646\u0629 \u062a\u0633\u0639\u064a\u0631 \u0627\u0644\u0648\u0642\u0648\u062f \u0623\u0633\u0639\u0627\u0631 \u0627\u0644\u0645\u0636\u062e\u0627\u062a \u0628\u0646\u062d\u0648',
        ', the Fuel Price Committee raised pump prices by around': '\u060c \u0631\u0641\u0639\u062a \u0644\u062c\u0646\u0629 \u062a\u0633\u0639\u064a\u0631 \u0627\u0644\u0648\u0642\u0648\u062f \u0623\u0633\u0639\u0627\u0631 \u0627\u0644\u0645\u0636\u062e\u0627\u062a \u0628\u0646\u062d\u0648'
      },
      r: [
        [/^(\d+) fils? per litre$/, function (k) { return fils(k[1]) + ' \u0644\u0644\u062a\u0631'; }],
        [/^\(Special 95\) versus (.+?)\. Prices stay fixed until the next monthly announcement\.$/, function (k) { return '(Special 95) \u0645\u0642\u0627\u0631\u0646\u0629\u064b \u0628\u0634\u0647\u0631 ' + k[1] + '. \u062a\u0628\u0642\u0649 \u0627\u0644\u0623\u0633\u0639\u0627\u0631 \u062b\u0627\u0628\u062a\u0629 \u062d\u062a\u0649 \u0627\u0644\u0625\u0639\u0644\u0627\u0646 \u0627\u0644\u0634\u0647\u0631\u064a \u0627\u0644\u062a\u0627\u0644\u064a.'; }],
        [/^, the Fuel Price Committee kept pump prices broadly unchanged versus (.+?)\. Prices stay fixed until the next monthly announcement\.$/, function (k) { return '\u060c \u0623\u0628\u0642\u062a \u0644\u062c\u0646\u0629 \u062a\u0633\u0639\u064a\u0631 \u0627\u0644\u0648\u0642\u0648\u062f \u0623\u0633\u0639\u0627\u0631 \u0627\u0644\u0645\u0636\u062e\u0627\u062a \u062f\u0648\u0646 \u062a\u063a\u064a\u064a\u0631 \u064a\u064f\u0630\u0643\u0631 \u0645\u0642\u0627\u0631\u0646\u0629\u064b \u0628\u0634\u0647\u0631 ' + k[1] + '. \u062a\u0628\u0642\u0649 \u0627\u0644\u0623\u0633\u0639\u0627\u0631 \u062b\u0627\u0628\u062a\u0629 \u062d\u062a\u0649 \u0627\u0644\u0625\u0639\u0644\u0627\u0646 \u0627\u0644\u0634\u0647\u0631\u064a \u0627\u0644\u062a\u0627\u0644\u064a.'; }]
      ]
    },
    pfn: {
      x: {
        'Brent crude trends so far point to': '\u062a\u0634\u064a\u0631 \u0627\u062a\u062c\u0627\u0647\u0627\u062a \u062e\u0627\u0645 \u0628\u0631\u0646\u062a \u062d\u062a\u0649 \u0627\u0644\u0622\u0646 \u0625\u0644\u0649',
        'higher': '\u0627\u0631\u062a\u0641\u0627\u0639',
        'lower': '\u0627\u0646\u062e\u0641\u0627\u0636',
        'broadly stable': '\u0627\u0633\u062a\u0642\u0631\u0627\u0631 \u0646\u0633\u0628\u064a'
      },
      r: [
        [/^pump prices in ([^.]+)\.(?: (.+))?$/, function (k) { return '\u0641\u064a \u0623\u0633\u0639\u0627\u0631 \u0627\u0644\u0645\u0636\u062e\u0627\u062a \u062e\u0644\u0627\u0644 ' + k[1] + '.' + (k[2] ? ' ' + note(k[2]) : ''); }],
        [/^The committee announces (.+?) prices in the last days of the month\.(?: (.+))?$/, function (k) { return '\u062a\u0639\u0644\u0646 \u0627\u0644\u0644\u062c\u0646\u0629 \u0623\u0633\u0639\u0627\u0631 ' + k[1] + ' \u0641\u064a \u0627\u0644\u0623\u064a\u0627\u0645 \u0627\u0644\u0623\u062e\u064a\u0631\u0629 \u0645\u0646 \u0627\u0644\u0634\u0647\u0631.' + (k[2] ? ' ' + note(k[2]) : ''); }]
      ]
    },
    pff: {
      x: {
        'Filling a': '\u062a\u0639\u0628\u0626\u0629 \u062e\u0632\u0627\u0646 \u0628\u0633\u0639\u0629',
        'this month -': '\u0647\u0630\u0627 \u0627\u0644\u0634\u0647\u0631\u060c \u0623\u064a',
        'this month.': '\u0647\u0630\u0627 \u0627\u0644\u0634\u0647\u0631.',
        'than last month.': '\u0645\u0642\u0627\u0631\u0646\u0629\u064b \u0628\u0627\u0644\u0634\u0647\u0631 \u0627\u0644\u0645\u0627\u0636\u064a.'
      },
      r: [
        [/^(\d+) L$/, function (k) { return litres(k[1]); }],
        [/^([0-9.]+) L$/, function (k) { return k[1] + ' \u0644\u062a\u0631'; }],
        [/^tank with (Super 98|Special 95|E-Plus 91|Diesel) costs about$/, function (k) { return '\u0628\u0648\u0642\u0648\u062f ' + (FUEL[k[1]] || k[1]) + ' \u062a\u0643\u0644\u0651\u0641 \u0646\u062d\u0648'; }],
        [RX_LESS, lessMore]
      ]
    },
    pfm: {
      x: {
        'Driving': '\u0642\u064a\u0627\u062f\u0629',
        'a month at': '\u0634\u0647\u0631\u064a\u064b\u0627 \u0628\u0645\u0639\u062f\u0644 \u0627\u0633\u062a\u0647\u0644\u0627\u0643',
        'per month -': '\u0634\u0647\u0631\u064a\u064b\u0627\u060c \u0623\u064a',
        'per month.': '\u0634\u0647\u0631\u064a\u064b\u0627.',
        'than last month.': '\u0645\u0642\u0627\u0631\u0646\u0629\u064b \u0628\u0627\u0644\u0634\u0647\u0631 \u0627\u0644\u0645\u0627\u0636\u064a.'
      },
      r: [
        [/^([0-9.,]+) km$/, function (k) { return k[1] + ' \u0643\u0645'; }],
        [/^([0-9.]+) L\/100 km$/, function (k) { return k[1] + ' \u0644\u062a\u0631/100\u0643\u0645'; }],
        [/^uses about (\d+) litres: around$/, function (k) { return '\u062a\u0633\u062a\u0647\u0644\u0643 \u0646\u062d\u0648 ' + litres(k[1]) + '\u060c \u0623\u064a \u0646\u062d\u0648'; }],
        [RX_LESS, lessMore]
      ]
    },
    pfd: {
      x: { 'no change': '\u0628\u0644\u0627 \u062a\u063a\u064a\u064a\u0631' },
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
  var DAYS = { Sunday: '\u0627\u0644\u0623\u062d\u062f', Monday: '\u0627\u0644\u0627\u062b\u0646\u064a\u0646', Tuesday: '\u0627\u0644\u062b\u0644\u0627\u062b\u0627\u0621', Wednesday: '\u0627\u0644\u0623\u0631\u0628\u0639\u0627\u0621', Thursday: '\u0627\u0644\u062e\u0645\u064a\u0633', Friday: '\u0627\u0644\u062c\u0645\u0639\u0629', Saturday: '\u0627\u0644\u0633\u0628\u062a' };
  function label(s) { return has(PX, s) ? PX[s] : (has(X, s) ? X[s] : s); }

  var G = [
    [MONEY, function (k) { return k[1] + ' \u062f\u0631\u0647\u0645'; }],
    [new RegExp('^' + CUR + '\\s?(' + N + ')/month$'), function (k) { return k[1] + ' \u062f\u0631\u0647\u0645 \u0634\u0647\u0631\u064a\u064b\u0627'; }],
    [/^(\d+) years$/, function (k) { return years(k[1]); }],
    [/^(\d+) months$/, function (k) { return months(k[1]); }],
    [/^Month (\d+)$/, function (k) { return '\u0627\u0644\u0634\u0647\u0631 ' + k[1]; }],
    [/^Show all (\d+) months$/, function (k) { return '\u0639\u0631\u0636 \u0643\u0644 \u0627\u0644\u0623\u0634\u0647\u0631 (' + k[1] + ')'; }],
    [new RegExp('^(.{1,60}?): (' + CUR + '\\s?' + N + ')$'), function (k) { return label(k[1]) + ': ' + money(k[2]); }]
  ];
  var GP = {
    'fire-calculator': [
      [/^(\d+) years old$/, function (k) { return ages(k[1]); }],
      [/^You are (-?\d+) years away from your early retirement, at (\d+) years old\.$/, function (k) { return '\u0623\u0646\u062a \u0639\u0644\u0649 \u0628\u0639\u062f ' + ages(k[1]) + ' \u0645\u0646 \u0627\u0644\u062a\u0642\u0627\u0639\u062f \u0627\u0644\u0645\u0628\u0643\u0631 \u0641\u064a \u0633\u0646 ' + k[2] + '.'; }]
    ],
    'fixed-deposit-calculator-uae': [
      [new RegExp('^(' + CUR + '\\s?' + N + ') \u00b7 ([0-9.]+%) \u00b7 (\\d+) months$'), function (k) { return money(k[1]) + ' \u00b7 ' + k[2] + ' \u00b7 ' + months(k[3]); }]
    ],
    'car-loan-calculator-uae': [
      [/^Typical APR for (new|used) cars: ([0-9.]+%)\. Banks often advertise flat rates - 3% flat is roughly 5\.7% APR\. Use the APR from your quote, if you have one\.$/, function (k) {
        return '\u0645\u0639\u062f\u0644 \u0627\u0644\u0641\u0627\u0626\u062f\u0629 \u0627\u0644\u0633\u0646\u0648\u064a (APR) \u0627\u0644\u0645\u0639\u062a\u0627\u062f \u0644\u0644\u0633\u064a\u0627\u0631\u0627\u062a ' + (k[1] === 'new' ? '\u0627\u0644\u062c\u062f\u064a\u062f\u0629' : '\u0627\u0644\u0645\u0633\u062a\u0639\u0645\u0644\u0629') + ': ' + k[2] + '. \u0643\u062b\u064a\u0631\u064b\u0627 \u0645\u0627 \u062a\u0639\u0644\u0646 \u0627\u0644\u0628\u0646\u0648\u0643 \u0639\u0646 \u0641\u0627\u0626\u062f\u0629 \u062b\u0627\u0628\u062a\u0629: 3% \u062b\u0627\u0628\u062a\u0629 \u062a\u0639\u0627\u062f\u0644 \u0646\u062d\u0648 5.7% APR. \u0627\u0633\u062a\u062e\u062f\u0645 \u0645\u0639\u062f\u0644 APR \u0627\u0644\u0648\u0627\u0631\u062f \u0641\u064a \u0639\u0631\u0636\u0643 \u0625\u0646 \u0648\u064f\u062c\u062f.';
      }]
    ],
    'mortgage-calculator-uae': [
      [new RegExp('^Minimum down payment for (UAE nationals|expats) on (properties of ' + CUR + ' 5M or more|a first home under ' + CUR + ' 5M) is (\\d+)% - at least ' + CUR + '\\s?(' + N + ')\\.$'), function (k) {
        return '\u0627\u0644\u062d\u062f \u0627\u0644\u0623\u062f\u0646\u0649 \u0644\u0644\u062f\u0641\u0639\u0629 \u0627\u0644\u0623\u0648\u0644\u0649 ' + (k[1] === 'expats' ? '\u0644\u0644\u0648\u0627\u0641\u062f\u064a\u0646' : '\u0644\u0645\u0648\u0627\u0637\u0646\u064a \u0627\u0644\u0625\u0645\u0627\u0631\u0627\u062a') + ' ' + (/^properties/.test(k[2]) ? '\u0639\u0644\u0649 \u0627\u0644\u0639\u0642\u0627\u0631\u0627\u062a \u0628\u0642\u064a\u0645\u0629 5 \u0645\u0644\u0627\u064a\u064a\u0646 \u062f\u0631\u0647\u0645 \u0623\u0648 \u0623\u0643\u062b\u0631' : '\u0639\u0644\u0649 \u0623\u0648\u0644 \u0645\u0646\u0632\u0644 \u0628\u0642\u064a\u0645\u0629 \u0623\u0642\u0644 \u0645\u0646 5 \u0645\u0644\u0627\u064a\u064a\u0646 \u062f\u0631\u0647\u0645') + ' \u0647\u0648 ' + k[3] + '%\u060c \u0623\u064a \u0645\u0627 \u0644\u0627 \u064a\u0642\u0644 \u0639\u0646 ' + k[4] + ' \u062f\u0631\u0647\u0645.';
      }]
    ],
    'eibor-rate-today': [
      [/^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday), (\d{2}\/\d{2}\/\d{4})$/, function (k) { return DAYS[k[1]] + '\u060c ' + k[2]; }],
      [/^Last (\d+) business days$/, function (k) { return '\u0622\u062e\u0631 ' + bdays(k[1]); }],
      [/^([\u25b2\u25bc\u2022] )?([+-]?[0-9.]+) p\.p\.$/, function (k) { return (k[1] || '') + k[2] + ' \u0646\u0642\u0637\u0629 \u0645\u0626\u0648\u064a\u0629'; }],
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
  var LATIN = /[A-Za-z]/, AEDFIRST = /^\s*\u062f\u0631\u0647\u0645\s?[0-9-]/;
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
      if (/^[\u060c.)]/.test(out)) lead = '';
      if (/(^|\s)\u0648$/.test(out)) trail = '';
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
