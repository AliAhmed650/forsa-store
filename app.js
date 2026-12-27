let store = window.STORE;
// معاينة المسودة من صفحة الإدارة: index.html?preview=1
if (location.search.includes('preview')) {
  try { store = JSON.parse(localStorage.getItem('forsaDraft')) || store; } catch (e) {}
}
const contact = store.contact || {};
const all = store.products, live = all.filter(p => p.available);
document.querySelectorAll('.tt').forEach(a => a.href = store.tiktok);
$('#count').textContent = live.length;
$('#min').textContent = live.length ? Math.min(...live.map(p => p.price)) : 0;
$('#stage').innerHTML = ['r50i-nc', 't24', 'buds3'].map(id => live.find(p => p.id === id)).map((p, i) => p || live[i]).filter(Boolean)
  .map((p, i) => `<div class="float f${i + 1}"><img src="${esc(p.image)}" alt="${esc(p.name)}"><span>${esc(p.price)} ج</span></div>`).join('');
const words = live.map(p => `<span>✦ ${esc(p.name)} بـ ${esc(p.price)} ج</span>`).join('');
$('#track').innerHTML = words + words;

let cat = 'الكل';
const cats = ['الكل', ...new Set(all.map(p => p.category))];
function chips() {
  $('#chips').innerHTML = cats.map(c => `<button class="chip" aria-pressed="${c === cat}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
}
const io = 'IntersectionObserver' in window
  ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08 })
  : null;
const watch = el => io ? io.observe(el) : el.classList.add('in');

function render() {
  const q = $('#q').value.trim().toLowerCase(), sort = $('#sort').value;
  const list = all.filter(p => (cat === 'الكل' || p.category === cat) && (p.name + ' ' + p.desc).toLowerCase().includes(q));
  if (sort) list.sort((a, b) => sort === 'up' ? a.price - b.price : b.price - a.price);
  $('#grid').innerHTML = list.map(p => `
    <article class="card reveal ${p.available ? '' : 'sold'}">
      <button class="pic" data-id="${esc(p.id)}" aria-label="تفاصيل ${esc(p.name)}">
        <img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">
        ${p.available ? (p.badge ? `<span class="badge">${esc(p.badge)}</span>` : '') : '<span class="badge">خلصت الكمية</span>'}
      </button>
      <div class="body"><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p>
        <div class="row"><div class="price">${esc(p.price)}<small>جنيه ${esc(p.unit)}</small></div>
        <button class="btn primary" data-add="${esc(p.id)}" ${p.available ? '' : 'disabled'}>${p.available ? 'أضف للسلة' : 'غير متاح'}</button></div>
      </div>
    </article>`).join('');
  $('#empty').hidden = list.length > 0;
  document.querySelectorAll('.card').forEach(watch);
}

let current = null, cart = {};
try { cart = JSON.parse(localStorage.getItem('forsaCart')) || {}; } catch (e) {}
function open(id) {
  const p = all.find(x => x.id === id);
  if (!p) return;
  current = p;
  $('#dimg').src = p.image; $('#dimg').alt = p.name;
  $('#dname').textContent = p.name + (p.badge ? ` (${p.badge})` : '');
  $('#ddesc').textContent = p.desc;
  $('#dprice').textContent = `${p.price} جنيه ${p.unit || ''}`;
  $('#dadd').disabled = !p.available;
  $('#share').textContent = 'انسخ اسم المنتج وسعره';
  $('#dlg').showModal();
}
function drawCart() {
  const rows = live.filter(p => cart[p.id] > 0);
  const total = rows.reduce((t, p) => t + p.price * cart[p.id], 0);
  $('#cartn').textContent = rows.reduce((t, p) => t + cart[p.id], 0);
  $('#items').innerHTML = rows.length ? rows.map(p => `<div class="line"><span>${esc(p.name)}</span>
    <button data-qty="-1" data-p="${esc(p.id)}" aria-label="نقص">−</button><b>${cart[p.id]}</b>
    <button data-qty="1" data-p="${esc(p.id)}" aria-label="زود">+</button></div>`).join('') : '<p>السلة فاضية.</p>';
  $('#total').textContent = `${total} جنيه`;
  const msg = rows.length ? 'السلام عليكم، عايز أطلب:\n' + rows.map(p => `• ${p.name}${p.badge ? ` (${p.badge})` : ''} × ${cart[p.id]} = ${p.price * cart[p.id]} جنيه`).join('\n') + `\nالإجمالي: ${total} جنيه` : '';
  $('#cmsg').textContent = msg;
  $('#cmsg').hidden = $('#ccopy').hidden = !rows.length;
  const wa = waLink(contact.whatsapp);
  $('#wa').hidden = !(wa && rows.length);
  $('#wa').href = wa + '?text=' + encodeURIComponent(msg);
  try { localStorage.setItem('forsaCart', JSON.stringify(cart)); } catch (e) {}
}
function add(id, n) {
  cart[id] = Math.max(0, (cart[id] || 0) + n);
  drawCart();
}
async function copy(text, btn) {
  try { await navigator.clipboard.writeText(text); btn.textContent = 'اتنسخ ✓'; }
  catch (e) { prompt('انسخ من هنا:', text); }
}
document.addEventListener('click', e => {
  const c = e.target.closest('[data-cat]'), b = e.target.closest('[data-id]'), n = e.target.closest('[data-add]'), q = e.target.closest('[data-qty]');
  if (c) { cat = c.dataset.cat; chips(); render(); }
  if (b && !b.disabled) open(b.dataset.id);
  if (n && !n.disabled) { add(n.dataset.add, 1); n.textContent = 'اتضاف ✓'; setTimeout(() => n.textContent = 'أضف للسلة', 1200); }
  if (q) add(q.dataset.p, Number(q.dataset.qty));
});
$('#cartbtn').onclick = () => { $('#ccopy').textContent = 'انسخ الطلب'; drawCart(); $('#cart').showModal(); };
$('#cclose').onclick = () => $('#cart').close();
$('#ccopy').onclick = () => copy($('#cmsg').textContent, $('#ccopy'));
$('#dadd').onclick = () => { add(current.id, 1); $('#dlg').close(); };
$('#share').onclick = () => copy(`${current.name} - ${current.price} جنيه`, $('#share'));

const ways = [['اتصل ' + contact.phone, digits(contact.phone) ? 'tel:' + digits(contact.phone) : ''], ['واتساب', waLink(contact.whatsapp)],
  ['فيسبوك', safeUrl(contact.facebook)], ['إنستجرام', safeUrl(contact.instagram)], ['الموقع على الخريطة', safeUrl(contact.map)]];
$('#ways').innerHTML = ways.filter(w => w[1]).map(w => `<a class="btn ghost" href="${esc(w[1])}" target="_blank" rel="noopener">${esc(w[0])}</a>`).join('');
if (contact.address) { $('#addr').textContent = 'العنوان: ' + contact.address; $('#addr').hidden = false; }
$('#blocks').innerHTML = (store.blocks || []).map(b => {
  const link = safeUrl(b.link);
  const pic = b.qr && link ? `<img class="qr" src="${qrImage(link)}" alt="QR كود">` : b.image ? `<img src="${esc(b.image)}" alt="${esc(b.title)}">` : '';
  return `<section><div class="wrap offer reveal ${pic ? '' : 'solo'}"><div><h2>${esc(b.title)}</h2><p class="sub text">${esc(b.text)}</p>
    ${link ? `<a class="btn primary" href="${esc(link)}" target="_blank" rel="noopener">${esc(b.button || 'افتح')}</a>` : ''}</div>${pic}</div></section>`;
}).join('');
$('#cart').addEventListener('click', e => { if (e.target === $('#cart')) $('#cart').close(); });
$('#q').addEventListener('input', render);
$('#sort').addEventListener('change', render);
$('#close').onclick = () => $('#dlg').close();
$('#dlg').addEventListener('click', e => { if (e.target === $('#dlg')) $('#dlg').close(); });
if (!all.some(p => p.id === 'buds-case' && p.available && p.price === 350)) $('#offer').hidden = true;
chips(); render(); drawCart();
document.querySelectorAll('.reveal:not(.card)').forEach(watch);
