import { NAMA_KELAS, WARNA_KELAS, pct } from './labels.js'

// Tujuh batang probabilitas dengan urutan kelas tetap. Label selalu berupa teks.
export default function BatangProb({ kelas, prob, judul }) {
  const maks = prob.indexOf(Math.max(...prob))
  return (
    <div className="batang" role="img" aria-label={`${judul || 'Probabilitas'}: ${kelas.map((k, i) => `${NAMA_KELAS[k]} ${pct(prob[i])}`).join(', ')}`}>
      {kelas.map((k, i) => (
        <div key={k} className={`batang-baris${i === maks ? ' terpilih' : ''}`}>
          <span className="batang-nama">{NAMA_KELAS[k]}</span>
          <span className="batang-jalur">
            <span className="batang-isi" style={{ width: `${Math.max(prob[i] * 100, 0.5)}%`, background: WARNA_KELAS[k] }} />
          </span>
          <span className="batang-nilai">{pct(prob[i])}</span>
        </div>
      ))}
    </div>
  )
}
