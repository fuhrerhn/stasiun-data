"""Membuat daftar jalur dan sesi untuk aplikasi dari roadmap di spreadsheet.

Masukan : tab Silabus di file roadmap (hanya dibaca, tidak pernah diubah)
Keluaran: src/lessons/catalog.json              (publik, tanpa tanggal)
          tools/private/schedule-template.json  (pribadi, hanya untuk database)

Jalankan: python tools/build_catalog.py
Lokasi file roadmap bisa diganti lewat variabel lingkungan ROADMAP_FILE.
"""
import json
import os
import re
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent.parent
ROADMAP = Path(os.environ.get("ROADMAP_FILE", Path.home() /
               "Documents/Claude AI/Claude/Karier/Roadmap Data Scientist 2026-2027.xlsx"))
MONTHS = ("Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember").split()

# Sesi yang sudah punya materi sendiri di src/lessons, beserta kategorinya.
LESSON_LANES = {
    "m1-s1": "py", "m1-s2": "py", "m1-s3": "py",
    "m2-s1": "sql", "m2-s2": "sql", "m2-s3": "sql", "m2-s4": "sql", "m2-s5": "sql",
    "m3-s1": "proyek", "m3-s2": "proyek", "m3-s3": "proyek", "m3-s4": "proyek",
    "m4-s1": "proyek", "m4-s2": "proyek", "m4-s3": "proyek", "m4-s4": "proyek",
    "m5-s1": "umum", "m5-s3": "umum",
    "m6-s1": "ml", "m6-s3": "ml",
}
# Kategori sesi lain mengikuti awalan judulnya. Yang tidak ada di sini masuk "ml".
LANE_BY_PREFIX = {
    "py": ("freeCodeCamp", "Engineering", "API", "Docker", "CI/CD"),
    "sql": ("SQL",),
    "proyek": ("Proyek", "Dashboard", "Capstone", "Portofolio"),
    "umum": ("Bisnis", "Business analyst", "Bahasa", "Karier", "Review", "Lebaran", "Evaluasi", "TA", "Rencana", "Kerja tim"),
}

SMALL_WORDS = {"di", "ke", "dari", "dan", "yang", "untuk", "dengan", "tanpa", "dalam",
               "pada", "vs", "atau", "saat", "sebagai", "per", "of"}
KEEP_AS_IS = {"sklearn", "src", "pandas"}

# Fase di spreadsheet menjadi jalur dan tahap di aplikasi.
STAGES = {
    "Python dan pandas": ("data-analyst", "Data Analyst", "Python, SQL, proyek Olist, lalu dashboard"),
    "SQL": ("data-analyst", "Data Analyst", "Python, SQL, proyek Olist, lalu dashboard"),
    "Proyek Olist": ("data-analyst", "Data Analyst", "Python, SQL, proyek Olist, lalu dashboard"),
    "Dashboard": ("data-analyst", "Data Analyst", "Python, SQL, proyek Olist, lalu dashboard"),
    "Karier dan evaluasi": ("data-analyst", "Data Analyst", "Python, SQL, proyek Olist, lalu dashboard"),
    "Statistik inti": ("data-scientist", "Statistik Inti", "Peluang, uji hipotesis, dan regresi"),
    "ML klasik": ("data-scientist", "Machine Learning Klasik", "Model, evaluasi, dan rekayasa fitur"),
    "A/B test": ("data-scientist", "A/B Testing", "Desain eksperimen dan analisis hasil"),
    "Forecasting": ("data-scientist", "Forecasting", "Metode naive, baseline, dan validasi waktu"),
    "Penutup": ("data-scientist", "Portofolio dan Evaluasi", "Uji ulang proyek dan rencana lanjutan"),
    "DS lanjutan": ("data-scientist", "Data Science Lanjutan", "Aljabar linear, deep learning, NLP, dan graph"),
    "Risk dan fraud": ("risk-fraud", "Risk and Fraud", "Deteksi fraud, aturan transaksi, dan credit scoring"),
    "ML engineering": ("ml-engineer", "Rekayasa Machine Learning", "API, Docker, CI/CD, dan pemantauan"),
    "AI terapan": ("ml-engineer", "Penerapan AI", "LLM, RAG, dan pengujiannya"),
    "Capstone": ("ml-engineer", "Proyek Akhir", "Menggabungkan semua bagian menjadi satu sistem"),
    "Sertifikat": ("python-certification", "Sertifikasi Python", "Persiapan ujian freeCodeCamp"),
}
# Jalur utama: semua sesi berurutan menurut tanggal, sama dengan spreadsheet.
FULL_PLAN = ("full-plan", "Rencana Lengkap", "Semua materi berurutan dari Python sampai proyek akhir", "sql",
             "Urutannya sama dengan spreadsheet. Disarankan.")
