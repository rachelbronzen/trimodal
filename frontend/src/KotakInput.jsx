import { useEffect, useRef, useState } from 'react'
import { urlMedia } from './api.js'

export default function KotakInput({ klip, memuat, onJatuh }) {
  const [diatas, setDiatas] = useState(false)
  const videoRef = useRef(null)

  useEffect(() => {
    if (klip && videoRef.current) {
      videoRef.current.currentTime = 0
      videoRef.current.play().catch(() => {}) // pemutaran otomatis bisa ditolak peramban; pengguna masih bisa menekan putar
    }
  }, [klip?.id])

  return (
    <section
      className={`kotak-input${diatas ? ' di-atas' : ''}${klip ? ' terisi' : ''}`}
      aria-labelledby="judul-input"
      onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; setDiatas(true) }}
      onDragLeave={() => setDiatas(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDiatas(false)
        const id = e.dataTransfer.getData('text/plain')
        if (id) onJatuh(id)
      }}
    >
      <h2 id="judul-input">Input</h2>
      {!klip && (
        <div className="kosong-besar">
          <p className="kosong-judul">{memuat ? 'Memuat…' : 'Letakkan klip di sini'}</p>
          <p>Seret kartu dari galeri ke kotak ini.</p>
        </div>
      )}
      {klip && (
        <>
          <video ref={videoRef} key={klip.id} src={urlMedia(klip.video)} controls playsInline />
          <p className="meta-klip">{klip.dataset} · {klip.id} · dialog {klip.dialog}, ucapan {klip.ucapan}</p>
        </>
      )}
    </section>
  )
}
