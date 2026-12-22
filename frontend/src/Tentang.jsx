import { IDENTITAS, SITASI_MELD, SITASI_MCEIU, KINERJA, NETRAL } from './tentang.js'

const Kosong = () => <em className="belumisi">belumisi</em>

export default function Tentang({ modeStatis }) {
  return (
    <main className="tentang">
      <section>
        <h2>Tugas akhir</h2>
        <dl className="identitas">
          {IDENTITAS.map(([nama, isi]) => (
            <div key={nama}><dt>{nama}</dt><dd>{isi || <Kosong />}</dd></div>
          ))}
        </dl>
      </section>

      <section>
        <h2>Website Sistem Pengenalan Emosi Multimodal dalam Percakapan</h2>
        <p>
          Website ini untuk memperlihatkan hasiltugas akhir tentang pengenalan emosi dalam percakapan. Modalitas teks, suara, dan wajah
          yang digabung untuk menebak emosi satu ucapan dalam dialog.
        </p>
        <p className="peringatan">
          Hasil dari website ini telah dihitung sebelumnya oleh model hasil penelitian.
        </p>
      </section>

      <section>
        <h2>Klip di galeri</h2>
        <p>
          56 klip dari data uji (28 MELD, 28 MC-EIU), dipilih agar mencakup contoh benar dan salah.
        </p>
      </section>

      <section>
        <h2>Kinerja pada seluruh data uji</h2>
        <div className="peta-bungkus">
          <table className="peta">
            <thead>
              <tr><th rowSpan={2} scope="col">Sistem</th><th colSpan={3} scope="colgroup">MELD</th><th colSpan={3} scope="colgroup">MC-EIU</th></tr>
              <tr>{['Acc', 'Macro-F1', 'MCC', 'Acc', 'Macro-F1', 'MCC'].map((n, i) => <th scope="col" key={i}>{n}</th>)}</tr>
            </thead>
            <tbody>
              {KINERJA.map(([nama, meld, mceiu]) => (
                <tr key={nama}>
                  <th scope="row">{nama}</th>
                  {[...meld, ...mceiu].map((v, i) => <td key={i}>{v}</td>)}
                </tr>
              ))}
              <tr>
                <th scope="row">Selalu menebak netral (baseline)</th>
                {[NETRAL.meld, '–', '–', NETRAL.mceiu, '–', '–'].map((v, i) => <td key={i}>{v}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
        <p className="penjelasan">
          Klip di galeri dipilih sebagian benar dan sebagian salah, jadi bukan ukuran akurasi.
        </p>
      </section>

      <section>
        <h2>Keterbatasan</h2>
        <ul>
          <li>Tidak bisa mengunggah video sendiri.</li>
          <li>Wajah yang ditampilkan belum tentu wajah pembicara.</li>
        </ul>
      </section>

      <section>
        <h2>Sitasi dataset dan hak cipta</h2>
        <h3>MELD</h3>
        <ul>{SITASI_MELD.map((s) => <li key={s}>{s}</li>)}</ul>
        <h3>MC-EIU</h3>
        {SITASI_MCEIU.length ? <ul>{SITASI_MCEIU.map((s) => <li key={s}>{s}</li>)}</ul> : <p><Kosong /></p>}
        <p className="penjelasan">
          Klip berasal dari serial TV dan dipakai untuk penelitian. MC-EIU berlisensi CC BY-NC 4.0 (non-komersial).
        </p>
      </section>
    </main>
  )
}
