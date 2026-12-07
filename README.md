# POS Kasir — Toko Sumber Rejeki

Aplikasi Point of Sale (Node.js + Express). Setiap transaksi disimpan sebagai **struk JSON**
di Cloud Object Storage S3 (RustFS), sehingga semua replika aplikasi membaca data yang sama.
Bilah atas menampilkan nama terminal (replika) yang melayani permintaan.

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
