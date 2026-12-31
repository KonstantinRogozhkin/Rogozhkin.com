"""Recompute the BTC research figures and draw the article charts (EN and RU).

Article 1 is computed by public/articles/btc-funding/reproduce.py from its daily.csv.
Candles and spot prices come from the public Hyperliquid and Binance APIs. Liquidation,
open-interest and CVD results need a CryptoQuant key, so the values published in the
articles are listed in PUBLISHED below and are not recomputed here.
"""
import hashlib
import json
import sys
import time
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from urllib.error import HTTPError

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.lines import Line2D
from matplotlib.patches import Patch, Rectangle

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public" / "articles"
sys.path.insert(0, str(OUT / "btc-funding"))
sys.dont_write_bytecode = True
import reproduce as funding  # noqa: E402

CACHE = ROOT / "node_modules" / ".cache" / "article-charts"
HOUR = 3_600_000
DAY = 24 * HOUR
END = int(datetime(2026, 12, 30, tzinfo=timezone.utc).timestamp() * 1000)  # exclusive
DEC = END - 29 * DAY
LONG_DAYS = 1300

# Spearman correlations with the BTC range: (next day, n=27), (second day, n=26).
PUBLISHED = {
    "range": (0.460, 0.162),
    "liquidations": (0.405, 0.279),
    "imbalance": (0.333, 0.06),
    "oi": (0.043, 0.00),
}
# Median returns after a rise / fall in the CVD Z-score: (median, group size).
PUBLISHED_CVD = {"next": ((0.96, 8), (-0.52, 19)), "second": ((-0.06, 8), (-0.33, 18))}
PUBLISHED_OI_GAP = 5.66 - 4.40

BLUE, ORANGE, BAND = "#257de0", "#f47230", "#d5dae1"
MONTHS = {
    "en": "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(),
    "ru": "Янв Фев Мар Апр Май Июн Июл Авг Сен Окт Ноя Дек".split(),
}
INK, MUTED, GRID = "#191919", "#5c5c5c", "#e6e6e6"
plt.rcParams.update({"font.family": ["Arial", "DejaVu Sans"], "axes.unicode_minus": True})


def get(url, body=None):
    """Fetch JSON once and keep it: the history is closed and Hyperliquid limits request rates."""
    data = json.dumps(body).encode() if body else None
    cached = CACHE / (hashlib.sha256(url.encode() + (data or b"")).hexdigest()[:24] + ".json")
    if cached.exists():
        return json.loads(cached.read_text())
    for attempt in range(8):
        try:
            request = urllib.request.Request(url, data, {"Content-Type": "application/json"})
            with urllib.request.urlopen(request, timeout=12) as response:
                result = json.load(response)
            break
        except OSError as error:
            if attempt == 7:
                raise
            time.sleep(20 if isinstance(error, HTTPError) and error.code == 429 else 1 + attempt)
    CACHE.mkdir(parents=True, exist_ok=True)
    cached.write_text(json.dumps(result))
    return result


def load():
    candles = get(
        "https://api.hyperliquid.xyz/info",
        {
            "type": "candleSnapshot",
            "req": {"coin": "BTC", "interval": "1d", "startTime": END - LONG_DAYS * DAY, "endTime": END - 1},
        },
    )
    spot = get(
        "https://data-api.binance.vision/api/v3/klines?symbol=BTCUSDT&interval=1d"
        f"&startTime={DEC}&endTime={END - 1}"
    )
    return candles, spot


def interval(rho, n):
    """Approximate 95% interval for Spearman's rho (Fisher z, variance 1.06 / (n - 3))."""
    half = 1.96 * np.sqrt(1.06 / (n - 3))
    return np.tanh(np.arctanh(rho) - half), np.tanh(np.arctanh(rho) + half)


def regroup(values, size, rng, draws=200_000):
    """Medians of random groups of `size` dates and of the remaining dates."""
    shuffled = rng.permuted(np.tile(values, (draws, 1)), axis=1)
    return np.median(shuffled[:, :size], axis=1), np.median(shuffled[:, size:], axis=1)


