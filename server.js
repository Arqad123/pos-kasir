require('dotenv').config();
const express = require('express');
const os = require('os');
const produk = require('./data/produk.json');
const { simpan, daftar, ambil, BUCKET } = require('./lib/storage');

const app = express();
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
