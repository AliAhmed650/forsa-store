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

const GOVS = ['القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الدقهلية', 'الشرقية', 'الغربية', 'المنوفية', 'البحيرة', 'كفر الشيخ', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'الفيوم', 'بني سويف', 'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر', 'الوادي الجديد', 'مطروح', 'شمال سيناء', 'جنوب سيناء'];
const govOptions = () => '<option value="">اختار المحافظة</option>' + GOVS.map(g => `<option>${g}</option>`).join('');
// بيانات المحافظة، وأي خانة فاضية بتتاخد من البيانات العامة
function govData(store, gov) {
  const own = (store.govs || {})[gov] || {};
  const contact = { ...store.contact };
  const delivery = { door: 125, post: 65, ...store.delivery };
  // العنوان والخريطة مع بعض، عشان ما يظهرش عنوان محافظة بخريطة محافظة تانية
  if (own.address || own.map) contact.address = contact.map = '';
  for (const k of ['phone', 'whatsapp', 'email', 'address', 'map']) if (own[k]) contact[k] = own[k];
  for (const k of ['door', 'post']) if (own[k] !== undefined && own[k] !== '') delivery[k] = Number(own[k]);
  return { contact, delivery };
}