def canvas(title, source, height=9):
    fig = plt.figure(figsize=(12, height), dpi=100)
    top, bottom = 0.32 / height, 0.23 / height
    fig.text(0.03, 1 - top, title, fontsize=30, fontweight="bold", color=INK, va="top", linespacing=1.2)
    fig.text(0.03, bottom, source, fontsize=18, color=MUTED)
    return fig


def axes(fig, left, bottom, right, top):
    ax = fig.add_axes((left, bottom, right - left, top - bottom))
    ax.spines[:].set_visible(False)
    ax.tick_params(length=0, labelsize=25, labelcolor=INK, pad=10)
    ax.set_axisbelow(True)
    return ax


def save(fig, name, lang):
    # nginx caches images for a year as immutable: rename the file when a published chart changes.
    fig.savefig(OUT / f"{name}{'-ru' if lang == 'ru' else ''}.png", facecolor="white")
    plt.close(fig)


def number(value, lang, digits=2, sign=False):
    text = f"{value:{'+' if sign else ''}.{digits}f}".replace("-", "−")
    return text.replace(".", ",") if lang == "ru" else text


def repeat_bars(ax, days, lang):
    """Share of opposite signs on the next day, after a mismatch and after a match."""
    labels = ["После разных", "После одинаковых"] if lang == "ru" else ["After opposite", "After same"]
    for y, (count, total) in zip((1, 0), funding.transitions(days)):
        share = 100 * count / total
        ax.barh(y, share, height=0.5, color=ORANGE)
        ax.barh(y, 100 - share - 0.4, left=share + 0.4, height=0.5, color=BAND)
        ax.text(102, y, f"{share:.0f}%", va="center", fontsize=27, fontweight="bold", color=INK)
    ax.set_yticks((1, 0), labels)
    ax.set_xticks([])
    ax.set_xlim(0, 100)
    ax.set_ylim(-0.45, 1.45)


def chart_funding(rows, lang, cover=False):
    ru = lang == "ru"
    days = funding.mismatch(rows)
    title = "Дни с разными знаками фандинга\nидут сериями" if ru else "Days with opposite funding signs\ncome in clusters"
    source = (
        "Данные: Hyperliquid, Binance. BTC, 1 января – 29 декабря 2026, UTC. Расчёты автора"
        if ru
        else "Source: Hyperliquid, Binance. BTC, 1 Jan – 29 Dec 2026, UTC. Author calculations"
    )
    height = 6.3 if cover else 15
    fig = canvas(title, source, height)

    def at(inches):  # distance from the top edge
        return 1 - inches / height

    handles = [Patch(color=ORANGE), Patch(color=BAND)]
    names = ["Разные знаки", "Одинаковые знаки"] if ru else ["Opposite signs", "Same sign"]
    fig.legend(handles, names, loc="upper left", bbox_to_anchor=(0.02, at(1.5)), ncol=2, frameon=False, fontsize=24)
    heading = "Доля разных знаков на следующий день" if ru else "Share of opposite signs on the next day"
    fig.text(0.03, at(2.85), heading, fontsize=24, color=MUTED)
    repeat_bars(axes(fig, 0.31, at(5.2), 0.89, at(3.05)), days, lang)
    if not cover:
        heading = "Каждая клетка — один день, справа число дней с разными знаками" if ru else "Each cell is one day, opposite-sign days counted on the right"
        fig.text(0.03, at(5.85), heading, fontsize=24, color=MUTED)
        ax = axes(fig, 0.11, at(14.3), 0.97, at(6.4))
        counts = [0] * 12
        for row, state in zip(rows, days):
            month, day = int(row["date_utc"][5:7]), int(row["date_utc"][8:])
            counts[month - 1] += state
            ax.add_patch(Rectangle((day - 0.45, month - 0.4), 0.9, 0.8, color=ORANGE if state else BAND, lw=0))
        for month, count in enumerate(counts, 1):
            ax.text(33.2, month, str(count), ha="right", va="center", fontsize=25, fontweight="bold", color=INK)
        ax.set_xlim(0.4, 33.3)
        ax.set_ylim(12.6, 0.4)
        ax.xaxis.tick_top()
        ax.set_xticks((1, 5, 10, 15, 20, 25, 31))
        ax.tick_params(axis="x", labelsize=21, labelcolor=MUTED, pad=2)
        ax.set_yticks(range(1, 13), MONTHS[lang])
    save(fig, "funding-cover" if cover else "funding-calendar", lang)


