"""Generate the 1-page Russian DeFi Trader (Hyperliquid) resume PDF with ReportLab."""
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas


ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "public" / "resume-defi-trader-ru.pdf"
PHOTO = ROOT / "public" / "main-photo.png"
REGULAR = "/System/Library/Fonts/Supplemental/Arial.ttf"
BOLD = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"

PAGE_WIDTH, PAGE_HEIGHT = A4
SIDE_WIDTH = 58 * mm
GUTTER = 8.5 * mm
MAIN_X = SIDE_WIDTH + GUTTER
MAIN_RIGHT = PAGE_WIDTH - 13.5 * mm
MAIN_WIDTH = MAIN_RIGHT - MAIN_X
SIDE_PADDING = 8.5 * mm
SIDE_TEXT = SIDE_WIDTH - 2 * SIDE_PADDING

NAVY = HexColor("#0F2236")
INK = HexColor("#152235")
MUTED = HexColor("#5B6878")
ACCENT = HexColor("#4CB2FF")
BLUE = HexColor("#156596")
RULE = HexColor("#D6E2ED")
SIDE_RULE = HexColor("#35506B")
SIDE_MUTED = HexColor("#B9CCE0")
WHITE = HexColor("#FFFFFF")


def wrap(value: str, font: str, size: float, width: float) -> list[str]:
    lines: list[str] = []
    current = ""
    for word in value.split():
        candidate = f"{current} {word}".strip()
        if stringWidth(candidate, font, size) <= width:
            current = candidate
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def draw_text(
    c: canvas.Canvas,
    value: str,
    x: float,
    y: float,
    width: float,
    font: str = "Arial",
    size: float = 8.5,
    leading: float = 10.2,
    color=INK,
) -> float:
    c.setFont(font, size)
    c.setFillColor(color)
    for line in wrap(value, font, size, width):
        c.drawString(x, y, line)
        y -= leading
    return y


def side_heading(c: canvas.Canvas, title: str, y: float) -> float:
    c.setFont("Arial-Bold", 7.1)
    c.setFillColor(ACCENT)
    c.drawString(SIDE_PADDING, y, title.upper())
    c.setStrokeColor(SIDE_RULE)
    c.setLineWidth(0.55)
    c.line(SIDE_PADDING, y - 5, SIDE_WIDTH - SIDE_PADDING, y - 5)
    return y - 16


def side_single_line(
    c: canvas.Canvas,
    label: str,
    y: float,
    font: str = "Arial",
    size: float = 7.45,
    leading: float = 10.6,
    color=WHITE,
    url: str | None = None,
) -> float:
    w = stringWidth(label, font, size)
    assert w <= SIDE_TEXT + 0.5, f"Sidebar line too wide ({w:.1f} > {SIDE_TEXT:.1f}): {label}"
    c.setFont(font, size)
    c.setFillColor(color)
    c.drawString(SIDE_PADDING, y, label)
    if url:
        c.linkURL(url, (SIDE_PADDING, y - 2, SIDE_PADDING + w, y + size), relative=0)
    return y - leading


def main_heading(c: canvas.Canvas, index: str, title: str, y: float) -> float:
    c.setFont("Arial-Bold", 7.4)
    c.setFillColor(ACCENT)
    c.drawString(MAIN_X, y, index)
    c.setFont("Arial-Bold", 11.6)
    c.setFillColor(INK)
    c.drawString(MAIN_X + 20, y - 0.5, title)
    c.setStrokeColor(RULE)
    c.setLineWidth(0.7)
    c.line(MAIN_X + 20, y - 6.5, MAIN_RIGHT, y - 6.5)
    return y - 19.5


def draw_bullets(c: canvas.Canvas, items: list[str], y: float) -> float:
    for item in items:
        c.setFont("Arial-Bold", 8.5)
        c.setFillColor(BLUE)
        c.drawString(MAIN_X, y, "•")
        y = draw_text(
            c,
            item,
            MAIN_X + 10.5,
            y,
            MAIN_WIDTH - 10.5,
            font="Arial",
            size=8.3,
            leading=9.9,
            color=INK,
        )
        y -= 2.5
    return y


