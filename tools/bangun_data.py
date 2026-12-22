"""Membangun data/clips.json dan media untuk demo.

Dua mode:
  python tools/bangun_data.py --contoh
      Membuat 6 klip SINTETIS (pola uji + nada) dengan probabilitas acak
      berlabel contoh. Hanya untuk mencoba tampilan. BUKAN hasil model.
  python tools/bangun_data.py --csv masukan_demo.csv --m1 dataM1/early_m1_MELD.csv
      Membangun dari hasil asli (format kolom ada di konteks.md).

Hanya memakai pustaka standar + numpy, Pillow, matplotlib, dan ffmpeg.
"""
import argparse
import csv
import json
import shutil
import subprocess
import sys
from datetime import date
from pathlib import Path

import numpy as np

AKAR = Path(__file__).resolve().parent.parent
MEDIA = AKAR / "media"
DATA = AKAR / "data"

KELAS = ["anger", "disgust", "fear", "joy", "neutral", "sadness", "surprise"]
SISTEM = ["teks", "audio", "visual", "late_classwise", "early_m1"]
SISTEM_WAJIB = SISTEM[:-1] 
NAMA_SISTEM = {
    "teks": "Teks",
    "audio": "Audio",
    "visual": "Visual",
    "late_classwise": "Late fusion classwise",
    "early_m1": "Early fusion M1",
}
SISTEM_UTAMA = "late_classwise"

def periksa_ffmpeg():
    """Berhenti di awal bila ffmpeg/ffprobe tidak ada, sebelum apa pun dihapus atau ditulis."""
    kurang = [p for p in ("ffmpeg", "ffprobe") if shutil.which(p) is None]
    if kurang:
        sys.exit("BERHENTI: " + " dan ".join(kurang) + " tidak ditemukan di PATH. "
                 "Pasang ffmpeg, buka terminal baru, lalu cek: ffmpeg -version. "
                 "Tidak ada berkas yang diubah.")


def jalankan(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit("Perintah gagal: " + " ".join(map(str, cmd)) + "\n" + r.stderr[-800:])


def kecilkan_video(sumber, tujuan):
    """Encode ulang ke 480 piksel tinggi, H.264, supaya berkas kecil."""
    tujuan.parent.mkdir(parents=True, exist_ok=True)
    jalankan([
        "ffmpeg", "-y", "-loglevel", "error", "-i", str(sumber),
        "-vf", "scale=-2:480", "-c:v", "libx264", "-preset", "veryfast",
        "-crf", "28", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "64k",
        "-ac", "2",  # stereo, hanya untuk pemutaran di peramban (sumber bisa 5.1)
        "-map_chapters", "-1", "-dn",  # buang trek bab/data bawaan sumber
        "-movflags", "+faststart", str(tujuan),
    ])


def punya_audio(video):
    r = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries",
         "stream=codec_type", "-of", "csv=p=0", str(video)],
        capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit(f"ffprobe gagal membaca {video}\n{r.stderr[-800:]}")
    return "audio" in r.stdout


def durasi(video):
    r = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of",
         "csv=p=0", str(video)], capture_output=True, text=True)
    try:
        return round(float(r.stdout.strip()), 2)
    except ValueError:
        sys.exit(f"ffprobe tidak bisa membaca durasi {video}\n{r.stderr[-800:]}")


def buat_thumb(video, tujuan):
    """Gambar mini (JPEG) untuk galeri, supaya galeri tidak memuat puluhan video."""
    tujuan.parent.mkdir(parents=True, exist_ok=True)
    jalankan(["ffmpeg", "-y", "-loglevel", "error", "-ss", "0.5", "-i", str(video),
              "-frames:v", "1", "-vf", "scale=320:-2", "-q:v", "5", str(tujuan)])
    if not tujuan.exists():  # ffmpeg bisa selesai tanpa galat tetapi tanpa gambar (klip < 0,5 dtk)
        sys.exit(f"Gambar mini tidak terbentuk untuk {video}")


