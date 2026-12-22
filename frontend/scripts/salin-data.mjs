// Menyalin data/clips.json dan media/ ke public/ untuk build statis (GitHub Pages).
import { cpSync, rmSync, mkdirSync, existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const akar = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const publik = join(akar, 'frontend', 'public')
if (!existsSync(join(akar, 'data', 'clips.json'))) {
  console.error('data/clips.json tidak ada. Jalankan tools/bangun_data.py dulu.')
  process.exit(1)
}
const data = JSON.parse(readFileSync(join(akar, 'data', 'clips.json'), 'utf8'))
// Build statis bersifat publik (GitHub Pages): hanya data sintetis yang boleh.
if (data.meta.contoh !== true) {
  console.error('BERHENTI: data/clips.json berisi data ASLI. Build statis hanya untuk data sintetis (--contoh --bersihkan).')
  process.exit(1)
}
rmSync(join(publik, 'data'), { recursive: true, force: true })
rmSync(join(publik, 'media'), { recursive: true, force: true })
mkdirSync(join(publik, 'data'), { recursive: true })
cpSync(join(akar, 'data', 'clips.json'), join(publik, 'data', 'clips.json'))
// Salin hanya media yang dipakai clips.json, supaya sisa berkas lain di media/ tidak ikut.
for (const k of data.klip) {
  for (const p of [k.video, k.poster, k.wajah, k.gelombang]) {
    if (p) cpSync(join(akar, p), join(publik, p), { recursive: true })
  }
}
console.log('Data dan media disalin ke frontend/public')
