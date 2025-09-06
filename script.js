// عناصر الواجهة
const modeEl = document.getElementById('mode');
const rateEl = document.getElementById('rate');
const amountEl = document.getElementById('amount');
const amountLabel = document.getElementById('amount-label');
const calcBtn = document.getElementById('calculate');
const clearBtn = document.getElementById('clear');

const resBase = document.getElementById('res-base');
const resTax = document.getElementById('res-tax');
const resTotal = document.getElementById('res-total');

const copyJsonBtn = document.getElementById('copy-json');
const copyTextBtn = document.getElementById('copy-text');

function fmt(n){
  if (!isFinite(n)) return '-';
  return Number(n).toLocaleString(undefined, {minimumFractionDigits:2, maximumFractionDigits:2});
}

function compute(){
  const mode = modeEl.value;
  const rate = parseFloat(rateEl.value) || 0;
  const input = parseFloat(amountEl.value) || 0;

  let base = 0, tax = 0, total = 0;

  if (rate < 0) return showError();

  if (mode === 'base'){
    base = input;
    tax = base * rate / 100;
    total = base + tax;
  } else if (mode === 'total'){
    total = input;
    const denom = 1 + rate/100;
    if (denom === 0) { base = 0; tax = total; }
    else {
      base = total / denom;
      tax = total - base;
    }
  } else if (mode === 'tax'){
    tax = input;
    if (rate === 0) { base = 0; total = tax; }
    else {
      base = tax / (rate/100);
      total = base + tax;
    }
  }

  // تجنب الأرقام العجيبة واستخدم تقريب 2 خانتين
  base = Math.round((base + Number.EPSILON) * 100) / 100;
  tax = Math.round((tax + Number.EPSILON) * 100) / 100;
  total = Math.round((total + Number.EPSILON) * 100) / 100;

  resBase.textContent = fmt(base) + " ";
  resTax.textContent = fmt(tax) + " ";
  resTotal.textContent = fmt(total) + " ";

  // احتفظ بنتيجة للنسخ
  lastResult = { base, tax, total, rate };
}

function showError(){
  resBase.textContent = '-';
  resTax.textContent = '-';
  resTotal.textContent = '-';
}

let lastResult = null;

// تحديث التسمية حسب النوع
function syncLabel(){
  const m = modeEl.value;
  if (m === 'base') amountLabel.textContent = 'أدخل المبلغ الأساسي';
  else if (m === 'total') amountLabel.textContent = 'أدخل المبلغ شامل الضريبة';
  else amountLabel.textContent = 'أدخل قيمة الضريبة';
}

modeEl.addEventListener('change', () => {
  syncLabel();
});

calcBtn.addEventListener('click', compute);

clearBtn.addEventListener('click', () => {
  rateEl.value = '15';
  amountEl.value = '';
  showError();
  lastResult = null;
});

copyJsonBtn.addEventListener('click', async () => {
  if (!lastResult) { alert('قم بالحساب أولاً'); return; }
  const payload = {
    base: Number(lastResult.base.toFixed(2)),
    tax: Number(lastResult.tax.toFixed(2)),
    total: Number(lastResult.total.toFixed(2)),
    rate: Number(lastResult.rate)
  };
  try {
    await navigator.clipboard.writeText(JSON.stringify(payload));
    alert('تم نسخ JSON إلى الحافظة');
  } catch (e) {
    alert('النسخ فشل — قد تحتاج عزلاً (فتح عبر https أو خادم محلي)');
  }
});

copyTextBtn.addEventListener('click', async () => {
  if (!lastResult) { alert('قم بالحساب أولاً'); return; }
  const text = `المبلغ الأساسي: ${fmt(lastResult.base)}\nقيمة الضريبة: ${fmt(lastResult.tax)}\nالمبلغ شامل الضريبة: ${fmt(lastResult.total)}\nنسبة الضريبة: ${lastResult.rate}%`;
  try {
    await navigator.clipboard.writeText(text);
    alert('تم نسخ النص إلى الحافظة');
  } catch {
    alert('النسخ فشل — قد تحتاج فتح الصفحة عبر خادم محلي أو HTTPS');
  }
});

// تهيئة عرض
syncLabel();
showError();