def buat_gelombang(video, tujuan):
    """Gambar bentuk gelombang dari trek audio. Kembali False bila tak ada audio."""
    if not punya_audio(video):
        print(f"PERINGATAN: {video.name} tidak punya trek audio, gelombang tidak dibuat")
        return False
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    tmp = tujuan.with_suffix(".tmp.raw")
    jalankan(["ffmpeg", "-y", "-loglevel", "error", "-i", str(video), "-vn",
              "-ac", "1", "-ar", "8000", "-f", "s16le", str(tmp)])
    y = np.fromfile(tmp, dtype="<i2").astype(np.float32) / 32768.0
    tmp.unlink()
    if len(y) == 0:
        sys.exit(f"Trek audio {video} kosong, gelombang tidak bisa dibuat")
    puncak = float(np.abs(y).max())
    if puncak > 0:
        y = y / puncak  # normalkan supaya suara pelan tetap terlihat
    n = 600
    pot = np.array_split(y, n)
    atas = np.array([p.max() for p in pot])
    bawah = np.array([p.min() for p in pot])
    fig, ax = plt.subplots(figsize=(6, 1.2), dpi=120)
    ax.fill_between(np.arange(n), bawah, atas, color="#a9745b", linewidth=0)
    ax.set_xlim(0, n)
    ax.set_ylim(-1, 1)
    ax.axis("off")
    tujuan.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(tujuan, transparent=True, bbox_inches="tight", pad_inches=0.02)
    plt.close(fig)
    return True


def softmax(x):
    e = np.exp(x - np.max(x))
    return e / e.sum()


def lengkapi(k):
    """Tambahkan prediksi dan benar/salah per sistem (None bila probabilitasnya tidak ada)."""
    k["prediksi"] = {s: None if k["prob"][s] is None else KELAS[int(np.argmax(k["prob"][s]))] for s in SISTEM}
    k["benar"] = {s: None if k["prediksi"][s] is None else k["prediksi"][s] == k["label_asli"] for s in SISTEM}
    return k


def tulis_json(klip, meta):
    DATA.mkdir(parents=True, exist_ok=True)
    meta = dict(meta)
    meta.update({
        "kelas": KELAS, "sistem": SISTEM, "nama_sistem": NAMA_SISTEM,
        "sistem_utama": SISTEM_UTAMA, "dibuat": date.today().isoformat(),
        "jumlah_klip": len(klip),
    })
    (DATA / "clips.json").write_text(
        json.dumps({"meta": meta, "klip": klip}, ensure_ascii=False, indent=1),
        encoding="utf-8")
    print(f"Tertulis data/clips.json ({len(klip)} klip)")


