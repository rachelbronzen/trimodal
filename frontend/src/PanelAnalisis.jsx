import { NAMA_KELAS, SINGKAT_SISTEM, BELUM_ADA, pct } from './labels.js'
import BatangProb from './BatangProb.jsx'
import { urlMedia } from './api.js'

function Langkah({ no, judul, penjelasan, children }) {
  return (
    <section className="langkah" aria-labelledby={`l${no}`}>
      <h3 id={`l${no}`}><span className="no">{no}</span>{judul}</h3>
      {penjelasan && <p className="penjelasan">{penjelasan}</p>}
      {children}
    </section>
  )
}

// daftar null berarti datanya tidak disertakan; daftar kosong berarti memang tidak ada ucapan.
function DaftarUcapan({ penanda, daftar }) {
  return (
    <div className="konteks-blok">
      <span className="konteks-penanda">{penanda}</span>
      {!daftar ? <p className="kosong">Data ucapan {penanda}nya tidak tersedia.</p>
        : daftar.length === 0 ? <p className="kosong">Tidak ada ucapan {penanda}nya.</p>
          : (
            <ul className="konteks">
              {daftar.map((u, i) => (
                <li key={i}>{u.pembicara && <strong>{u.pembicara}: </strong>}{u.teks}</li>
              ))}
            </ul>
          )}
    </div>
  )
}

function Peta({ meta, klip }) {
  return (
    <div className="peta-bungkus">
      <table className="peta">
        <caption className="sr-saja">Probabilitas tiap kelas menurut tiap metode</caption>
        <thead>
          <tr>
            <th scope="col">Kelas</th>
            {meta.sistem.map((s) => <th scope="col" key={s}>{SINGKAT_SISTEM[s]}</th>)}
          </tr>
        </thead>
        <tbody>
          {meta.kelas.map((c, i) => (
            <tr key={c}>
              <th scope="row">{NAMA_KELAS[c]}</th>
              {meta.sistem.map((s) => {
                if (!klip.prob[s]) return <td key={s} className="kosong">–</td>
                const p = klip.prob[s][i]
                const maks = klip.prob[s].indexOf(Math.max(...klip.prob[s])) === i
                return (
                  <td key={s} className={maks ? 'maks' : ''} style={{ background: `rgba(214,112,139,${(p * 0.7).toFixed(3)})` }}>
                    {pct(p)}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Prediksi</th>
            {meta.sistem.map((s) => (
              <td key={s}>
                {klip.prediksi[s] ? (
                  <>
                    {NAMA_KELAS[klip.prediksi[s]]}
                    <span className={klip.benar[s] ? 'ok' : 'salah'}> {klip.benar[s] ? '✓' : '✗'}</span>
                  </>
                ) : <span className="kosong">{BELUM_ADA}</span>}
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  )
}

export default function PanelAnalisis({ klip, meta }) {
  const utama = meta.sistem_utama
  const b = klip.bobot_atensi
  const fusi = meta.sistem.filter((s) => s.startsWith('late') || s.startsWith('early'))
  return (
    <div id="panel-analisis" className="panel-analisis">
      <Langkah no={1} judul="Konteks dialog" penjelasan="Model teks membaca 2 ucapan sebelum dan 2 ucapan sesudah kalimat ini dalam dialog yang sama.">
        <DaftarUcapan penanda="sebelum" daftar={klip.konteks} />
        <DaftarUcapan penanda="sesudah" daftar={klip.konteks_sesudah} />
      </Langkah>

      <Langkah no={2} judul="Teks" penjelasan="Kalimat yang diucapkan, dan tebakan model teks saja.">
        <blockquote className="transkrip">{klip.transkrip}</blockquote>
        <BatangProb kelas={meta.kelas} prob={klip.prob.teks} judul="Teks" />
      </Langkah>

      <Langkah no={3} judul="Audio" penjelasan="Suara ucapan yang dibaca model audio">
        <audio controls src={urlMedia(klip.video)} preload="none" />
        {klip.gelombang && <img className="gelombang" src={urlMedia(klip.gelombang)} alt="Bentuk gelombang suara" />}
        <BatangProb kelas={meta.kelas} prob={klip.prob.audio} judul="Audio" />
      </Langkah>

      <Langkah no={4} judul="Visual" penjelasan="Wajah yang dipakai model.">
        <div className="visual-baris">
          {klip.wajah ? <img className="wajah" src={urlMedia(klip.wajah)} alt="Wajah yang dipakai model visual" /> : <p className="kosong">Gambar wajah tidak tersedia.</p>}
          <BatangProb kelas={meta.kelas} prob={klip.prob.visual} judul="Visual" />
        </div>
      </Langkah>

      <Langkah no={5} judul="Fusi" penjelasan="Tiga modalitas digabung menjadi satu keputusan.">
        <Peta meta={meta} klip={klip} />
        {b && (
          <div className="atensi">
            <p className="penjelasan">Bobot atensi: seberapa besar tiap modalitas mempengaruhi keputusan akhir pada ucapan ini.</p>
            <div className="atensi-batang" role="img" aria-label={`Bobot atensi: teks ${pct(b.teks)}, audio ${pct(b.audio)}, visual ${pct(b.visual)}`}>
              <span className="a-teks" style={{ flexGrow: b.teks }}>Teks {pct(b.teks)}</span>
              <span className="a-audio" style={{ flexGrow: b.audio }}>Audio {pct(b.audio)}</span>
              <span className="a-visual" style={{ flexGrow: b.visual }}>Visual {pct(b.visual)}</span>
            </div>
          </div>
        )}
      </Langkah>

      <Langkah no={6} judul="Kunci jawaban">
        <p>
          Emosi sebenarnya (label dataset): <strong>{NAMA_KELAS[klip.label_asli]}</strong>.<br />
          Metode utama, {meta.nama_sistem[utama]},
          memprediksi <strong>{NAMA_KELAS[klip.prediksi[utama]]}</strong>:{' '}
          <span className={klip.benar[utama] ? 'ok' : 'salah'}>{klip.benar[utama] ? 'benar' : 'salah'}</span>.
        </p>
        <ul className="ringkas-benar">
          {fusi.map((s) => (
            <li key={s}>
              {meta.nama_sistem[s]}:{' '}
              {klip.prediksi[s]
                ? <>{NAMA_KELAS[klip.prediksi[s]]} <span className={klip.benar[s] ? 'ok' : 'salah'}>{klip.benar[s] ? '✓' : '✗'}</span></>
                : <span className="kosong">{BELUM_ADA}</span>}
            </li>
          ))}
        </ul>
      </Langkah>

    </div>
  )
}