def draw_role(
    c: canvas.Canvas,
    y: float,
    company: str,
    date: str,
    title: str,
    items: list[str],
    url: str | None = None,
    repo_label: str | None = None,
) -> float:
    comp_w = stringWidth(company, "Arial-Bold", 9.95)
    date_w = stringWidth(date, "Arial", 8.1)
    repo_w = stringWidth(f"  ·  {repo_label}", "Arial", 7.75) if repo_label else 0.0
    assert comp_w + repo_w + date_w + 14 <= MAIN_WIDTH, (
        f"Role header overlap: {company} ({comp_w + repo_w + date_w:.1f} vs {MAIN_WIDTH:.1f})"
    )

    c.setFont("Arial-Bold", 9.95)
    c.setFillColor(INK)
    c.drawString(MAIN_X, y, company)
    if url and not repo_label:
        c.linkURL(url, (MAIN_X, y - 2, MAIN_X + comp_w, y + 10), relative=0)

    if repo_label:
        c.setFont("Arial", 7.75)
        c.setFillColor(BLUE)
        c.drawString(MAIN_X + comp_w, y, f"  ·  {repo_label}")
        if url:
            c.linkURL(url, (MAIN_X, y - 2, MAIN_X + comp_w + repo_w, y + 10), relative=0)

    c.setFont("Arial", 8.1)
    c.setFillColor(MUTED)
    c.drawRightString(MAIN_RIGHT, y, date)
    y -= 11.2
    c.setFont("Arial-Bold", 8.35)
    c.setFillColor(BLUE)
    c.drawString(MAIN_X, y, title)
    return draw_bullets(c, items, y - 10.6)