# ---------------------------------------------------------------- mode contoh
def mode_contoh():
    from PIL import Image, ImageDraw

    rng = np.random.default_rng(42)
    # (dataset, label asli, kelas yang sengaja diprediksi sistem fusi dan teks)
    rencana = [
        ("MELD", "anger", "anger"), ("MELD", "joy", "joy"), ("MELD", "neutral", "joy"),
        ("MC-EIU", "sadness", "sadness"), ("MC-EIU", "surprise", "neutral"), ("MC-EIU", "neutral", "neutral"),
    ]
    klip = []
    for i, (ds, label, pred) in enumerate(rencana, 1):
        kid = f"contoh_{i:02d}"
        sumber = MEDIA / "clips" / f"_{kid}_asal.mp4"
        sumber.parent.mkdir(parents=True, exist_ok=True)
        jalankan([
            "ffmpeg", "-y", "-loglevel", "error",
            "-f", "lavfi", "-i", "testsrc2=size=640x360:rate=15:duration=4",
            "-f", "lavfi", "-i", f"sine=frequency={330 + 70 * i}:duration=4",
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "veryfast",
            "-crf", "30", "-c:a", "aac", "-shortest", str(sumber)])
        tujuan = MEDIA / "clips" / f"{kid}.mp4"
        kecilkan_video(sumber, tujuan)
        sumber.unlink()
        buat_gelombang(tujuan, MEDIA / "wave" / f"{kid}.png")
        buat_thumb(tujuan, MEDIA / "thumb" / f"{kid}.jpg")

        im = Image.new("RGB", (160, 160), "#e2e8f0")
        d = ImageDraw.Draw(im)
        d.ellipse((40, 24, 120, 104), fill="#a0aec0")
        d.ellipse((20, 100, 140, 220), fill="#a0aec0")
        d.text((48, 134), "wajah\ncontoh", fill="#2d3748")
        (MEDIA / "faces").mkdir(parents=True, exist_ok=True)
        im.save(MEDIA / "faces" / f"{kid}.png")

        idx = KELAS.index(label)
        prob = {}
        for s in SISTEM:
            logit = rng.normal(0, 0.45, 7)
            kuat = 2.2 if s in ("teks", "late_classwise", "early_m1") else 1.0
            logit[idx] += kuat
            if pred != label and s in ("late_classwise", "early_m1", "teks"):
                logit[KELAS.index(pred)] += 3.4
                logit[idx] -= 1.0
            prob[s] = [round(float(v), 4) for v in softmax(logit)]
        klip.append(lengkapi({
            "id": kid, "dataset": ds, "dialog": f"CONTOH-{i}", "ucapan": 1,
            "video": f"media/clips/{kid}.mp4", "poster": f"media/thumb/{kid}.jpg",
            "wajah": f"media/faces/{kid}.png",
            "gelombang": f"media/wave/{kid}.png",
            "transkrip": f"[CONTOH SINTETIS] Ucapan contoh nomor {i}.",
            "konteks": [
                {"pembicara": "Pembicara A" if ds == "MELD" else None,
                 "teks": "[CONTOH SINTETIS] Ucapan sebelumnya pertama."},
                {"pembicara": "Pembicara B" if ds == "MELD" else None,
                 "teks": "[CONTOH SINTETIS] Ucapan sebelumnya kedua."},
            ],
            "konteks_sesudah": [
                {"pembicara": "Pembicara A" if ds == "MELD" else None,
                 "teks": "[CONTOH SINTETIS] Ucapan sesudahnya."},
            ],
            "label_asli": label, "prob": prob,
            "bobot_atensi": {"teks": 0.62, "audio": 0.22, "visual": 0.16},
            "durasi": durasi(tujuan),
        }))
    tulis_json(klip, {
        "contoh": True,
        "judul": "Sistem Pengenalan Emosi Multimodal dalam Percakapan",
        "peringatan": ("DATA CONTOH SINTETIS. Video, wajah, teks, dan probabilitas di sini "
                       "dibuat acak hanya untuk mencoba tampilan. Bukan hasil model."),
    })


# ------------------------------------------------------------------ mode CSV
def baca_konteks_sesudah(folder):
    """{id: [ucapan]} dari konteks_sesudah_*.csv di folder CSV, atau None bila berkasnya tidak ada."""
    berkas = sorted(folder.glob("konteks_sesudah_*.csv"))
    if not berkas:
        print(f"PERINGATAN: tidak ada konteks_sesudah_*.csv di {folder}; ucapan sesudah ditandai tidak tersedia")
        return None
    hasil = {}
    for b in berkas:
        with open(b, encoding="utf-8-sig", newline="") as f:
            for r in csv.DictReader(f):
                hasil[r["id"]] = json.loads(r["konteks_sesudah_json"] or "[]")
    return hasil


