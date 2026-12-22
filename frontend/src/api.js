// Dua mode: server (FastAPI di /api) atau statis (data/clips.json dari GitHub Pages).
const STATIS = import.meta.env.VITE_STATIC === '1'
const BASE = import.meta.env.BASE_URL
let cache = null

async function muatStatis() {
  if (!cache) {
    const r = await fetch(`${BASE}data/clips.json`)
    if (!r.ok) throw new Error('data/clips.json tidak ditemukan')
    cache = await r.json()
  }
  return cache
}

async function ambil(jalur) {
  const r = await fetch(jalur)
  if (!r.ok) throw new Error(`Gagal memuat ${jalur} (${r.status})`)
  return r.json()
}

export const urlMedia = (p) => (p ? `${BASE}${p}` : null)
export const modeStatis = STATIS

export async function getMeta() {
  return STATIS ? (await muatStatis()).meta : ambil('/api/meta')
}

export async function getDaftar() {
  if (!STATIS) return ambil('/api/clips')
  const d = await muatStatis()
  return d.klip.map((k) => ({
    id: k.id, dataset: k.dataset, label_asli: k.label_asli,
    benar: k.benar,
    video: k.video, poster: k.poster, durasi: k.durasi,
  }))
}

export async function getRincian(id) {
  if (!STATIS) return ambil(`/api/clips/${encodeURIComponent(id)}`)
  const k = (await muatStatis()).klip.find((x) => x.id === id)
  if (!k) throw new Error('Klip tidak ditemukan')
  return k
}
