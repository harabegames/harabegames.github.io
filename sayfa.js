// Sayfa GitHub'da açılınca hangi depoda olduğunu adresinden anlar (ad.github.io/depo).
// İndirme sayısı GitHub'ın kendi sayacıdır; elle yazılan sayı yoktur.
const DOSYA = 'Harabe-Games-Kurulum.exe', sec = s => [...document.querySelectorAll(s)];
const IZ = document.getElementById('iz').textContent.trim().toLowerCase();
// Site Netlify'da, kurulum dosyası GitHub Releases'te durur. Hesap açılınca buraya 'kullanici/depo' yaz.
const DEPO = '';
const m = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i);
const depo = DEPO || m && `${m[1]}/${location.pathname.split('/').filter(p => p && !p.includes('.'))[0] || m[0]}`;

function kapat(yazi) { for (const a of sec('[data-indir]')) { a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); a.textContent = a.dataset.kisa || yazi; } }

// GitHub dışında: kurulum dosyası sitenin yanındaki klasördeyse oradan iner. Klasörü küçük işaret dosyasından anlar.
const var_mi = k => new Promise(r => { const s = document.createElement('script'); s.src = encodeURI(k + 'site-isareti.js'); s.onload = () => r(true); s.onerror = () => r(false); document.head.append(s); });
async function yanindan() {
  for (const k of ['Web sitesi indirme dosyası/', '../Web sitesi indirme dosyası/']) if (await var_mi(k)) { for (const a of sec('[data-indir]')) { a.href = encodeURI(k + DOSYA); a.download = DOSYA; } return; }
  kapat('İndirme yakında açılıyor');
}

async function basla() {
  if (!depo) return yanindan();
  for (const a of sec('[data-indir]')) a.href = `https://github.com/${depo}/releases/latest/download/${DOSYA}`;
  try {
    const c = await fetch(`https://api.github.com/repos/${depo}/releases?per_page=100`); if (!c.ok) return;
    const liste = (await c.json()).filter(s => !s.draft), kur = s => s.assets.find(d => d.name === DOSYA);
    const son = liste.find(s => !s.prerelease && kur(s)); if (!son) return kapat('İndirme yakında açılıyor');
    const n = liste.reduce((t, s) => t + (kur(s)?.download_count || 0), 0);
    for (const e of sec('[data-sayi]')) { e.textContent = n ? `${n.toLocaleString('tr-TR')} kez indirildi` : 'Yeni yayında, ilk indirenlerden ol'; e.hidden = false; }
    const iz = kur(son).digest?.replace('sha256:', ''); if (!iz) return;
    const dd = document.querySelector('[data-ayni]'), g = document.createElement('strong');
    if (iz === IZ) { g.textContent = 'Taranan dosyayla aynı'; dd.replaceChildren(g, 'GitHub’ın verdiği parmak izi az önce karşılaştırıldı.'); }
    else { g.className = 'yok'; g.textContent = 'Taranan dosyadan farklı'; dd.replaceChildren(g, 'Bu sayfadaki tarama eski kalmış olabilir. İndirmeyi durdurduk.'); kapat('İndirme şu an kapalı'); }
  } catch { /* sayı okunamadı: indirme yine çalışır */ }
}
basla();

for (const b of sec('[data-kopya]')) b.onclick = async () => {
  const k = document.getElementById(b.dataset.kopya);
  try { await navigator.clipboard.writeText(k.textContent.trim()); b.textContent = 'Kopyalandı'; }
  catch { getSelection().selectAllChildren(k); b.textContent = 'Seçildi, Ctrl+C'; }
  setTimeout(() => { b.textContent = 'Kopyala'; }, 2000);
};

// Bağış adresi yokken düğme bunu açıkça söyler
document.getElementById('destekYok')?.addEventListener('click', () => { document.getElementById('paylasYazi').textContent = 'Düşünmen bile yeter, sağ ol. Bağış sayfası hazırlanıyor. O zamana kadar en büyük destek, oyunları bir arkadaşına göstermen.'; });

// Bağış penceresi: marka.json içinde IBAN varsa sayfada bulunur
const bagis = document.getElementById('bagis');
if (bagis) {
  document.getElementById('bagisAc').onclick = () => bagis.showModal();
  document.getElementById('bagisKapat').onclick = () => bagis.close();
  bagis.onclick = e => { if (e.target === bagis) bagis.close(); };
}

// Paylaş: telefonda paylaşım penceresi, yoksa adresi kopyalar
document.getElementById('paylas').onclick = async () => {
  const url = 'https://harabegames.github.io/', d = document.getElementById('paylasYazi');
  if (navigator.share) { try { await navigator.share({ title: 'Harabe Games', text: 'Arkadaşlarla oynanan ücretsiz Türkçe oyunlar', url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); d.textContent = 'Site adresi kopyalandı. Arkadaşına yapıştırıp gönder.'; }
  catch { d.textContent = `Kopyalanamadı. Adres: ${url}`; }
};