def baca_csv(daftar_path):
    baris = []
    for path in daftar_path:
        folder = Path(path).resolve().parent
        sesudah = baca_konteks_sesudah(folder)
        with open(path, encoding="utf-8-sig", newline="") as f:
            for r in csv.DictReader(f):
                # Path di CSV boleh bergaya Windows (\\) dan relatif terhadap folder CSV itu.
                for kolom in ("path_klip", "path_wajah"):
                    v = (r.get(kolom) or "").strip()
                    if v:
                        r[kolom] = str((folder / v.replace("\\", "/")).resolve())
                if sesudah is not None and r["id"] not in sesudah:
                    sys.exit(f"id {r['id']} tidak ada di konteks_sesudah_*.csv di {folder}")
                r["konteks_sesudah"] = None if sesudah is None else sesudah[r["id"]]
                baris.append(r)
    ids = [r["id"] for r in baris]
    dobel = {i for i in ids if ids.count(i) > 1}
    if dobel:
        sys.exit("id ganda di CSV: " + ", ".join(sorted(dobel)[:5]))
    wajib = ["id", "dataset", "dialog", "ucapan", "path_klip", "transkrip", "label_asli"]
    wajib += [f"p_{s}_{c}" for s in SISTEM_WAJIB for c in KELAS]
    kurang = [c for c in wajib if c not in (baris[0].keys() if baris else [])]
    if kurang:
        sys.exit("Kolom wajib tidak ada: " + ", ".join(kurang[:10]) + (" ..." if len(kurang) > 10 else ""))
    return baris


def kunci(dataset, dialog, ucapan):
    return (dataset, str(dialog).strip(), str(ucapan).strip())


def baca_m1(daftar_path):
    """{(dataset, dialog, ucapan): baris} dari early_m1_<MELD|MCEIU>.csv."""
    hasil = {}
    for path in daftar_path:
        nama = Path(path).stem.upper()
        dari_nama = "MC-EIU" if nama.endswith("MCEIU") else "MELD" if nama.endswith("MELD") else None
        with open(path, encoding="utf-8-sig", newline="") as f:
            for r in csv.DictReader(f):
                ds = r.get("dataset") or dari_nama
                if not ds:
                    sys.exit(f"Dataset tidak diketahui untuk {path}: beri kolom dataset atau akhiri nama dengan MELD/MCEIU")
                k = kunci(ds, r["dialog"], r["ucapan"])
                if k in hasil:
                    sys.exit(f"Kunci M1 ganda: {k} di {path}")
                hasil[k] = r
    return hasil


def ambil_prob(r, sistem, kid):
    p = np.array([float(r[f"p_{sistem}_{c}"]) for c in KELAS])
    if abs(p.sum() - 1) > 0.01:
        sys.exit(f"Probabilitas {sistem} untuk {kid} tidak berjumlah 1 (jumlah {p.sum():.4f})")
    return p


def prob_m1(r, m1):
    """Probabilitas early M1 untuk satu klip: dari berkas M1, atau kolom di CSV klip. None bila tak ada."""
    kid = r["id"].strip()
    sumber = []
    b = m1.get(kunci(r["dataset"], r["dialog"], r["ucapan"]))
    if b is not None:
        if b.get("label_asli") and b["label_asli"] != r["label_asli"]:
            sys.exit(f"label_asli M1 berbeda untuk {kid}: {b['label_asli']} != {r['label_asli']}")
        sumber.append(b)
    if all((r.get(f"p_early_m1_{c}") or "").strip() for c in KELAS):
        sumber.append(r)
    if not sumber:
        return None
    p = [ambil_prob(x, "early_m1", kid) for x in sumber]
    if len(p) == 2 and not np.allclose(p[0], p[1], atol=1e-6):
        sys.exit(f"Dua sumber M1 berbeda untuk {kid}")
    return p[0]


def bersihkan_media():
    for sub in ("clips", "faces", "wave", "thumb"):
        shutil.rmtree(MEDIA / sub, ignore_errors=True)
        (MEDIA / sub).mkdir(parents=True, exist_ok=True)