def main() -> None:
    pdfmetrics.registerFont(TTFont("Arial", REGULAR))
    pdfmetrics.registerFont(TTFont("Arial-Bold", BOLD))

    c = canvas.Canvas(str(OUTPUT), pagesize=A4)
    c.setTitle("Константин Рогожкин — DeFi Trader (Hyperliquid) резюме")
    c.setAuthor("Константин Рогожкин")

    # Sidebar background
    c.setFillColor(NAVY)
    c.rect(0, 0, SIDE_WIDTH, PAGE_HEIGHT, fill=1, stroke=0)

    # Circular portrait
    photo_size = 37 * mm
    photo_x = SIDE_PADDING
    photo_y = PAGE_HEIGHT - 14 * mm - photo_size
    photo_path = c.beginPath()
    photo_path.circle(photo_x + photo_size / 2, photo_y + photo_size / 2, photo_size / 2)
    c.saveState()
    c.clipPath(photo_path, stroke=0, fill=0)
    c.drawImage(str(PHOTO), photo_x, photo_y, photo_size, photo_size, mask="auto")
    c.restoreState()
    c.setStrokeColor(ACCENT)
    c.setLineWidth(1.2)
    c.circle(photo_x + photo_size / 2, photo_y + photo_size / 2, photo_size / 2, stroke=1, fill=0)

    # Sidebar name & role
    y_side = photo_y - 17
    c.setFont("Arial-Bold", 19.5)
    c.setFillColor(WHITE)
    c.drawString(SIDE_PADDING, y_side, "Константин")
    y_side -= 21
    c.drawString(SIDE_PADDING, y_side, "Рогожкин")
    y_side -= 17
    y_side = draw_text(
        c,
        "DeFi и алготрейдер · Квантовый разработчик",
        SIDE_PADDING,
        y_side,
        SIDE_TEXT,
        font="Arial-Bold",
        size=8.3,
        leading=10.3,
        color=ACCENT,
    )
    y_side -= 11

    # Contact
    y_side = side_heading(c, "Контакты", y_side)
    y_side = side_single_line(c, "konstantin@rogozhkin.com", y_side, size=7.4, url="mailto:konstantin@rogozhkin.com")
    y_side = side_single_line(c, "rogozhkin.com", y_side, size=7.4, url="https://rogozhkin.com")
    y_side = side_single_line(c, "github.com/KonstantinRogozhkin", y_side, size=7.25, url="https://github.com/KonstantinRogozhkin")
    y_side = side_single_line(c, "linkedin.com/in/konstantin-rogozhkin", y_side, size=7.0, url="https://www.linkedin.com/in/konstantin-rogozhkin/")
    y_side = side_single_line(c, "t.me/konstik", y_side, size=7.4, url="https://t.me/konstik")
    y_side = side_single_line(c, "Remote", y_side, size=7.4)
    y_side -= 9

    # Benchmarks
    y_side = side_heading(c, "Квант-рейтинги", y_side)
    y_side -= 16
    c.setFont("Arial-Bold", 29)
    c.setFillColor(WHITE)
    c.drawString(SIDE_PADDING, y_side, "#2")
    y_side -= 15.5
    y_side = draw_text(
        c,
        "Quantiacs Q25 Global Leaderboard",
        SIDE_PADDING,
        y_side,
        SIDE_TEXT,
        font="Arial-Bold",
        size=8.0,
        leading=9.8,
        color=WHITE,
    )
    y_side = side_single_line(c, "exdattlee · проверено 18.08.2026", y_side - 1, size=7.05, leading=11.5, color=ACCENT)
    for badge in [
        "#8 · QRT Challenge Data (2026)",
        "#14 · AlphaNova Biweekly (2026)",
        "Gold · WorldQuant BRAIN (2026)",
    ]:
        y_side = side_single_line(c, badge, y_side, size=7.25, leading=10.2, color=SIDE_MUTED)
    y_side -= 9

    # Technical Stack
    y_side = side_heading(c, "Технический стек", y_side)
    for skill_line in [
        "Python (15+ лет) · Async / WS",
        "Hyperliquid SDK · EIP-712",
        "CCXT · HyperEVM JSON-RPC",
        "NumPy · Pandas · Polars",
        "ClickHouse · DuckDB · SQL",
        "FastAPI · Docker · TypeScript",
        "Rust (Solana Anchor)",
    ]:
        y_side = side_single_line(c, skill_line, y_side, font="Arial-Bold", size=7.55, leading=10.8, color=WHITE)
    y_side -= 9

    # Languages
    y_side = side_heading(c, "Языки", y_side)
    y_side = side_single_line(c, "Русский — Родной", y_side, font="Arial-Bold", size=7.55, leading=10.6, color=WHITE)
    y_side = side_single_line(c, "Английский — Продвинутый", y_side, font="Arial", size=7.45, leading=10.4, color=SIDE_MUTED)

    # Education pinned near bottom
    y_edu = 74
    assert y_side > y_edu + 12, f"Sidebar collided with education: y_side={y_side}"
    y_edu = side_heading(c, "Образование", y_edu)
    y_edu = draw_text(
        c,
        "Вятский государственный гуманитарный университет",
        SIDE_PADDING,
        y_edu,
        SIDE_TEXT,
        font="Arial-Bold",
        size=7.45,
        leading=9.4,
        color=WHITE,
    )
    draw_text(
        c,
        "2007 – 2012 · Специалист: прикладная информатика (в экономике)",
        SIDE_PADDING,
        y_edu - 2,
        SIDE_TEXT,
        font="Arial",
        size=7.05,
        leading=9.0,
        color=ACCENT,
    )

    # Main column header
    y = PAGE_HEIGHT - 16 * mm
    c.setFont("Arial-Bold", 19)
    c.setFillColor(INK)
    c.drawString(MAIN_X, y, "DeFi и алгоритмический криптотрейдинг")
    y -= 15.5
    c.setFont("Arial-Bold", 9.2)
    c.setFillColor(BLUE)
    c.drawString(MAIN_X, y, "Hyperliquid (HyperCore и HyperEVM) · Маркет-мейкинг · Cross-DEX арбитраж · Python")
    y -= 16
    y = draw_text(
        c,
        "Алгоритмический трейдер и квантовый разработчик (15+ лет в production Python и высоконагруженных системах; систематическая торговля криптодеривативами с 2020 года). Разрабатываю стек маркет-мейкинга, funding/basis-арбитража и исполнения на Hyperliquid (HyperCore + HyperEVM), совмещая live дельта-нейтральные стратегии и призовые OOS-модели.",
        MAIN_X,
        y,
        MAIN_WIDTH,
        font="Arial",
        size=8.6,
        leading=10.4,
        color=INK,
    )
    y -= 9.5

    # Section 01
    y = main_heading(c, "01", "Hyperliquid и алгоритмическая криптоторговля", y)
    y = draw_role(
        c,
        y,
        "Hyperliquid Quant DeFi",
        "2026 — н.в.",
        "Основатель и Lead Quant Developer — HyperCore L1 · HyperEVM · Cross-DEX Desk",
        [
            "Реализовал маркет-мейкер Avellaneda–Stoikov v2 (латентность котирования 5,6 мкс p50, WS κ-калибровка на Mainnet BTC/ETH, Top-5 L2 OBI microprice tilt, lead-lag отмена по Binance Futures, VPIN-расширение спреда) и Post-Only ALO-исполнитель (bulk_orders/bulk_modify, trade-only EIP-712 агент-кошелёк, schedule_cancel dead-man switch, округление 5 знач. цифр): 97,2% maker share и 80,6% ALO fill rate на 269 сделках в live Hyperliquid Testnet.",
            "Построил арбитражные контуры на Mainnet L2 стаканах (paper/shadow под 9-гейтовым чек-листом Mainnet Go-Live): HyperCore Spot+Perp cash-and-carry (UBTC/UETH/USOL + HLP sweep), 5-DEX funding/basis (Hyperliquid × Lighter × Extended × dYdX v4 × Paradex с лимитами проскальзывания по L2 VWAP $10k/$50k), HIP-3 арбитраж RWA/акций между билдерами (xyz/io/para), CEX×DEX (OKX/Bybit/Binance) и коинтегрированный Stat-Arb.",
            "Разработал ончейн-сканеры HyperEVM (Chain 999) через L1Read precompiles и пулы Uniswap-V3 (HyperSwap/Project X), фиксированные ставки Pendle Boros, дельта-хедж суб-волтов HLP и мониторинг каскадов ликвидаций китов, OOS-исследование 60 370 расчётов фандинга в :00 UTC, сверку clearinghouseState каждые 15 мин (drift = 0) и kill-switch на 5% HWM-просадку (44 модуля Python, 540+ pytest-тестов).",
        ],
        url="https://github.com/KonstantinRogozhkin/hyperliquid-quant-defi",
        repo_label="KonstantinRogozhkin/hyperliquid-quant-defi",
    )
    y -= 4.5

    y = draw_role(
        c,
        y,
        "Систематические криптодеривативы и квант-турниры",
        "2020 — н.в.",
        "Независимый алгоритмический трейдер и квантовый исследователь",
        [
            "Спроектировал и вёл live дельта-нейтральные (Spot-Long + Perp/Futures-Short) и сеточные стратегии сбора волатильности на криптодеривативах (Binance, движки CCXT REST/WebSocket): убрал риск ликвидации длинной ноги при активном контроле чистой дельты (Δ), маржинального запаса, отношения комиссий к carry и дистанции до ликвидации.",
            "Quantiacs Q25 Global Leaderboard: №2 в общем зачёте по аккаунту участника (exdattlee, проверено 18.08.2026) с ликвидными криптостратегиями; лидирующая стратегия показала OOS Sharpe 3,19 против IS 2,13 за 35 дней (метрика лидерборда, не live P&L).",
            "Публичные альфа-бенчмарки (2026): №8 в Qube Research & Technologies (QRT) Challenge Data, №14 в AlphaNova Biweekly (часовые сигналы за вычетом издержек с ограничениями ортогональности), Gold в WorldQuant BRAIN (12 альф) и live-пайплайны в Numerai.",
        ],
    )
    y -= 5.5

    # Section 02
    y = main_heading(c, "02", "Квантовая инфраструктура и рыночные данные", y)
    y = draw_role(
        c,
        y,
        "Spy2Money.com и ResearchLAB",
        "2024 — н.в.",
        "Квантовый разработчик и системный архитектор",
        [
            "Создал ResearchLAB и бэктестер на 100M+ опционных строк с execution-aware учётом (аллокации, комиссии, slippage, NAV, концентрация, purged walk-forward и fail-close OOS-гейты); основная линия показала 81,4% базовой / 12,7% OOS-доходности при 10,0% MaxDD (симуляция, не live P&L).",
            "Спроектировал сбор 50+ источников (6M+ строк/день в ClickHouse, DragonflyDB/Redis Streams, PostgreSQL), 40 realtime-виджетов (криптоопционы BTC/ETH, GEX/Vanna/Charm, darkpool, IV) и удалённый MCP-сервер для 1 000+ подписчиков (рост пропускной способности 2× при снижении затрат).",
        ],
        url="https://spy2money.com",
    )
    y -= 5.5

    # Section 03
    y = main_heading(c, "03", "Инженерный и управленческий опыт", y)
    y = draw_role(
        c,
        y,
        "NEiRA AI и QuantChallenges.com",
        "2024 — н.в.",
        "Сооснователь и Tech Lead · Создатель QuantChallenges.com",
        [
            "Внедрил детерминированные контуры валидации мультиагентных систем в NEiRA AI (−60% ручных операций; Python/FastAPI, PostgreSQL, Docker) и создал QuantChallenges.com (259+ квант-соревнований, тренажёры маркет-мейкинга, калькуляторы Kelly/Sharpe).",
        ],
        url="https://quantchallenges.com",
    )
    y -= 3.5
    y = draw_role(
        c,
        y,
        "AISales / AIDA Finance Bot · CallProfit",
        "2015 — 2022",
        "Технический сооснователь и CTO (3 успешных экзита, вкл. AviHost)",
        [
            "Руководил командами до 15+ разработчиков (Python, Go Gin/Twirp, ClickHouse, PostgreSQL, Redis/RabbitMQ); масштабировал финтех-платформу AIDA до 1M+ пользователей (99,9% uptime, −70% латентности, $77K–$100K/мес выручки).",
        ],
    )

    assert 34 <= y <= 105, f"Main column vertical balance out of target range: y={y}"
    c.save()
    assert OUTPUT.read_bytes().startswith(b"%PDF-"), "PDF generation failed"
    print(f"Generated {OUTPUT} (final y={y:.1f}, side y={y_side:.1f})")


if __name__ == "__main__":
    main()
