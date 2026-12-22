import { useMemo, useState } from 'react'
import { NAMA_KELAS, WARNA_KELAS } from './labels.js'
import { urlMedia } from './api.js'

export default function Galeri({ daftar, terpilihId, onPilih }) {
  const [dataset, setDataset] = useState('semua')
  const [kelas, setKelas] = useState('semua')

  const datasetAda = useMemo(() => ['semua', ...new Set(daftar.map((k) => k.dataset))], [daftar])
  const kelasAda = useMemo(() => ['semua', ...Object.keys(NAMA_KELAS).filter((c) => daftar.some((k) => k.label_asli === c))], [daftar])
  const tampil = daftar.filter((k) => (dataset === 'semua' || k.dataset === dataset) && (kelas === 'semua' || k.label_asli === kelas))

  return (
    <section className="galeri" aria-labelledby="judul-galeri">
      <h2 id="judul-galeri">Galeri klip</h2>
      <p className="petunjuk">Seret satu klip ke kotak di kanan atau tekan klip!</p>

      <div className="filter" role="group" aria-label="Filter dataset">
        {datasetAda.map((d) => (
          <button key={d} className={`chip${dataset === d ? ' aktif' : ''}`} aria-pressed={dataset === d} onClick={() => setDataset(d)}>
            {d === 'semua' ? 'Semua dataset' : d}
          </button>
        ))}
      </div>
      <div className="filter" role="group" aria-label="Filter emosi sebenarnya">
        {kelasAda.map((c) => (
          <button key={c} className={`chip${kelas === c ? ' aktif' : ''}`} aria-pressed={kelas === c} onClick={() => setKelas(c)}>
            {c !== 'semua' && <span className="titik" style={{ background: WARNA_KELAS[c] }} aria-hidden="true" />}
            {c === 'semua' ? 'Semua emosi' : NAMA_KELAS[c]}
          </button>
        ))}
      </div>

      {tampil.length === 0 && <p className="kosong">Tidak ada klip untuk filter ini.</p>}
      <ul className="kartu-daftar">
        {tampil.map((k) => (
          <li key={k.id}>
            <div
              className={`kartu${terpilihId === k.id ? ' dipilih' : ''}`}
              draggable
              tabIndex={0}
              role="button"
              aria-label={`Klip ${k.id}, ${k.dataset}, emosi sebenarnya ${NAMA_KELAS[k.label_asli]}`}
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', k.id)
                e.dataTransfer.effectAllowed = 'copy'
              }}
              onClick={() => onPilih(k.id)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPilih(k.id) } }}
            >
              {k.poster
                ? <img src={urlMedia(k.poster)} alt="" loading="lazy" draggable={false} />
                : <video src={`${urlMedia(k.video)}#t=0.5`} preload="metadata" muted playsInline draggable={false} />}
              <div className="kartu-info">
                <span className="lencana">{k.dataset}</span>
                <span className="kartu-id">{k.id}</span>
                <span className="kartu-durasi">{k.durasi ? `${k.durasi.toFixed(1).replace('.', ',')} dtk` : ''}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
