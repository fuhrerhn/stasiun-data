"""Membuat public/data/transactions.csv: transaksi uang elektronik buatan untuk latihan.

Bentuk kolomnya mengikuti PaySim, supaya kode latihan bisa langsung dipakai di proyek.
Fraud sengaja dibuat lebih sering daripada kenyataan (sekitar 2%) agar model bisa belajar
dari data kecil. Jalankan: python tools/build_transactions.py
"""
from pathlib import Path

import numpy as np
import pandas as pd

rng = np.random.default_rng(42)
N = 4000
HOURS = 720  # 30 hari

step = np.sort(rng.integers(1, HOURS + 1, N))
kind = rng.choice(["PAYMENT", "CASH_OUT", "CASH_IN", "TRANSFER", "DEBIT"], N, p=[0.36, 0.30, 0.20, 0.12, 0.02])
balance = np.round(rng.lognormal(11, 1.1, N), 0)
share = rng.beta(1.3, 6, N)
amount = np.round(np.maximum(balance * share, 1000), 0)
sender = np.array([f"C{n:04d}" for n in rng.integers(1, 1201, N)])
receiver = np.array([f"C{n:04d}" for n in rng.integers(2001, 2901, N)])
receiver = np.where(kind == "PAYMENT", [f"M{n:03d}" for n in rng.integers(1, 121, N)], receiver)

# Fraud hanya terjadi di TRANSFER dan CASH_OUT: saldo dikuras, sering malam hari,
# dan uangnya masuk ke sedikit rekening penampung.
hour = step % 24
chance = np.where(np.isin(kind, ["TRANSFER", "CASH_OUT"]), 0.032, 0.0)
chance = np.where((hour < 6) & (chance > 0), chance * 3, chance)
fraud = rng.random(N) < chance
drained = fraud & (rng.random(N) < 0.75)
balance = np.where(fraud, balance * rng.uniform(1.2, 3.5, N), balance).round(0)
amount = np.where(fraud, balance * rng.uniform(0.35, 0.9, N), amount).round(0)
amount = np.where(drained, balance, amount)
mules = np.array([f"C{n}" for n in range(2991, 2999)])
receiver = np.where(fraud & (rng.random(N) < 0.6), rng.choice(mules, N), receiver)
# Sebagian nasabah biasa juga menghabiskan saldonya, supaya sinyalnya tidak sempurna.
normal_drain = ~fraud & (rng.random(N) < 0.02)
amount = np.where(normal_drain, balance, amount)
amount = np.minimum(amount, np.where(kind == "CASH_IN", amount, balance))
after = np.where(kind == "CASH_IN", balance + amount, balance - amount)

data = pd.DataFrame({"step": step, "type": kind, "amount": amount.astype(int), "nameOrig": sender,
                     "oldbalanceOrg": balance.astype(int), "newbalanceOrig": after.astype(int),
                     "nameDest": receiver, "isFraud": fraud.astype(int)})
target = Path(__file__).resolve().parents[1] / "public" / "data" / "transactions.csv"
data.to_csv(target, index=False)
print(len(data), "baris,", round(target.stat().st_size / 1024), "KB, fraud", data.isFraud.sum(), f"({data.isFraud.mean():.2%})")
print(data.groupby("type").isFraud.agg(["size", "sum"]))