def chart_liquidations(lang):
    ru = lang == "ru"
    fig = canvas(
        "Месяца данных мало, чтобы отличить\nликвидации от диапазона цены"
        if ru
        else "One month cannot separate liquidations\nfrom the prior-range baseline",
        "Данные: CryptoQuant. BTC, 1–29 декабря 2026, UTC. Расчёты автора"
        if ru
        else "Source: CryptoQuant. BTC, 1–29 Dec 2026, UTC. Author calculations",
    )
    ax = axes(fig, 0.3, 0.17, 0.87, 0.69)
    names = (
        {"range": "Диапазон цены", "liquidations": "Ликвидации / OI", "imbalance": "Дисбаланс\nликвидаций", "oi": "Изменение OI"}
        if ru
        else {"range": "Prior range", "liquidations": "Liquidations / OI", "imbalance": "Long-short\nimbalance", "oi": "OI change"}
    )
    for row, key in enumerate(PUBLISHED):
        for offset, rho, n, color in zip((0.17, -0.17), PUBLISHED[key], (27, 26), (BLUE, ORANGE)):
            y = len(PUBLISHED) - 1 - row + offset
            ax.plot(interval(rho, n), (y, y), color=color, lw=5, alpha=0.45, solid_capstyle="round")
            ax.plot(rho, y, "o", ms=17, color=color, mec="white", mew=2)
            ax.text(1.03, y, number(rho, lang), transform=ax.get_yaxis_transform(), va="center", fontsize=25, color=INK)
    ax.set_yticks(range(len(names)), list(names.values())[::-1])
    ax.set_ylim(-0.5, len(names) - 0.5)
    ax.set_xlim(-0.52, 0.8)
    ticks = [-0.4, 0, 0.4, 0.8]
    ax.set_xticks(ticks, [number(t, lang, 1) if t else "0" for t in ticks])
    ax.grid(axis="x", color=GRID, lw=1)
    ax.axvline(0, color=MUTED, lw=1.5, zorder=1)
    ax.set_xlabel(
        "Корреляция Спирмена с диапазоном цены, 95% интервал"
        if ru
        else "Spearman correlation with BTC range, 95% interval",
        fontsize=22, color=MUTED, labelpad=10, x=0.35,
    )
    handles = [Line2D([], [], color=c, marker="o", ms=14, lw=5) for c in (BLUE, ORANGE)]
    labels = ["Следующий день (n=27)", "Второй день (n=26)"] if ru else ["Next day (n=27)", "Second day (n=26)"]
    fig.legend(handles, labels, loc="upper left", bbox_to_anchor=(0.02, 0.83), ncol=2, frameon=False, fontsize=24)
    save(fig, "liquidations-intervals", lang)


def chart_cvd(bands, lang):
    ru = lang == "ru"
    fig = canvas(
        "Группы по динамике CVD не отличить\nот случайного деления дат"
        if ru
        else "CVD groups are indistinguishable\nfrom a random split of the dates",
        "Данные: CryptoQuant, Binance. BTC, 1–29 декабря 2026, UTC. Расчёты автора"
        if ru
        else "Source: CryptoQuant, Binance. BTC, 1–29 Dec 2026, UTC. Author calculations",
    )
    ax = axes(fig, 0.37, 0.17, 0.84, 0.64)
    rise, fall = ("рост", "снижение") if ru else ("rise", "fall")
    first, second = ("Следующий день", "Второй день") if ru else ("Next day", "Second day")
    y = [3.2, 2.2, 0.8, -0.2]
    labels = []
    for yy, day, move, ((median, n), (low, high)) in zip(
        y, (first, first, second, second), (rise, fall) * 2, bands
    ):
        ax.barh(yy, high - low, left=low, height=0.42, color=BAND)
        ax.plot(median, yy, "o", ms=18, color=BLUE, mec="white", mew=2)
        ax.text(1.03, yy, f"{number(median, lang, sign=True)}%", transform=ax.get_yaxis_transform(), va="center", fontsize=25, color=INK)
        labels.append(f"{day},\n{move} (n={n})")
    ax.set_yticks(y, labels)
    ax.set_ylim(-0.75, 3.75)
    ax.set_xlim(-4.6, 3.4)
    ax.set_xticks([-4, -2, 0, 2], ["−4%", "−2%", "0%", "+2%"])
    ax.grid(axis="x", color=GRID, lw=1)
    ax.axvline(0, color=MUTED, lw=1.5, zorder=1)
    ax.set_xlabel(
        "Медианная доходность BTC от открытия до закрытия" if ru else "Median BTC open-to-close log return",
        fontsize=22, color=MUTED, labelpad=10, x=0.35,
    )
    handles = [Line2D([], [], color=BLUE, marker="o", ms=14, lw=0), Patch(color=BAND)]
    names = (
        ["Медиана после роста или снижения Z-оценки CVD", "95% медиан при случайном делении тех же дат"]
        if ru
        else ["Median after a CVD Z-score rise or fall", "95% of medians when the same dates are split at random"]
    )
    fig.legend(handles, names, loc="upper left", bbox_to_anchor=(0.02, 0.83), frameon=False, fontsize=23)
    save(fig, "cvd-random-split", lang)


