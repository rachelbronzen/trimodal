// Isi halaman "Tentang tugas akhir". Lengkapi di sini; yang kosong tampil sebagai "belum diisi".
export const IDENTITAS = [
  ['Judul tugas akhir', 'Sistem Multimodal untuk Pengenalan Emosi dalam Percakapan Berbasis Teks, Audio, dan Ekspresi Wajah'],
  ['Nama', 'Rachel Bronzen'],
  ['NRP', '5025231189'],
  ['Departemen', 'Teknik Informatika ITS'],
  ['Dosen pembimbing', 'Ratih Nur Esti Anggraini, S.Kom, M.Sc., Ph.D. & Nurul Fajrin Ariyani, S.Kom, M.Sc.'],
  ['Tahun', '2026'],
]

export const SITASI_MELD = [
  'Poria, S., Hazarika, D., Majumder, N., Naik, G., Cambria, E., & Mihalcea, R. (2019). MELD: A Multimodal Multi-Party Dataset for Emotion Recognition in Conversations. Proceedings of the 57th Annual Meeting of the Association for Computational Linguistics (ACL).',
]
export const SITASI_MCEIU = [
  'Liu, R., Zuo, H., Lian, Z., Xing, X., Schuller, B. W., & Li, H. (2024). Emotion and Intent Joint Understanding in Multimodal Conversation: A Benchmarking Dataset.',
]

// Seluruh data uji (Acc %, Macro-F1 %, MCC), dari laporan audit paket demo.
export const KINERJA = [
  ['Teks', ['68,58', '52,54', '0,5554'], ['48,16', '23,51', '0,1964']],
  ['Audio', ['53,68', '32,79', '0,3119'], ['47,06', '24,12', '0,1892']],
  ['Visual', ['48,77', '18,58', '0,1475'], ['49,46', '21,54', '0,2080']],
  ['Late fusion (seragam)', ['69,89', '50,30', '0,5573'], ['52,79', '24,10', '0,2499']],
  ['Late fusion classwise', ['69,04', '53,01', '0,5597'], ['52,80', '24,10', '0,2501']],
  ['Early fusion M1', ['67,78', '49,34', '0,536'], ['52,87', '25,83', '0,265']],
]

// Akurasi bila selalu menebak netral. Ubah dicek menjadi true setelah dihitung ulang dari data uji.
export const NETRAL = { meld: '48,12', mceiu: '46,15', dicek: false }
