"""Funding signs of BTC perpetuals on Hyperliquid and Binance. Python 3.11+, NumPy.

    python3 reproduce.py            # recompute every figure in the article from daily.csv
    python3 reproduce.py --fetch    # rebuild daily.csv from the public APIs (about 3 minutes)

All timestamps are UTC. Rates are in basis points (1 bp = 0.01%). A day holds the
settlements stamped from 00:00 up to, but not including, the next 00:00. The *_shifted_bp
columns move the cutoff: they drop the day's own 00:00 settlement and include the next one.
Rates are blank on days when the exchange history has a missing settlement.
"""
import csv
import json
import sys
import time
import urllib.request
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

import numpy as np

FILE = Path(__file__).resolve().parent / "daily.csv"
START, END = date(2023, 6, 9), date(2026, 12, 30)  # END is exclusive
YEAR = "2026-01-01"
HOUR = 3_600_000
DAY = 24 * HOUR
BASE_BP = 0.125  # interest component per hour: 0.01% / 8
SEED = 20261229
DRAWS = 20_000


def milliseconds(day):
    return int(datetime(day.year, day.month, day.day, tzinfo=timezone.utc).timestamp()) * 1000


def request(url, body=None):
    data = json.dumps(body).encode() if body else None
    for attempt in range(8):
        try:
            query = urllib.request.Request(url, data, {"Content-Type": "application/json"})
            with urllib.request.urlopen(query, timeout=25) as response:
                return json.load(response)
        except OSError:
            if attempt == 7:
                raise
            time.sleep(5 * (attempt + 1))


