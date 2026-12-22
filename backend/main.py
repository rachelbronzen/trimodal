"""Backend FastAPI untuk demo pengenalan emosi.

Melayani: /api/* (data), /media/* (klip, wajah, gelombang), dan build React di /
Semua hasil dibaca dari data/clips.json (dihitung sebelumnya). Tidak ada model
yang dijalankan di sini.

Jalankan dari folder demo-emosi:
    uvicorn backend.main:app --port 8000
"""
import json
import os
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

AKAR = Path(__file__).resolve().parent.parent
BERKAS_DATA = AKAR / "data" / "clips.json"
DIST = AKAR / "frontend" / "dist"

app = FastAPI(title="Sistem Pengenalan Emosi Multimodal dalam Percakapan", docs_url="/api/docs", openapi_url="/api/openapi.json")
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("DEMO_CORS", "http://localhost:5173").split(","),
    allow_methods=["GET"],
    allow_headers=["*"],
)


def muat():
    if not BERKAS_DATA.exists():
        raise HTTPException(503, "data/clips.json belum ada. Jalankan tools/bangun_data.py")
    return json.loads(BERKAS_DATA.read_text(encoding="utf-8"))


@app.get("/api/health")
def health():
    d = muat()
    return {"status": "ok", "jumlah_klip": len(d["klip"]), "contoh": d["meta"].get("contoh", False)}


@app.get("/api/meta")
def meta():
    return muat()["meta"]


@app.get("/api/clips")
def daftar_klip():
    """Daftar ringkas untuk galeri (tanpa probabilitas lengkap)."""
    d = muat()
    return [
        {
            "id": k["id"], "dataset": k["dataset"], "label_asli": k["label_asli"],
            "benar": k["benar"],
            "video": k["video"], "poster": k.get("poster"), "durasi": k.get("durasi"),
        }
        for k in d["klip"]
    ]


@app.get("/api/clips/{klip_id}")
def rincian_klip(klip_id: str):
    for k in muat()["klip"]:
        if k["id"] == klip_id:
            return k
    raise HTTPException(404, "Klip tidak ditemukan")


app.mount("/media", StaticFiles(directory=AKAR / "media"), name="media")

if DIST.exists():
    app.mount("/assets", StaticFiles(directory=DIST / "assets"), name="assets")

    @app.get("/{jalur:path}")
    def spa(jalur: str):
        berkas = DIST / jalur
        if jalur and berkas.is_file() and DIST in berkas.resolve().parents:
            return FileResponse(berkas)
        return FileResponse(DIST / "index.html")
