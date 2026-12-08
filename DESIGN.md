# Myduit Gweh: UI mengikuti MyDuit Quest asli

Tampilan app UAS ini disamakan dengan MyDuit Quest (https://myduit-quest.vercel.app): tema terang lavender, kartu putih membulat, shadow lembut, dan pulau melayang sebagai pusat Beranda. Fungsionalitas, RBAC, Server Actions, dan database tidak berubah.

## Aturan keras
1. Nol emoji di UI, kode, dan data. Ikon memakai `lucide-react` lewat registry `src/lib/icons.tsx` (kunci ikon disimpan di DB), IconPicker tetap dipakai.
2. Ringan: hanya CSS dan SVG, tanpa three.js dan tanpa gambar raster besar. Animasi menghormati `prefers-reduced-motion`.

## Fondasi visual (`src/app/globals.css`)
- Warna: primary `#9333EA` (ungu), secondary `#6366F1`, success `#22C55E`, warning `#F59E0B`, danger `#F43F5E`, gold `#FBBF24`. Latar `#F8F9FF` dengan blob gradien lavender, indigo, dan peach. Teks `#111827`/`#1F2937`, muted `#6B7280`. Pastel kartu: lav, mint, peach, sky.
- Font: Plus Jakarta Sans (satu keluarga, bobot 600-900 untuk judul dan angka).
- Kartu: putih semi-transparan, radius 24px (hero 32px), shadow berlapis lembut; aksen gradien pastel per jenis kartu (`card-lav|mint|peach|sky`); hover terangkat.
- Tombol: utama navy `#111827` (dengan panah bila aksi lanjut), `accent` ungu bergradien untuk aksi menonjol dan tombol + tengah, `secondary` putih berbingkai, `success`/`danger` bergradien. Tekan = mengecil (scale).
- Input putih, border 2px abu muda, fokus ring ungu. Switch ungu. Segmented abu dengan pil putih.
- Bar: `hp` hijau/kuning/merah dengan kilau, `xp` ungu.

## Komponen
- `components/visuals/Island.tsx` + `IslandParts.tsx` + `island-utils.ts`: pulau melayang SVG. Bangunan naik tingkat: Lv1-2 rumah, Lv3-4 rumah + pagar + pohon, Lv5-6 menara batu, Lv7-9 kastil kecil, Lv10+ kastil besar dengan bendera berkibar. Dekorasi dari achievement milik user (satu achievement, satu dekorasi: lentera, pohon pinus, kincir angin, bendera, kristal, kolam, peti, bunga, panji, air mancur). Suasana mengikuti integritas benteng: AMAN (>70) cerah, awan, kilau; WASPADA (>40) berawan; KRITIS mendung, retakan, kilat, perisai berkedip. Pulau bergoyang halus; koin menyebar setelah mencatat transaksi.
- `components/visuals/IslandStage.tsx`: pembungkus interaktif (popover info level saat bangunan di-tap, bubble status, monster quest tabungan yang mengarah ke /goals).
- `components/ui/*`: Button, Card, HpBar, Form (Field, Input, Select, IconPicker, Segmented, Switch), Modal (bottom sheet terang), RowMenu, Misc (PageHeader, EmptyState, Badge, IconTile pastel, StatTile, SectionTitle).
- `components/art/*`: Avatar (8 karakter), AchievementBadge, BossSigil, HpShield, LevelEmblem, StreakFlame, XpBar, CoinMark, Chest, EmptyArt (ilustrasi empty state), semuanya dengan palet terang.
- `components/game/GameFeedback.tsx`: toast putih, popup +XP ungu, modal level-up/achievement terang dengan konfeti.

## Layout dan navigasi
- HP: bottom nav putih blur: Beranda (/), Statistik (/reports), tombol + ungu besar (/transactions?new=1), Benteng (/budgets), Profil (/profile). Role tanpa fitur tertentu memakai pengganti (Statistik -> Transaksi; Benteng -> Tantangan -> Pengguna; + hanya muncul bila boleh membuat transaksi). Menu lain (dompet, quest, kategori, tantangan, admin) ada di Profil dan di sidebar desktop.
- Desktop (>=1024px): sidebar putih 272px bergaya sama, konten max-width 1024px.
- Beranda pemain: chip level + XP + streak, pulau, kartu Integritas Benteng (sisa/limit total anggaran bulan ini, 100% bila belum ada anggaran), saldo per dompet, Misi hari ini (klaim tantangan), kalender streak 7 hari, grafik pengeluaran 7 hari, top 3 kategori, quest aktif, rak achievement, transaksi terbaru, Tips Mentor harian. Mentor/admin: pulau Guild Hall + ringkasan guild, papan peringkat XP, aktivitas terbaru.
