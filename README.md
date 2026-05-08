<img src="./ss.jpg" />

# File Transfer (P2P)

Transfer file berbasis browser menggunakan WebSocket sederhana untuk komunikasi antar node dan File System API untuk penyimpanan langsung di perangkat penerima.

## 📋 Prasyarat

* Node.js (server WebSocket)
* Browser modern (Chrome / Edge disarankan)

## 📁 Struktur Proyek

```
.
├── server.js        # WebSocket server (Node.js)
├── sender.html      # UI pengirim
├── receiver.html    # UI penerima
└── README.md
```

## 🚀 Cara Menjalankan

### 1. Jalankan Server

```bash
npm install ws
node server.js
```

Server berjalan di:

```
ws://localhost:3000
```

### 2. Jalankan Aplikasi

* Buka `receiver.html` (penerima)
* Buka `sender.html` (pengirim)
* Klik **Initialize** (penerima)
* Pilih target + file di sender, lalu klik **Send** (pengirim)

## ⚙️ Cara Kerja

* **Register node**: setiap client mendapat ID unik
* **Handshake**: sender mengirim metadata file, receiver menyetujui
* **Chunking**: file dipecah (±1MB) agar hemat memori
* **Streaming**: data dikirim via WebSocket dan disimpan langsung di receiver

## 🔧 Konfigurasi

Jika tidak di localhost, ubah URL WebSocket:

```javascript
const socket = new WebSocket("ws://IP_SERVER:3000");
```

## ⚠️ Catatan

* Untuk penggunaan publik, gunakan **WSS (secure WebSocket)**
* File System API membutuhkan izin pengguna di browser