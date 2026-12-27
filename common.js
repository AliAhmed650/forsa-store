const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '';
// أرقام عربي أو إنجليزي
const digits = v => String(v || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '');
const waLink = n => { let d = digits(n).replace(/^00/, ''); if (/^01\d{9}$/.test(d)) d = '2' + d; return d ? 'https://wa.me/' + d : ''; };
function qrImage(text) {
  qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
  const q = qrcode(0, 'M'); q.addData(text); q.make();
  return q.createDataURL(8, 16);
}