def main():
    candles, spot = load()
    rows = funding.load()
    rng = np.random.default_rng(2026)

    print("ARTICLE 1: funding")
    funding.report(rows)

    print("ARTICLE 2: range baseline")
    ranges = np.array([100 * np.log(float(c["h"]) / float(c["l"])) for c in candles])
    dec = ranges[-29:]
    print(" December (published 0.460, 0.162, 0.368, -0.009):", [
        round(funding.spearman(x, y), 3)
        for x, y in ((dec[1:28], dec[2:]), (dec[1:27], dec[3:]), (dec[5:28], dec[6:]), (dec[5:27], dec[7:]))
    ])
    rolling = [funding.spearman(ranges[i:i + 27], ranges[i + 1:i + 28]) for i in range(len(ranges) - 27)]
    print(f" {len(ranges)} candles: next day {funding.spearman(ranges[:-1], ranges[1:]):.3f}, second day {funding.spearman(ranges[:-2], ranges[2:]):.3f}")
    print(" rolling 27-day next-day rho, 5th/50th/95th percentile:", np.percentile(rolling, [5, 50, 95]).round(2))
    for name, (one, two) in PUBLISHED.items():
        print(f" {name}: next {np.round(interval(one, 27), 2)}, second {np.round(interval(two, 26), 2)}")
    for name, rho, n in (("liquidations ex", 0.254, 23), ("range ex", 0.368, 23), ("liquidations 2d ex", 0.126, 22), ("range 2d ex", -0.009, 22)):
        print(f" {name}: {np.round(interval(rho, n), 2)}")
    a, b = regroup(dec[2:], 14, rng)
    print(f" OI split: share of random splits with a gap >= {PUBLISHED_OI_GAP:.2f}: {(abs(a - b) >= PUBLISHED_OI_GAP).mean():.3f}")

    print("ARTICLE 3: returns")
    returns = np.array([100 * np.log(float(k[4]) / float(k[1])) for k in spot])
    bands = []
    for key, values in (("next", returns[2:]), ("second", returns[3:])):
        (up, n_up), (down, n_down) = PUBLISHED_CVD[key]
        a, b = regroup(values, n_up, rng)
        gap = up - down
        print(f" {key}: n={len(values)}, median {np.median(values):.2f}, share of random splits with a gap >= {gap:.2f}: {(abs(a - b) >= gap - 1e-9).mean():.3f}")
        for median, n, sample in ((up, n_up, a), (down, n_down, b)):
            band = np.percentile(sample, [2.5, 97.5])
            print(f"   median {median:+.2f} (n={n}), random 95% range {band.round(2)}")
            bands.append(((median, n), band))
    low, high = np.sort(returns[2:][returns[2:] <= 0]), returns[2:][returns[2:] > 0]
    print(" pairs whose midpoint rounds to 0.96:", [(round(x, 2), round(y, 2)) for x in low for y in high if round((x + y) / 2, 2) == 0.96])

    for lang in ("en", "ru"):
        for cover in (False, True):
            chart_funding([row for row in rows if row["date_utc"] >= funding.YEAR], lang, cover)
        chart_liquidations(lang)
        chart_cvd(bands, lang)


if __name__ == "__main__":
    main()
