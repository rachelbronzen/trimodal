import { NAMA_KELAS, WARNA_KELAS, SINGKAT_SISTEM, BELUM_ADA, pct } from './labels.js'
import BatangProb from './BatangProb.jsx'

export default function HasilRingkas({ klip, meta, sistem, onSistem, analisisBuka, onToggleAnalisis }) {
  const prob = klip.prob[sistem]
  const idx = prob ? prob.indexOf(Math.max(...prob)) : -1
  const kelas = prob ? meta.kelas[idx] : null
  return (
    <section className="hasil" aria-labelledby="judul-hasil">
      <h2 id="judul-hasil">Hasil</h2>
      <div className="hasil-atas">
        {prob ? (
          <div className="hasil-label" style={{ borderColor: WARNA_KELAS[kelas] }}>
            <span className="hasil-emosi">{NAMA_KELAS[kelas]}</span>
            <span className="hasil-keyakinan">keyakinan {pct(prob[idx])}</span>
          </div>
        ) : <p className="kosong">{meta.nama_sistem[sistem]}: {BELUM_ADA}</p>}
        <label className="pilih-sistem">
          Metode
          <select value={sistem} onChange={(e) => onSistem(e.target.value)}>
            {meta.sistem.map((s) => (
              <option key={s} value={s}>{meta.nama_sistem[s] || SINGKAT_SISTEM[s]}{s === meta.sistem_utama ? ' (utama)' : ''}</option>
            ))}
          </select>
        </label>
      </div>
      {prob && <BatangProb kelas={meta.kelas} prob={prob} judul={meta.nama_sistem[sistem]} />}
      <button className="tombol" aria-expanded={analisisBuka} aria-controls="panel-analisis" onClick={onToggleAnalisis}>
        {analisisBuka ? 'Tutup analisis lengkap' : 'Analisis lengkap'}
      </button>
    </section>
  )
}