TRACKS = [
    ("data-analyst", "Data Analyst", "Python, SQL, proyek Olist, lalu dashboard", "py", "Bagian pertama dari Rencana Lengkap."),
    ("data-scientist", "Data Scientist", "Statistik, machine learning, dan A/B testing", "ml",
     "Disarankan setelah jalur Data Analyst."),
    ("risk-fraud", "Risk and Fraud Analyst", "Deteksi fraud, aturan transaksi, dan credit scoring", "proyek",
     "Disarankan setelah tahap Machine Learning Klasik."),
    ("ml-engineer", "Machine Learning Engineer", "API, Docker, MLOps, dan penerapan AI", "umum",
     "Opsional, setelah jalur Data Scientist."),
    ("python-certification", "Sertifikasi Python", "Persiapan ujian freeCodeCamp", "umum",
     "Bisa dikerjakan bersama jalur lain."),
]

# Tanggal pribadi di dalam kalimat diganti dengan sebutan umum sebelum dipublikasikan.
PUBLIC_WORDING = [
    (r"dibandingkan dengan tes \d+ \w+", "dibandingkan dengan tes awal"),
    (r"dibandingkan dengan \d+ (?:%s)" % "|".join(MONTHS), "dibandingkan dengan rekaman awal"),
    (r" \([^)]*per \d+ \w+\)", ""),
]
PRIVATE = re.compile(r"umrah|\b\d{1,2} (?:%s)\b|\b20\d\d-\d\d" % "|".join(m[:3] for m in MONTHS), re.I)


def title_case(text):
    """Huruf kapital di tiap kata, kecuali kata tugas dan nama yang punya bentuk sendiri."""
    words = []
    for i, word in enumerate(text.split()):
        core = word.strip("(),:")
        if core in KEEP_AS_IS or re.fullmatch(r"v\d+", core) or any(c.isupper() for c in core[1:]):
            words.append(word)
        elif core.lower() in SMALL_WORDS and i:
            words.append(word.lower())
        else:
            words.append("-".join(p[:1].upper() + p[1:] for p in word.split("-")))
    return " ".join(words)


def public_text(text):
    for pattern, replacement in PUBLIC_WORDING:
        text = re.sub(pattern, replacement, text)
    return text


def lane_of(sid, title):
    if sid in LESSON_LANES:
        return LESSON_LANES[sid]
    return next((lane for lane, prefixes in LANE_BY_PREFIX.items() if title.startswith(prefixes)), "ml")


def review_questions(goal):
    """Ambil "(1) ... (2) ... (3) ..." dari tugas review."""
    part = re.split(r"Lalu ulangi|Setelah itu|\(B\)", goal[goal.find("(1)"):])[0]
    return [q.strip() for q in re.split(r"\(\d\)", part) if q.strip()]


def read_roadmap():
    """Baca semua baris Silabus menjadi daftar dictionary."""
    sheet = openpyxl.load_workbook(ROADMAP, read_only=True, data_only=True)["Silabus"]
    rows = sheet.iter_rows(values_only=True)
    header = next(rows)
    for values in rows:
        row = dict(zip(header, values))
        if not row["Kegiatan"]:
            continue
        code = str(row["Sesi"]).lower()
        row["id"] = code if code.startswith("f") else f"m{row['Minggu']}-{code}"
        row["skipped"] = row["Status"] == "Dilewati"
        if not row["skipped"]:
            day, month, year = re.search(r"(\d+) (\w+) (\d{4})", row["Tanggal"]).groups()
            row["day"] = f"{year}-{MONTHS.index(month) + 1:02d}-{int(day):02d}"
            row["start"], row["end"] = [t.replace(".", ":") for t in re.findall(r"\d\d\.\d\d", row["Jam (WIB)"])]
        yield row


