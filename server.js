require('dotenv').config();
const express = require('express');
const os = require('os');
const produk = require('./data/produk.json');
const { simpan, daftar, ambil, BUCKET } = require('./lib/storage');

const app = express();
require('./lib/auth')(app, { brand: 'Toko Sumber Rejeki', warna: '#c2410c', slogan: 'Kasir cepat untuk pelanggan Toko Sumber Rejeki.', aksi: {'/transaksi':'Menyimpan transaksi'}, hero: "<section class=\"hero\"><div class=\"hin\"><div><h2>Belanja Hemat Setiap Hari</h2><p>Kasir cepat untuk pelanggan Toko Sumber Rejeki.</p><div class=\"chips\"><span>Promo akhir pekan</span><span>Buka 07.00&ndash;22.00</span><span>Member dapat poin</span></div></div><svg viewBox=\"0 0 150 150\"><rect x=\"20\" y=\"60\" width=\"110\" height=\"70\"/><path d=\"M15 30h120l10 30H5z\"/><rect x=\"60\" y=\"90\" width=\"30\" height=\"40\" fill=\"rgba(0,0,0,.25)\"/></svg></div></section>", heroBefore: "</nav></div>", css: ":root{--a:#c2410c}\nbody{background-color:inherit;background-image:radial-gradient(color-mix(in srgb,var(--a) 14%,transparent) 1px,transparent 1.4px);background-size:20px 20px}\n.hero{position:relative;overflow:hidden;color:#fff;background:linear-gradient(120deg,var(--a) 0%,color-mix(in srgb,var(--a) 55%,#000) 100%);padding:30px 24px}\n.hero::before{content:\"\";position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgba(255,255,255,.06) 0 2px,transparent 2px 16px);pointer-events:none}\n.hero::after{content:\"\";position:absolute;right:-80px;top:-120px;width:420px;height:420px;border-radius:50%;background:rgba(255,255,255,.08)}\n.hero .hin{position:relative;z-index:1;max-width:1100px;margin:auto;display:flex;justify-content:space-between;align-items:center;gap:24px}\n.hero h2{margin:0 0 6px;font-size:28px;letter-spacing:-.3px}.hero p{margin:0;opacity:.92;max-width:600px}\n.hero .chips span{display:inline-block;margin:14px 8px 0 0;padding:4px 12px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.3);border-radius:999px;font-size:12px}\n.hero svg{width:140px;height:140px;flex:none;fill:#fff;opacity:.92;filter:drop-shadow(0 6px 14px rgba(0,0,0,.25))}\n.hero.barca{background:repeating-linear-gradient(90deg,#a50044 0 70px,#004d98 70px 140px)}\n.hero.barca::before{background:linear-gradient(90deg,rgba(10,20,50,.82) 0%,rgba(10,20,50,.55) 55%,rgba(10,20,50,.15) 100%)}\n.hero.barca h2{color:#edbb00}\nfieldset,table,.box,.item,.receipt,.course,.blk,aside .bx,.note,.msg,.week{border-radius:8px;box-shadow:0 1px 2px rgba(0,0,0,.05),0 8px 22px rgba(0,0,0,.06)}\ntable{overflow:hidden}.week{border-radius:0}\n.item{border-top:3px solid var(--a)}.course .k{border-radius:8px}\n@media(max-width:800px){.hero svg{display:none}}\n\nh1{font-size:22px;font-weight:700;letter-spacing:-.2px}\nfieldset,.box,aside .bx,.side .blk,.blk{background:#fff;border:0!important;border-radius:12px;box-shadow:0 1px 2px rgba(0,0,0,.05),0 10px 26px rgba(0,0,0,.07)}\nfieldset{padding:20px 20px 22px}\nlegend{background:var(--a);color:#fff;padding:4px 14px;border-radius:99px;font-size:12px;letter-spacing:.3px}\ninput,select{border:1px solid #d6dae1!important;border-radius:8px!important;padding:9px 10px!important;background:#fbfcfd;transition:box-shadow .15s,border-color .15s}\ninput:focus,select:focus{outline:none;border-color:var(--a)!important;box-shadow:0 0 0 3px color-mix(in srgb,var(--a) 18%,transparent);background:#fff}\nbutton{border-radius:8px!important;box-shadow:0 4px 12px color-mix(in srgb,var(--a) 28%,transparent);transition:transform .1s,filter .1s}\nbutton:hover{transform:translateY(-1px);filter:brightness(1.07)}\n.qty button{box-shadow:none;border-radius:6px!important}\ntable{background:#fff;border:0!important;border-radius:12px;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.05),0 10px 26px rgba(0,0,0,.07)}\nth{background:color-mix(in srgb,var(--a) 9%,#fff)!important;color:color-mix(in srgb,var(--a) 70%,#000)!important;text-transform:uppercase;letter-spacing:.5px;font-size:11px!important}\ntr:nth-child(even) td{background:#fafbfc}tr:hover td{background:color-mix(in srgb,var(--a) 6%,#fff)}\naside .bx h3,.box h3{background:linear-gradient(90deg,var(--a),color-mix(in srgb,var(--a) 62%,#000))!important;color:#fff!important;border:0!important;border-radius:12px 12px 0 0}\n.side h4,.blk h4{color:var(--a)!important;letter-spacing:.6px}\n.item{border-radius:12px!important;transition:transform .15s,box-shadow .15s}.item:hover{transform:translateY(-3px);box-shadow:0 14px 28px rgba(0,0,0,.1)}\n.item .hg{font-size:16px}\n.receipt{position:relative;border-radius:6px 6px 0 0!important;background:#fffef8!important}\n.receipt::after{content:\"\";position:absolute;left:0;right:0;bottom:-10px;height:10px;background:radial-gradient(circle at 6px 0,transparent 6px,#fffef8 6.5px) repeat-x;background-size:12px 10px}\n.course{border:0!important;border-radius:12px;box-shadow:0 1px 2px rgba(0,0,0,.05),0 10px 26px rgba(0,0,0,.07);transition:transform .15s}.course:hover{transform:translateY(-3px)}\n.course .k{background:linear-gradient(135deg,var(--a),color-mix(in srgb,var(--a) 55%,#000))!important;border-radius:12px!important;box-shadow:0 6px 14px color-mix(in srgb,var(--a) 35%,transparent)}\n.week{background:#fff;border:0!important;border-bottom:1px solid #eef0f3!important}.week:first-of-type{border-radius:12px 12px 0 0}\n.note,.msg{border-radius:10px}\nnav.side{border-radius:0 0 12px 0}nav.side a.on{background:color-mix(in srgb,var(--a) 10%,#fff)!important;border-left:3px solid var(--a);font-weight:600}\n.tag,.pill{border-radius:99px!important;background:color-mix(in srgb,var(--a) 10%,#fff)!important;border:0!important;color:color-mix(in srgb,var(--a) 75%,#000)!important;padding:2px 10px!important}\n.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:0 0 18px}\n.stats div{background:#fff;border-radius:12px;padding:14px 16px;box-shadow:0 1px 2px rgba(0,0,0,.05),0 10px 26px rgba(0,0,0,.07);border-left:4px solid var(--a)}\n.stats b{display:block;font-size:24px;color:var(--a)}.stats span{font-size:12px;color:#6b7280}\n" });
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname + '/public'));

