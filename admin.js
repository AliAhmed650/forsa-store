const KEY = 'forsaDraft';
const published = JSON.stringify(window.STORE);
let store = JSON.parse(published), editing = null, image = '';
try { store = JSON.parse(localStorage.getItem(KEY)) || store; } catch (e) {}
const normalize = () => { store.contact = store.contact || {}; store.blocks = store.blocks || []; store.govs = store.govs || {}; };
normalize();

const say = t => $('#status').textContent = t;
function save(msg) {
  try { localStorage.setItem(KEY, JSON.stringify(store)); say(msg); }
  catch (e) { say('مساحة المتصفح مليانة. دوس نشر دلوقتي قبل ما تقفل الصفحة.'); }
  list();
}
function list() {
  $('#blist').innerHTML = store.blocks.map((b, i) => `<div class="item"><div><b>${esc(b.title)}</b></div>
    <button data-edit="${i}">تعديل</button><button data-del="${i}">حذف</button></div>`).join('') || '<p class="note">مفيش أقسام.</p>';
  $('#cats').innerHTML = [...new Set(store.products.map(p => p.category))].map(c => `<option value="${esc(c)}">`).join('');
  $('#list').innerHTML = store.products.map((p, i) => `<div class="item"><img src="${esc(p.image)}" alt="">
    <div><b>${esc(p.name)}</b><br><small>${esc(p.price)} جنيه · ${esc(p.category)}${p.available ? '' : ' · خلصت'}</small></div>
    <button data-up="${i}" aria-label="طلّع لفوق">↑</button><button data-edit="${i}">تعديل</button><button data-del="${i}">حذف</button></div>`).join('');
}
function clear() {
  $('#form').reset(); editing = null; image = ''; $('#prev').hidden = true; $('#title').textContent = 'إضافة منتج';
}
function shrink(file, done) {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    const c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = c.height = 700;
    x.fillStyle = '#fff'; x.fillRect(0, 0, 700, 700);
    const k = Math.min(700 / img.width, 700 / img.height), w = img.width * k, h = img.height * k;
    x.drawImage(img, (700 - w) / 2, (700 - h) / 2, w, h);
    done(c.toDataURL('image/jpeg', .85));
    URL.revokeObjectURL(url);
  };
  img.onerror = () => say('الصورة دي مش راضية تفتح. جرب صورة JPG أو PNG.');
  img.src = url;
}
// بنصغّر الصورة ونخليها مربعة عشان الملف يفضل خفيف
$('#file').onchange = e => e.target.files[0] && shrink(e.target.files[0], d => { image = d; $('#prev').src = d; $('#prev').hidden = false; });
$('#form').onsubmit = e => {
  e.preventDefault();
  if (!image) return say('اختار صورة للمنتج الأول.');
  const old = editing === null ? {} : store.products[editing];
  const p = { ...old, id: old.id || 'p' + Date.now(), name: $('#name').value.trim(), price: Number($('#price').value),
    category: $('#category').value.trim(), desc: $('#desc').value.trim(), badge: $('#badge').value.trim(),
    unit: old.unit || '', image, available: $('#available').checked };
  if (editing === null) store.products.unshift(p); else store.products[editing] = p;
  clear(); save('اتحفظ ✓');
};
$('#list').onclick = e => {
  const d = e.target.dataset;
  if (d.edit !== undefined) {
    const p = store.products[d.edit];
    clear(); editing = Number(d.edit); image = p.image;
    for (const k of ['name', 'price', 'category', 'desc', 'badge']) $('#' + k).value = p[k] ?? '';
    $('#available').checked = p.available;
    $('#prev').src = image; $('#prev').hidden = false; $('#title').textContent = 'تعديل منتج';
    $('#form').scrollIntoView();
  }
  if (d.del !== undefined && confirm(`تحذف "${store.products[d.del].name}"؟`)) { store.products.splice(d.del, 1); clear(); save('اتحذف'); }
  if (d.up > 0) { const i = Number(d.up); [store.products[i - 1], store.products[i]] = [store.products[i], store.products[i - 1]]; clear(); save('اترتب'); }
};
$('#cancel').onclick = clear;
$('#download').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['window.STORE = ' + JSON.stringify(store, null, 2) + ';\n'], { type: 'text/javascript' }));
  a.download = 'products.js'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  say('نزلت النسخة الاحتياطية.');
};
$('#reset').onclick = () => {
  if (!confirm('هتمسح كل التعديلات اللي مانزلتهاش. متأكد؟')) return;
  try { localStorage.removeItem(KEY); } catch (e) {}
  location.reload();
};
const fields = ['email', 'phone', 'whatsapp', 'address', 'map', 'facebook', 'instagram'];
function fill() {
  fields.forEach(k => $('#' + k).value = store.contact[k] || '');
  $('#tiktok').value = store.tiktok;
  const d = Object.assign({ door: 125, post: 65 }, store.delivery);
  $('#door').value = d.door; $('#post').value = d.post;
  gfill();
}
$('#cform').onsubmit = e => {
  e.preventDefault();
  fields.forEach(k => store.contact[k] = $('#' + k).value.trim());
  store.tiktok = $('#tiktok').value.trim();
  store.delivery = { door: Number($('#door').value), post: Number($('#post').value) };
  save('بيانات التواصل اتحفظت ✓');
};
const gfields = ['phone', 'whatsapp', 'email', 'door', 'post', 'address', 'map'];
$('#ggov').innerHTML = govOptions();
function gfill() {
  const own = store.govs[$('#ggov').value] || {};
  gfields.forEach(k => $('#g' + k).value = own[k] ?? '');
  const done = Object.keys(store.govs);
  $('#gsaved').textContent = done.length ? 'محافظات ليها بيانات خاصة: ' + done.join('، ') : 'كل المحافظات شغالة بالبيانات العامة.';
}
$('#ggov').onchange = gfill;
$('#gform').onsubmit = e => {
  e.preventDefault();
  const g = $('#ggov').value, own = {};
  gfields.forEach(k => { const v = $('#g' + k).value.trim(); if (v) own[k] = v; });
  if (Object.keys(own).length) store.govs[g] = own; else delete store.govs[g];
  gfill(); save(`بيانات ${g} اتحفظت ✓ دوس نشر عشان تظهر للناس.`);
};
$('#gremove').onclick = () => {
  const g = $('#ggov').value;
  if (!store.govs[g] || !confirm(`تمسح بيانات ${g}؟`)) return;
  delete store.govs[g]; gfill(); save('اتمسحت. دوس نشر.');
};
let bedit = null, bimage = '';
function bclear() { $('#bform').reset(); bedit = null; bimage = ''; $('#btitle').textContent = 'إضافة قسم جديد'; }
$('#bfile').onchange = e => e.target.files[0] && shrink(e.target.files[0], d => bimage = d);
$('#bform').onsubmit = e => {
  e.preventDefault();
  const b = { title: $('#bname').value.trim(), text: $('#btext').value.trim(), link: $('#blink').value.trim(),
    button: $('#bbutton').value.trim(), qr: $('#bqr').checked, image: $('#bnoimg').checked ? '' : bimage };
  if (b.qr && !b.link) return say('حط لينك الأول عشان أعمل منه QR.');
  if (bedit === null) store.blocks.push(b); else store.blocks[bedit] = b;
  bclear(); save('القسم اتحفظ ✓');
};
$('#blist').onclick = e => {
  const d = e.target.dataset;
  if (d.edit !== undefined) {
    const b = store.blocks[d.edit];
    bclear(); bedit = Number(d.edit); bimage = b.image || '';
    $('#bname').value = b.title; $('#btext').value = b.text; $('#blink').value = b.link; $('#bbutton').value = b.button;
    $('#bqr').checked = b.qr; $('#btitle').textContent = 'تعديل قسم'; $('#bform').scrollIntoView();
  }
  if (d.del !== undefined && confirm(`تحذف قسم "${store.blocks[d.del].title}"؟`)) { store.blocks.splice(d.del, 1); bclear(); save('اتحذف'); }
};
$('#bcancel').onclick = bclear;
fill(); list();
