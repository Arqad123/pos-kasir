# POS Kasir — Toko Sumber Rejeki

Aplikasi Point of Sale (Node.js + Express). Setiap transaksi disimpan sebagai **struk JSON**
di Cloud Object Storage S3 (RustFS), sehingga semua replika aplikasi membaca data yang sama.
Bilah atas menampilkan nama terminal (replika) yang melayani permintaan.

## Login
Akun awal: **admin / admin123** (bisa membuka Panel Admin) dan **user / user123**.
Data pengguna dan log aktivitas disimpan di `DATA_DIR/db.json`. Panel Admin menampilkan aktivitas secara langsung (real-time).

## Kebutuhan
- Node.js 20 atau lebih baru
- Object Storage S3 (RustFS) dengan bucket **pos-arsip**

## Menjalankan tanpa Docker
```
npm install
npm start
```
Aplikasi berjalan di port **3000**. Endpoint uji beban: `/` dan `/health`.

## Tugas
Repository ini **belum memiliki Dockerfile** dan **konfigurasinya belum benar**.
