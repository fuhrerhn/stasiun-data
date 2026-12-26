# Dijalankan sekali saat Python di browser siap.
# Menyediakan run_code(): menjalankan kode pengguna, menangkap teks dan grafik,
# lalu membandingkan hasil fungsi dengan jawaban yang diharapkan.
import ast
import base64
import contextlib
import io
import json
import math
import os
import sys
import traceback
import warnings

os.environ["MPLBACKEND"] = "AGG"  # Grafik digambar menjadi PNG, bukan jendela.
FILE_NAME = "latihan.py"
MAX_TEXT = 60_000


def _no_input(prompt=""):
    raise RuntimeError("input() tidak tersedia di sini. Tulis nilainya langsung di dalam kode.")


class _Limited(io.StringIO):
    """Teks keluaran dibatasi supaya halaman tidak macet saat ada print berulang."""

    def write(self, text):
        if self.tell() < MAX_TEXT:
            super().write(text)
            if self.tell() >= MAX_TEXT:
                super().write("\n... keluaran dipotong karena terlalu panjang")
        return len(text)


def _plain(value):
    """Ubah nilai NumPy dan pandas menjadi nilai Python biasa agar mudah dibandingkan."""
    module = type(value).__module__
    if module.startswith("pandas"):
        import pandas as pd
        if value is pd.NaT or value is pd.NA:
            return None
        if isinstance(value, pd.DataFrame):
            return [_plain(row) for row in value.reset_index(drop=True).to_dict("records")]
        if isinstance(value, pd.Timestamp):
            return value.isoformat()
        if isinstance(value, (pd.Series, pd.Index)):
            return [_plain(v) for v in value.tolist()]
    if module.startswith("numpy"):
        return _plain(value.tolist())
    if isinstance(value, float) and math.isnan(value):
        return None
    if isinstance(value, dict):
        return {_plain(k): _plain(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return type(value)(_plain(v) for v in value) if type(value) in (list, tuple) else [_plain(v) for v in value]
    return value


def same(a, b):
    a, b = _plain(a), _plain(b)
    if isinstance(a, bool) or isinstance(b, bool):
        return type(a) is type(b) and a == b
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return math.isclose(a, b, rel_tol=1e-6, abs_tol=1e-6)
    if isinstance(a, dict) and isinstance(b, dict):
        return a.keys() == b.keys() and all(same(a[k], b[k]) for k in a)
    if isinstance(a, (list, tuple)) and type(a) is type(b):
        return len(a) == len(b) and all(same(x, y) for x, y in zip(a, b))
    return type(a) is type(b) and a == b


def _error(exc):
    """Ringkas error: jenis, pesan, dan nomor baris di kode pengguna."""
    line = None
    if isinstance(exc, SyntaxError) and exc.filename == FILE_NAME:
        line = exc.lineno
    else:
        for frame in traceback.extract_tb(exc.__traceback__):
            if frame.filename == FILE_NAME:
                line = frame.lineno
    text = exc.msg if isinstance(exc, SyntaxError) else str(exc)
    return {"type": type(exc).__name__, "text": text[:600], "line": line}


def _execute(code, names):
    """Jalankan kode. Jika baris terakhir berupa nilai, tampilkan nilainya seperti di notebook."""
    tree = ast.parse(code, FILE_NAME)
    last = tree.body.pop() if tree.body and isinstance(tree.body[-1], ast.Expr) else None
    exec(compile(tree, FILE_NAME, "exec"), names)
    if last is not None:
        value = eval(compile(ast.Expression(last.value), FILE_NAME, "eval"), names)
        if value is not None and type(value).__module__.split(".")[0] != "matplotlib":
            print(value if type(value).__module__.startswith("pandas") else repr(value))


def _figures():
    if "matplotlib.pyplot" not in sys.modules:
        return []
    plt = sys.modules["matplotlib.pyplot"]
    images = []
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")  # Peringatan dari dalam matplotlib, bukan dari kode pengguna.
        for number in plt.get_fignums()[:8]:
            buffer = io.BytesIO()
            plt.figure(number).savefig(buffer, format="png", dpi=110, bbox_inches="tight")
            images.append(base64.b64encode(buffer.getvalue()).decode())
    plt.close("all")
    return images


def _short(value):
    text = repr(_plain(value))
    return text if len(text) <= 400 else text[:400] + "..."


def run_code(request_json):
    request = json.loads(request_json)
    names = {"__name__": "__main__", "input": _no_input}
    output = _Limited()
    result = {"text": "", "images": [], "error": None, "tests": []}
    if "pandas" in sys.modules:
        import pandas as pd
        pd.set_option("display.width", 120, "display.max_columns", 30)
    with contextlib.redirect_stdout(output), contextlib.redirect_stderr(output), warnings.catch_warnings():
        warnings.filterwarnings("ignore", message=".*non-interactive.*")
        try:
            with contextlib.redirect_stdout(io.StringIO()):
                exec(compile(request.get("setup") or "", "persiapan.py", "exec"), names)
            _execute(request["code"], names)
        except BaseException as exc:  # termasuk SystemExit dari exit()
            result["error"] = _error(exc)
        try:
            result["images"] = _figures()
        except Exception as exc:
            result["error"] = result["error"] or _error(exc)
    result["text"] = output.getvalue()

    for name, expression, expected in request.get("tests") or []:
        test = {"name": name, "ok": False, "call": expression}
        if result["error"]:
            test["note"] = "Kode berhenti karena error, jadi tes ini belum bisa dijalankan."
        else:
            try:
                with contextlib.redirect_stdout(io.StringIO()):
                    got = eval(expression, names)
                    want = eval(expected, names)
                test["ok"] = bool(same(got, want))
                test["got"], test["want"] = _short(got), _short(want)
            except BaseException as exc:
                error = _error(exc)
                test["note"] = f"{error['type']}: {error['text']}"
        result["tests"].append(test)
    return json.dumps(result)


def missing_modules(code):
    """Nama pustaka yang di-import tetapi belum terpasang."""
    from importlib.util import find_spec
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return "[]"
    names = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            names.update(alias.name.split(".")[0] for alias in node.names)
        elif isinstance(node, ast.ImportFrom) and node.module and not node.level:
            names.add(node.module.split(".")[0])
    missing = []
    for name in sorted(names):
        try:
            if name not in sys.modules and find_spec(name) is None:
                missing.append(name)
        except (ImportError, ValueError):
            missing.append(name)
    return json.dumps(missing)
