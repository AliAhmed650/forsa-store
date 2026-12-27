// النشر: بنكتب الملفات في الـrepo على GitHub والموقع بيتحدث لوحده
const TOKEN = 'forsaToken', BASE = 'forsaSha';
const owner = location.hostname.endsWith('.github.io') ? location.hostname.split('.')[0] : 'AliAhmed650';
const repo = location.hostname.endsWith('.github.io') ? location.pathname.split('/')[1] : 'forsa-store';
const mem = {};
const get = k => { try { return localStorage.getItem(k) ?? mem[k]; } catch (e) { return mem[k]; } };
const put = (k, v) => { mem[k] = v; try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };

async function gh(path, opts = {}, raw = false) {
  const r = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${path}`, {
    ...opts, cache: 'no-store',
    headers: { Authorization: 'Bearer ' + get(TOKEN), Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json' }
  });
  if (!r.ok) {
    const why = r.status === 401 ? 'المفتاح غلط أو انتهت صلاحيته.'
      : r.status === 403 ? 'المفتاح مالوش صلاحية تعديل (Contents: Read and write).'
      : r.status === 404 ? `مش لاقي الملفات في ${owner}/${repo}.`
      : r.status === 409 ? 'حصل تعديل في نفس الوقت، دوس نشر تاني.' : 'GitHub رد بخطأ ' + r.status;
    throw new Error(why);
  }
  return raw ? r.text() : r.json();
}
const b64 = text => new Promise(done => { const f = new FileReader(); f.onload = () => done(f.result.split(',')[1]); f.readAsDataURL(new Blob([text])); });
const write = (path, content, sha) => gh(path, { method: 'PUT', body: JSON.stringify({ message: 'تحديث الموقع من صفحة الإدارة', content, sha }) });

function ui(on) {
  $('#publish').disabled = !on; $('#logout').hidden = !on; $('#login').hidden = on;
}
async function connect() {
  say('بيحمّل آخر نسخة...');
  try {
    const meta = await gh('products.js');
    // لو مفيش تعديلات مستنية النشر، هات أحدث بيانات
    if (!get(KEY)) {
      const s = await gh('products.js', {}, true);
      store = JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1));
      put(BASE, meta.sha);
      normalize(); fill(); list();
    }
    ui(true); say('أنت داخل. عدّل وبعدين دوس نشر.');
  } catch (e) { ui(false); say(e.message); }
}
$('#login').onsubmit = e => {
  e.preventDefault();
  put(TOKEN, $('#token').value.trim()); $('#token').value = '';
  connect();
};
$('#logout').onclick = () => { put(TOKEN, null); ui(false); say('خرجت.'); };
$('#publish').onclick = async () => {
  $('#publish').disabled = true;
  try {
    const meta = await gh('products.js');
    if (get(BASE) !== meta.sha && !confirm('فيه تعديل اتنشر من جهاز تاني. لو كملت هيتمسح. تكمل؟')) return say('مانشرتش حاجة.');
    const pending = [...store.products, ...store.blocks].filter(x => (x.image || '').startsWith('data:'));
    for (const [i, item] of pending.entries()) {
      say(`بيرفع الصور ${i + 1} من ${pending.length}...`);
      const path = `images/u${Date.now()}-${i}.jpg`;
      await write(path, item.image.split(',')[1]);
      item.image = path;
    }
    say('بينشر...');
    const res = await write('products.js', await b64('window.STORE = ' + JSON.stringify(store, null, 2) + ';\n'), meta.sha);
    put(BASE, res.content.sha); put(KEY, null); list();
    say('اتنشر ✓ هيظهر للكل خلال دقيقتين تقريباً.');
  } catch (e) { say(e.message + ' تعديلاتك لسه محفوظة.'); }
  finally { $('#publish').disabled = !get(TOKEN); }
};
if (get(TOKEN)) connect();