def history(venue, start, end):
    """Settlements by scheduled hour: {timestamp: (rate in bp, premium)}. Both ends included."""
    result, cursor = {}, start
    while cursor <= end + HOUR - 1:
        if venue == "hyperliquid":
            rows = request("https://api.hyperliquid.xyz/info", {
                "type": "fundingHistory", "coin": "BTC", "startTime": cursor, "endTime": end + HOUR - 1})
            stamp = "time"
            time.sleep(2.5)  # stay under the public rate limit
        else:
            rows = request("https://fapi.binance.com/fapi/v1/fundingRate?symbol=BTCUSDT&limit=1000"
                           f"&startTime={cursor}&endTime={end + HOUR - 1}")
            stamp = "fundingTime"
        if not rows:
            break
        for row in rows:
            result[row[stamp] // HOUR * HOUR] = (float(row["fundingRate"]) * 1e4, float(row.get("premium", 0)))
        cursor = rows[-1][stamp] + 1
    return result


def daily(hl, binance, start, end):
    def total(series, stamps):
        values = [series.get(t) for t in stamps]
        return "" if None in values else f"{sum(v[0] for v in values):.6f}"

    for i in range((end - start).days):
        t = milliseconds(start) + i * DAY
        hours = [hl[t + k * HOUR] for k in range(24) if t + k * HOUR in hl]
        yield {
            "date_utc": (start + timedelta(days=i)).isoformat(),
            "hl_bp": total(hl, [t + k * HOUR for k in range(24)]),
            "binance_bp": total(binance, [t, t + 8 * HOUR, t + 16 * HOUR]),
            "hl_shifted_bp": total(hl, [t + k * HOUR for k in range(1, 25)]),
            "binance_shifted_bp": total(binance, [t + 8 * HOUR, t + 16 * HOUR, t + DAY]),
            "binance_00_bp": total(binance, [t]),
            "binance_08_bp": total(binance, [t + 8 * HOUR]),
            "binance_16_bp": total(binance, [t + 16 * HOUR]),
            "binance_next_00_bp": total(binance, [t + DAY]),
            "hl_hours": len(hours),
            "hl_positive_hours": sum(f > 0 for f, _ in hours),
            "hl_negative_premium_hours": sum(p < 0 for _, p in hours),
            "hl_positive_rate_negative_premium_hours": sum(p < 0 < f for f, p in hours),
            "hl_at_base_hours": sum(abs(f - BASE_BP) < 1e-9 for f, _ in hours),
            "hl_above_base_hours": sum(f > BASE_BP + 1e-9 for f, _ in hours),
        }


def load():
    with FILE.open() as source:
        return list(csv.DictReader(source))


def column(rows, key):
    return np.array([float(row[key] or "nan") for row in rows])


def mismatch(rows, suffix=""):
    """1 = opposite signs, 0 = same sign, -1 = incomplete day."""
    a, b = column(rows, f"hl{suffix}_bp"), column(rows, f"binance{suffix}_bp")
    missing = np.isnan(a) | np.isnan(b)
    assert not ((a == 0) | (b == 0)).any()
    return np.where(missing, -1, (a > 0) != (b > 0)).astype(np.int8)


def transitions(d, first=None):
    """(repeats, days after a mismatch), (new mismatches, days after a match)."""
    x, y = d[:-1], d[1:]
    valid = (x >= 0) & (y >= 0) & (True if first is None else first[:-1])
    after, new = valid & (x == 1), valid & (x == 0)
    return (int((y[after] == 1).sum()), int(after.sum())), (int((y[new] == 1).sum()), int(new.sum()))


def shuffle(d, groups):
    """Repeats expected when days are reordered only inside each group."""
    rng = np.random.default_rng(SEED)
    observed = transitions(d)[0][0]
    parts = [rng.permuted(np.tile(d[groups == g], (DRAWS, 1)), axis=1) for g in dict.fromkeys(groups)]
    mixed = np.hstack(parts) == 1
    counts = (mixed[:, :-1] & mixed[:, 1:]).sum(1)
    low, high = np.percentile(counts, [2.5, 97.5])
    return (f"observed {observed}, mean {counts.mean():.1f}, middle 95% {low:.0f}-{high:.0f}, "
            f"share of shuffles >= observed {(counts >= observed).mean():.4f}")


def bootstrap(d, block):
    """95% interval for repeat rate minus new-mismatch rate, circular blocks of day pairs."""
    x, y = d[:-1] == 1, d[1:] == 1
    rng = np.random.default_rng(SEED)
    starts = rng.integers(len(x), size=(10_000, -(-len(x) // block), 1))
    index = ((starts + np.arange(block)) % len(x)).reshape(10_000, -1)[:, : len(x)]
    a, b = x[index], y[index]
    gap = (a & b).sum(1) / a.sum(1) - (~a & b).sum(1) / (~a).sum(1)
    return np.percentile(100 * gap, [2.5, 97.5]).round(1)


def spearman(a, b):
    def rank(x):
        return np.array([(x < v).sum() + ((x == v).sum() - 1) / 2 for v in x])

    return np.corrcoef(rank(a), rank(b))[0, 1]


def report(rows):
    year = [r for r in rows if r["date_utc"] >= YEAR]
    december = [r for r in rows if r["date_utc"] >= "2026-12-01"]

    hours = {k: int(column(year, k).sum()) for k in year[0] if k.endswith("_hours")}
    print("2026 hours:", hours)
    print(f"  at base {hours['hl_at_base_hours'] / hours['hl_hours']:.3f}, above base "
          f"{hours['hl_above_base_hours'] / hours['hl_hours']:.4f}, negative premium when positive "
          f"{hours['hl_positive_rate_negative_premium_hours'] / hours['hl_positive_hours']:.3f}")

    print("December, daily sums:", [r["date_utc"][8:] for r, m in zip(december, mismatch(december)) if m == 1],
          f"rho {spearman(column(december, 'hl_bp'), column(december, 'binance_bp')):.3f}")
    print("December, next-midnight settlement only:",
          [r["date_utc"][8:] for r in december if float(r["binance_next_00_bp"]) < 0])
    for r in december:
        if r["date_utc"][8:] in ("08", "09"):
            print("  ", {k: v for k, v in r.items() if k.startswith(("date", "binance")) or k == "hl_positive_hours"
                         or k == "hl_negative_premium_hours"})

    a, b = column(year, "hl_bp"), column(year, "binance_bp")
    print("2026 mismatches: Hyperliquid positive", int(((a > 0) & (b < 0)).sum()),
          "Binance positive", int(((a < 0) & (b > 0)).sum()), "of", len(year))
    d = mismatch(year)
    both = (d[:-1] == 1) & (d[1:] == 1) & ((a[:-1] > 0) != (a[1:] > 0))
    print("  repeats with both signs reversed:", int(both.sum()))
    for block in (7, 14, 28):
        print(f"  gap, 95% interval in pp, blocks of {block}:", bootstrap(d, block))

    earlier = [r for r in rows if r["date_utc"] < YEAR]
    for name, part in (("2026", year), ("June 2023 - 2025", earlier), ("June 2023 - 2026", rows)):
        month = np.array([r["date_utc"][:7] for r in part])
        for cutoff, suffix in (("midnight in the day it opens", ""), ("midnight in the day it closes", "_shifted")):
            d = mismatch(part, suffix)
            (r1, n1), (r0, n0) = transitions(d)
            print(f"{name}, {cutoff}: complete days {(d >= 0).sum()} of {len(d)}, mismatches {(d == 1).sum()}, "
                  f"repeat {r1}/{n1} = {r1 / n1:.1%}, new {r0}/{n0} = {r0 / n0:.1%}")
            print("  shuffled within months:", shuffle(d, month))
            print("  shuffled within 14 days:", shuffle(d, np.arange(len(d)) // 14))
            if name == "2026":
                season = (month >= "2026-02") & (month <= "2026-06")
                print("  February-June:", int((d[season] == 1).sum()), "mismatches; pairs", transitions(d, season),
                      "| other months", transitions(d, ~season))


if __name__ == "__main__":
    if sys.argv[1:] == ["--fetch"]:
        series = [history(v, milliseconds(START), milliseconds(END)) for v in ("hyperliquid", "binance")]
        table = list(daily(*series, START, END))
        with FILE.open("w", newline="") as target:
            writer = csv.DictWriter(target, fieldnames=table[0], lineterminator="\n")
            writer.writeheader()
            writer.writerows(table)
    elif sys.argv[1:]:
        raise SystemExit(__doc__)
    report(load())