const PORT = process.env.APP_PORT || 3000;
const HOST = process.env.APP_HOST || '0.0.0.0';
const KASIR = os.hostname();
const rp = n => 'Rp ' + Number(n).toLocaleString('id-ID');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function halaman(isi, aktif, pesan = '') {
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Kasir &mdash; Toko Sumber Rejeki</title><link rel="stylesheet" href="/style.css"></head><body>
  <div class="bar"><div><b>TOKO SUMBER REJEKI</b> <span>&middot; Terminal kasir</span> <code>${esc(KASIR)}</code></div>
  <nav><a href="/" class="${aktif === 'kasir' ? 'on' : ''}">Kasir</a><a href="/riwayat" class="${aktif === 'riwayat' ? 'on' : ''}">Riwayat Struk</a></nav></div>
  ${pesan}${isi}</body></html>`;
}

app.get('/', (req, res) => {
  const kartu = produk.map(p => `<div class="item" data-harga="${p.harga}" data-nama="${esc(p.nama)}">
    <span class="kode">${p.kode}</span><span class="nm">${esc(p.nama)}</span><span class="hg">${rp(p.harga)}</span>
    <div class="qty"><button type="button" data-d="-1">&minus;</button><input name="qty_${p.kode}" value="0" inputmode="numeric"><button type="button" data-d="1">+</button></div></div>`).join('');
  const pesan = req.query.struk ? `<div class="msg">Transaksi tersimpan &mdash; <a href="/struk/${esc(req.query.struk)}">lihat struk ${esc(req.query.struk)}</a></div>` : '';
  res.send(halaman(`<form method="post" action="/transaksi"><div class="wrap"><div class="grid">${kartu}</div>
    <div class="receipt"><h2>TOKO SUMBER REJEKI</h2><div class="c">Jl. Perintis Kemerdekaan</div><hr>
    <div id="isi"></div><hr><div class="l tot"><span>TOTAL</span><span id="total">Rp 0</span></div>
    <label>Uang dibayar<input id="bayar" name="bayar" inputmode="numeric" required></label>
    <div class="l"><span>Kembali</span><span id="kembali">-</span></div><hr>
    <button>BAYAR &amp; CETAK STRUK</button></div></div></form><script src="/kasir.js"></script>`, 'kasir', pesan));
});

app.post('/transaksi', async (req, res) => {
  const item = produk.map(p => ({ ...p, qty: parseInt(req.body['qty_' + p.kode] || 0, 10) })).filter(p => p.qty > 0);
  const total = item.reduce((t, p) => t + p.harga * p.qty, 0);
  const bayar = parseInt(req.body.bayar || 0, 10);
  if (!item.length || bayar < total) return res.status(400).send(halaman('<div class="msg err">Keranjang kosong atau uang kurang. <a href="/">Kembali</a></div>', 'kasir'));
  const id = 'TRX-' + Date.now();
  const struk = { id, waktu: new Date().toISOString(), kasir: KASIR, item, total, bayar, kembali: bayar - total };
  try {
    await simpan(`struk/${id}.json`, JSON.stringify(struk, null, 2), 'application/json');
    res.redirect('/?struk=' + id);
  } catch (e) {
    res.status(500).send(halaman(`<div class="msg err">Struk gagal disimpan ke penyimpanan arsip (${esc(BUCKET)}). ${esc(e.name || '')}: ${esc(e.message)}</div>`, 'kasir'));
  }
});

app.get('/riwayat', async (req, res) => {
  try {
    const objek = await daftar('struk/');
    const baris = objek.slice(0, 50).map(o => { const id = o.Key.replace('struk/', '').replace('.json', '');
      return `<tr><td class="n"><a href="/struk/${id}">${id}</a></td><td>${new Date(o.LastModified).toLocaleString('id-ID')}</td></tr>`; }).join('')
      || '<tr><td colspan="2">Belum ada transaksi.</td></tr>';
    res.send(halaman(`<div class="page"><h3>Riwayat Struk &middot; ${objek.length} transaksi</h3>
      <table><tr><th>No. Transaksi</th><th>Waktu</th></tr>${baris}</table></div>`, 'riwayat'));
  } catch (e) {
    res.status(500).send(halaman(`<div class="msg err">Arsip struk tidak dapat dibaca. ${esc(e.name || '')}: ${esc(e.message)}</div>`, 'riwayat'));
  }
});

app.get('/struk/:id', async (req, res) => {
  try {
    const o = await ambil(`struk/${req.params.id}.json`);
    const s = JSON.parse(await o.Body.transformToString());
    const b = s.item.map(i => `<div class="l"><span>${i.qty} x ${esc(i.nama)}</span><span>${rp(i.harga * i.qty)}</span></div>`).join('');
    res.send(halaman(`<div class="page" style="max-width:380px"><div class="receipt" style="position:static">
      <h2>TOKO SUMBER REJEKI</h2><div class="c">${esc(s.id)}<br>${new Date(s.waktu).toLocaleString('id-ID')}<br>Kasir: ${esc(s.kasir)}</div><hr>
      ${b}<hr><div class="l tot"><span>TOTAL</span><span>${rp(s.total)}</span></div>
      <div class="l"><span>Tunai</span><span>${rp(s.bayar)}</span></div><div class="l"><span>Kembali</span><span>${rp(s.kembali)}</span></div>
      <hr><div class="c">Terima kasih atas kunjungan Anda</div></div><p><a href="/riwayat">&larr; Riwayat</a></p></div>`, 'riwayat'));
  } catch (e) { res.status(404).send(halaman('<div class="msg err">Struk tidak ditemukan.</div>', 'riwayat')); }
});

app.get('/health', (req, res) => res.json({ status: 'ok', replika: KASIR }));
app.listen(PORT, HOST, () => console.log(`POS Kasir berjalan di http://${HOST}:${PORT}`));