def mode_csv(path_csv, path_m1, kosongkan):
    baris = baca_csv(path_csv)
    m1 = baca_m1(path_m1)
    # Hitung M1 lebih dulu supaya data yang tidak cocok ketahuan sebelum media dihapus.
    p_m1 = {r["id"]: prob_m1(r, m1) for r in baris}
    # Periksa semua sumber SEBELUM menghapus apa pun.
    for r in baris:
        for kolom in ("path_klip", "path_wajah"):
            v = (r.get(kolom) or "").strip()
            if not v:
                continue
            pth = Path(v).resolve()
            if not pth.exists():
                sys.exit(f"{kolom} tidak ditemukan untuk {r['id']}: {v}")
            if MEDIA.resolve() in pth.parents:
                sys.exit(f"{kolom} untuk {r['id']} berada di dalam folder media/ proyek. "
                         "Taruh berkas sumber di luar folder itu (folder dataset asli).")
    if kosongkan:
        bersihkan_media()
    klip = []
    for r in baris:
        kid = r["id"].strip()
        sumber = Path(r["path_klip"])
        if not sumber.exists():
            sys.exit(f"Klip tidak ditemukan: {sumber}")
        if r["label_asli"] not in KELAS:
            sys.exit(f"label_asli tidak dikenal untuk {kid}: {r['label_asli']}")
        tujuan = MEDIA / "clips" / f"{kid}.mp4"
        kecilkan_video(sumber, tujuan)
        ada_audio = buat_gelombang(tujuan, MEDIA / "wave" / f"{kid}.png")
        buat_thumb(tujuan, MEDIA / "thumb" / f"{kid}.jpg")
        wajah = None
        pw = (r.get("path_wajah") or "").strip()
        if pw:
            (MEDIA / "faces").mkdir(parents=True, exist_ok=True)
            ekt = Path(pw).suffix or ".png"
            shutil.copyfile(pw, MEDIA / "faces" / f"{kid}{ekt}")
            wajah = f"media/faces/{kid}{ekt}"
        prob = {}
        for s in SISTEM:
            p = p_m1[r["id"]] if s == "early_m1" else ambil_prob(r, s, kid)
            prob[s] = None if p is None else [round(float(v), 4) for v in p]
        bobot = None
        if all((r.get(f"bobot_{m}") or "").strip() for m in ("teks", "audio", "visual")):
            bobot = {m: float(r[f"bobot_{m}"]) for m in ("teks", "audio", "visual")}
        klip.append(lengkapi({
            "id": kid, "dataset": r["dataset"], "dialog": r["dialog"], "ucapan": r["ucapan"],
            "video": f"media/clips/{kid}.mp4", "poster": f"media/thumb/{kid}.jpg", "wajah": wajah,
            "gelombang": f"media/wave/{kid}.png" if ada_audio else None,
            "transkrip": r["transkrip"],
            "konteks": json.loads(r.get("konteks_json") or "[]"),
            "konteks_sesudah": r["konteks_sesudah"],
            "label_asli": r["label_asli"], "prob": prob, "bobot_atensi": bobot,
            "durasi": durasi(tujuan),
        }))
    tanpa = [k["id"] for k in klip if k["prob"]["early_m1"] is None]
    print(f"Early M1 tersedia: {len(klip) - len(tanpa)} dari {len(klip)} klip")
    if tanpa:
        print("Early M1 belum tersedia: " + ", ".join(tanpa))
    tulis_json(klip, {
        "contoh": False,
        "judul": "Sistem Pengenalan Emosi Multimodal dalam Percakapan",
        "peringatan": "",
    })


def main():
    ap = argparse.ArgumentParser()
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--contoh", action="store_true")
    g.add_argument("--csv", nargs="+", help="satu atau lebih berkas CSV (mis. MELD dan MC-EIU)")
    ap.add_argument("--m1", nargs="*", default=[],
                    help="berkas probabilitas early fusion M1 (early_m1_MELD.csv, early_m1_MCEIU.csv)")
    ap.add_argument("--bersihkan", action="store_true",
                    help="hapus media lama sebelum membangun")
    a = ap.parse_args()
    periksa_ffmpeg()
    if a.contoh:
        if a.bersihkan:
            bersihkan_media()
        mode_contoh()
    else:
        mode_csv(a.csv, a.m1, a.bersihkan)


if __name__ == "__main__":
    main()
