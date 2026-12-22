import { useEffect, useState } from 'react'
import { getMeta, getDaftar, getRincian, modeStatis } from './api.js'
import Galeri from './Galeri.jsx'
import KotakInput from './KotakInput.jsx'
import HasilRingkas from './HasilRingkas.jsx'
import PanelAnalisis from './PanelAnalisis.jsx'
import Tentang from './Tentang.jsx'

export default function App() {
  const [meta, setMeta] = useState(null)
  const [daftar, setDaftar] = useState([])
  const [klip, setKlip] = useState(null)
  const [sistem, setSistem] = useState(null)
  const [analisis, setAnalisis] = useState(false)
  const [galat, setGalat] = useState('')
  const [memuat, setMemuat] = useState(true)
  const [halaman, setHalaman] = useState(window.location.hash)
  const tentang = halaman === '#tentang'

  // Halaman dipilih lewat tanda # di alamat, sehingga jalan di mode server maupun statis.
  useEffect(() => {
    const ganti = () => { setHalaman(window.location.hash); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', ganti)
    return () => window.removeEventListener('hashchange', ganti)
  }, [])

  useEffect(() => {
    Promise.all([getMeta(), getDaftar()])
      .then(([m, d]) => { setMeta(m); setDaftar(d); setSistem(m.sistem_utama) })
      .catch((e) => setGalat(e.message))
      .finally(() => setMemuat(false))
  }, [])

  function pilih(id) {
    setGalat('')
    getRincian(id)
      .then((k) => { setKlip(k); setAnalisis(false) })
      .catch((e) => setGalat(e.message))
  }

  return (
    <div className="app">
      <header className="kepala">
        <h1>{meta?.judul || 'Sistem Pengenalan Emosi Multimodal dalam Percakapan'}</h1>
        <nav className="menu" aria-label="Halaman">
          <a href="#" aria-current={tentang ? undefined : 'page'}>Demo</a>
          <a href="#tentang" aria-current={tentang ? 'page' : undefined}>Tentang tugas akhir</a>
        </nav>
      </header>

      {meta?.contoh && (
        <div className="peringatan" role="alert"><strong>Data contoh.</strong> {meta.peringatan}</div>
      )}
      {galat && <div className="galat" role="alert">{galat}</div>}

      {tentang && <Tentang modeStatis={modeStatis} />}
      {/* Disembunyikan, bukan dibuang, supaya klip yang dipilih tetap ada saat kembali. */}
      <div hidden={tentang}>
      <main className="susunan">
        {meta && <Galeri daftar={daftar} terpilihId={klip?.id} onPilih={pilih} />}
        <div className="kanan">
          <KotakInput klip={klip} memuat={memuat} onJatuh={pilih} />
          {klip && meta && (
            <HasilRingkas
              klip={klip} meta={meta} sistem={sistem} onSistem={setSistem}
              analisisBuka={analisis} onToggleAnalisis={() => setAnalisis((v) => !v)}
            />
          )}
          {klip && meta && analisis && <PanelAnalisis klip={klip} meta={meta} />}
        </div>
      </main>
      </div>

    </div>
  )
}