def source_of(row):
    """Sumber belajar. "Bahan sendiri" diganti dengan nama bahannya."""
    part = (row["Bagian"] or "").split(" | Udemy")[0]
    if row["Sumber"] and row["Sumber"] != "Bahan sendiri":
        return {"name": row["Sumber"], "part": part, "url": row["Link"] or ""}
    return {"name": part, "part": "", "url": row["Link"] or ""} if part and part != "Tidak ada" else None


def make_session(row):
    sid, title = row["id"], row["Kegiatan"]
    to_minutes = lambda t: int(t[:2]) * 60 + int(t[3:])
    is_rest = row["Tugas"] == "Istirahat."
    item = {
        "title": title if sid in LESSON_LANES else title_case(title),
        "lane": lane_of(sid, title),
        "minutes": 0 if is_rest else to_minutes(row["end"]) - to_minutes(row["start"]),
    }
    if sid in LESSON_LANES:
        return item  # Tujuan dan bahannya ada di file materi.
    if is_rest:
        return {**item, "rest": True}
    item["goal"], item["done"] = public_text(row["Tugas"]), public_text(row["Selesai jika"])
    if source_of(row):
        item["source"] = source_of(row)
    if "Udemy:" in (row["Bagian"] or ""):
        item["udemy"] = row["Bagian"].split("Udemy: ")[1]
    if row["Jalur"] == "Opsional":
        item["optional"] = True
    return item


def main():
    rows = list(read_roadmap())
    # Pertanyaan review lama ikut disimpan, karena review berikutnya mengulangnya.
    reviews = {str(r["Minggu"]): review_questions(r["Tugas"]) for r in rows if r["Kegiatan"].startswith("Review minggu")}

    active = sorted((r for r in rows if not r["skipped"]), key=lambda r: (r["day"], r["start"]))
    stages, public, schedule, events = {}, {}, {}, []
    for row in active:
        if row["Kegiatan"].startswith("Cadangan"):
            events.append({"from": row["day"], "to": row["day"], "start": row["start"], "label": row["Kegiatan"]})
            continue
        track, stage, about = STAGES[row["Fase"]]
        stages.setdefault((track, stage), {"name": stage, "about": about, "sessions": []})["sessions"].append(row["id"])
        public[row["id"]] = make_session(row)
        schedule[row["id"]] = [row["day"], row["start"], row["end"]]
    events.append({"from": "2027-01-13", "to": "2027-01-28", "label": "Umrah", "icon": "plane", "note": "Tanpa sesi belajar"})

    # Di Rencana Lengkap, sesi sertifikasi hari Minggu masuk ke tahap yang sedang berjalan.
    plan = []
    for row in active:
        if row["id"] not in public:
            continue
        name, about = STAGES[row["Fase"]][1:]
        if row["Fase"] != "Sertifikat" and (not plan or plan[-1]["name"] != name):
            plan.append({"name": name, "about": about, "sessions": []})
        plan[-1]["sessions"].append(row["id"])
    assert [sid for stage in plan for sid in stage["sessions"]] == list(schedule), "urutan tidak sama dengan tanggal"

    plan_id, plan_name, plan_about, plan_color, plan_advice = FULL_PLAN
    tracks = [{"id": plan_id, "name": plan_name, "about": plan_about, "color": plan_color, "advice": plan_advice, "stages": plan}]
    tracks += [{"id": tid, "name": name, "about": about, "color": color, "advice": advice,
               "stages": [stage for (t, _), stage in stages.items() if t == tid]}
              for tid, name, about, color, advice in TRACKS]
    text = json.dumps({"tracks": tracks, "sessions": public, "reviews": reviews}, ensure_ascii=False, indent=1)
    leak = PRIVATE.search(text)
    if leak:
        raise SystemExit(f"Tanggal pribadi masih ada di katalog publik: ...{text[max(0, leak.start() - 60):leak.end() + 20]}")
    (ROOT / "src/lessons/catalog.json").write_text(text, encoding="utf-8")
    (ROOT / "tools/private/schedule-template.json").write_text(
        json.dumps({"sessions": schedule, "events": events}, ensure_ascii=False), encoding="utf-8")
    for t in tracks:
        print(t["id"], [(s["name"], len(s["sessions"])) for s in t["stages"]])


if __name__ == "__main__":
    main()
