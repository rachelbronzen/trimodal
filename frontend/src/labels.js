// Satu tempat untuk nama dan warna kelas. Ubah di sini bila penamaan di naskah berbeda.
export const NAMA_KELAS = {
  anger: 'marah',
  disgust: 'jijik',
  fear: 'takut',
  joy: 'senang',
  neutral: 'netral',
  sadness: 'sedih',
  surprise: 'terkejut',
}

// Warna aman untuk buta warna (Okabe-Ito); label teks selalu ada di samping warna.
export const WARNA_KELAS = {
  anger: '#D55E00',
  disgust: '#009E73',
  fear: '#CC79A7',
  joy: '#E69F00',
  neutral: '#7B8794',
  sadness: '#0072B2',
  surprise: '#56B4E9',
}

export const SINGKAT_SISTEM = {
  teks: 'Teks',
  audio: 'Audio',
  visual: 'Visual',
  late_classwise: 'Late classwise',
  early_m1: 'Early M1',
}

// Metode yang diberi lencana benar/salah pada kartu galeri.
export const SISTEM_LENCANA = ['late_classwise', 'early_m1']

export const BELUM_ADA = 'belum tersedia'

export const pct = (x) => `${(x * 100).toFixed(1).replace('.', ',')}%`
