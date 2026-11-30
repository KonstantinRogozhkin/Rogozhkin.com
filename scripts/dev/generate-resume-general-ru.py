"""Generate the canonical 1-page Russian resume PDF (public/resume-ru.pdf) with ReportLab."""
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas


ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "public" / "resume-ru.pdf"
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


INLINE_LINKS = {
    "hl.rogozhkin.com": "https://hl.rogozhkin.com/",
    "github.com/KonstantinRogozhkin/hyperliquid-quant-defi": "https://github.com/KonstantinRogozhkin/hyperliquid-quant-defi",
    "quantchallenges.com": "https://quantchallenges.com/",
    "hedgefundatlas.com": "https://hedgefundatlas.com/",
    "neira.sale": "https://neira.sale/",
}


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
        for token, url in INLINE_LINKS.items():
            idx = line.find(token)
            if idx != -1:
                x0 = x + stringWidth(line[:idx], font, size)
                x1 = x0 + stringWidth(token, font, size)
                c.linkURL(url, (x0, y - 2, x1, y + size), relative=0)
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
    c.setFont("Arial-Bold", 11.5)
    c.setFillColor(INK)
    c.drawString(MAIN_X + 20, y - 0.5, title)
    c.setStrokeColor(RULE)
    c.setLineWidth(0.7)
    c.line(MAIN_X + 20, y - 6.5, MAIN_RIGHT, y - 6.5)
    return y - 19


def draw_bullets(c: canvas.Canvas, items: list[str], y: float) -> float:
    for item in items:
        c.setFont("Arial-Bold", 8.6)
        c.setFillColor(BLUE)
        c.drawString(MAIN_X, y, "•")
        y = draw_text(
            c,
            item,
            MAIN_X + 10.5,
            y,
            MAIN_WIDTH - 10.5,
            font="Arial",
            size=8.4,
            leading=10.15,
            color=INK,
        )
        y -= 3.0
    return y


def draw_role(
    c: canvas.Canvas,
    y: float,
    company: str,
    date: str,
    title: str,
    items: list[str],
    url: str | None = None,
    link_badge: str | None = None,
) -> float:
    comp_w = stringWidth(company, "Arial-Bold", 9.85)
    date_w = stringWidth(date, "Arial", 8.0)
    badge_w = stringWidth(f"  ·  {link_badge}", "Arial", 7.7) if link_badge else 0.0
    assert comp_w + badge_w + date_w + 14 <= MAIN_WIDTH, (
        f"Role header overlap: {company} ({comp_w + badge_w + date_w:.1f} vs {MAIN_WIDTH:.1f})"
    )

    c.setFont("Arial-Bold", 9.85)
    c.setFillColor(INK)
    c.drawString(MAIN_X, y, company)
    if url and not link_badge:
        c.linkURL(url, (MAIN_X, y - 2, MAIN_X + comp_w, y + 10), relative=0)

    if link_badge:
        c.setFont("Arial", 7.7)
        c.setFillColor(BLUE)
        c.drawString(MAIN_X + comp_w, y, f"  ·  {link_badge}")
        if url:
            c.linkURL(url, (MAIN_X, y - 2, MAIN_X + comp_w + badge_w, y + 10), relative=0)

    c.setFont("Arial", 8.0)
    c.setFillColor(MUTED)
    c.drawRightString(MAIN_RIGHT, y, date)
    y -= 11.0
    c.setFont("Arial-Bold", 8.25)
    c.setFillColor(BLUE)
    c.drawString(MAIN_X, y, title)
    return draw_bullets(c, items, y - 10.3)


def main() -> None:
    pdfmetrics.registerFont(TTFont("Arial", REGULAR))
    pdfmetrics.registerFont(TTFont("Arial-Bold", BOLD))

    c = canvas.Canvas(str(OUTPUT), pagesize=A4)
    c.setTitle("Константин Рогожкин — Квантовый разработчик и системный архитектор")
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
        "Квантовый разработчик и исследователь стратегий",
        SIDE_PADDING,
        y_side,
        SIDE_TEXT,
        font="Arial-Bold",
        size=8.25,
        leading=10.2,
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

    # Public Quant Benchmarks
    y_side = side_heading(c, "Публичные рейтинги", y_side)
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

    # Core Stack
    y_side = side_heading(c, "Основной стек", y_side)
    for skill_line in [
        "Python (15+ лет) · Async / WS",
        "NumPy · Pandas · Polars",
        "LightGBM · PyTorch · Sklearn",
        "ClickHouse · DuckDB · SQL",
        "FastAPI · CCXT · Web3 RPC",
        "TypeScript · React / Next.js",
        "Go · Docker · Grafana",
    ]:
        y_side = side_single_line(c, skill_line, y_side, font="Arial-Bold", size=7.5, leading=10.8, color=WHITE)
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
    h1 = "Квантовые и торговые системы"
    h1_size = 19.0
    assert stringWidth(h1, "Arial-Bold", h1_size) <= MAIN_WIDTH, "H1 too wide"
    c.setFont("Arial-Bold", h1_size)
    c.setFillColor(INK)
    c.drawString(MAIN_X, y, h1)
    y -= 15
    sub_h1 = "Систематические стратегии · Микроструктура рынка · Инженерия данных"
    assert stringWidth(sub_h1, "Arial-Bold", 9.1) <= MAIN_WIDTH, "Subtitle too wide"
    c.setFont("Arial-Bold", 9.1)
    c.setFillColor(BLUE)
    c.drawString(MAIN_X, y, sub_h1)
    y -= 16
    y = draw_text(
        c,
        "Квантовый разработчик, системный архитектор и технический сооснователь (3 экзита) с 15+ годами опыта в production Python, ML и высоконагруженных системах данных и практикой алгоритмического трейдинга с 2020 года. Создатель Spy2Money, ResearchLAB и Quant Challenges; фокус на строгой вневыборочной валидации, учёте издержек исполнения и аналитике реального времени.",
        MAIN_X,
        y,
        MAIN_WIDTH,
        font="Arial",
        size=8.55,
        leading=10.3,
        color=INK,
    )
    y -= 9

    # Section 01
    y = main_heading(c, "01", "Квантовые платформы и систематический трейдинг", y)
    y = draw_role(
        c,
        y,
        "Spy2Money и ResearchLAB",
        "Янв 2024 — н.в.",
        "Квантовый разработчик, системный архитектор и основатель ResearchLAB",
        [
            "Построил ResearchLAB — воспроизводимую мультиагентную систему поиска и оценки стратегий (PostgreSQL, DuckDB/Parquet, FastAPI, Docker+gVisor, macOS SwiftUI клиент) с purged walk-forward валидацией и execution-aware учётом на 100M+ опционных строк (81,4% базовой / 12,7% OOS-доходности при 10,0% MaxDD на основной линии; симуляция, не live P&L).",
            "Спроектировал realtime-сбор 50+ источников в Spy2Money (6M+ строк/день в ClickHouse, DragonflyDB/Redis Streams, PostgreSQL), 40 виджетов опционных потоков США и крипто (BTC/ETH), darkpool, GEX/IV и удалённый OAuth MCP-сервер для 1 000+ подписчиков (рост пропускной способности 2× при снижении затрат).",
        ],
        url="https://spy2money.com",
        link_badge="spy2money.com",
    )
    y -= 4

    y = draw_role(
        c,
        y,
        "Независимые квант-исследования и алготрейдинг",
        "Ноя 2020 — н.в.",
        "Разработчик алгоритмических торговых систем и исследователь",
        [
            "Публичные квант-соревнования (2026): №2 на Quantiacs Q25 Global Leaderboard по аккаунту (exdattlee, проверено 18.08.2026; ликвидные криптостратегии, OOS Sharpe 3,19 против IS 2,13 за 35 дн.; метрика лидерборда, не live P&L), №8 в QRT Challenge Data, №14 в AlphaNova Biweekly (часовые сигналы за вычетом издержек), Gold в WorldQuant BRAIN, live-ансамбли Numerai.",
            "Систематические крипто- и фьючерсные стратегии (2020 — н.в.): спроектировал и вёл live дельта-нейтральные (Spot-Long + Perp-Short) и волатильностные сеточные системы (Python, CCXT REST/WebSocket, vectorbt) с непрерывным контролем чистой дельты (Δ), маржинального запаса и дистанции до ликвидации.",
            "On-chain и DEX-микроструктура (hl.rogozhkin.com · github.com/KonstantinRogozhkin/hyperliquid-quant-defi): открытый мультибиржевой стек для перп-DEX — котирование Avellaneda–Stoikov, Post-Only ALO-исполнение (97,2% maker share в Testnet), сканеры фандинга/базиса (Hyperliquid, dYdX, Lighter, HyperEVM) и 15-минутная сверка клиринга.",
        ],
        url="https://github.com/KonstantinRogozhkin/hyperliquid-quant-defi",
    )
    y -= 5

    # Section 02
    y = main_heading(c, "02", "Продукты для квант-экосистемы и AI-инженерия", y)
    y = draw_role(
        c,
        y,
        "Quant Challenges и Hedge Fund Atlas",
        "Июл 2026 — н.в.",
        "Основатель и Product Engineer",
        [
            "Создал quantchallenges.com (259+ проверенных квант-турниров, 530+ прямых ATS-вакансий из 50+ досок, тренажёры маркет-мейкинга и 80-in-8, калькуляторы Kelly/Sharpe) и hedgefundatlas.com (реестр 260+ инвестфондов США по отчётам SEC Form 13F; Next.js, TypeScript, Cloudflare Workers).",
        ],
        url="https://quantchallenges.com",
        link_badge="quantchallenges.com",
    )
    y -= 3.5

    y = draw_role(
        c,
        y,
        "NEiRA AI",
        "Янв 2024 — Июл 2026",
        "Сооснователь и Tech Lead",
        [
            "Спроектировал платформу мультиагентной автоматизации (neira.sale) с детерминированными тестами качества моделей, проверками утечек, регрессионными контурами и human-in-the-loop маршрутизацией (−60% ручных операций; Python/FastAPI, TypeScript, PostgreSQL/Prisma, Docker, n8n, Dify).",
        ],
    )
    y -= 5

    # Section 03
    y = main_heading(c, "03", "Опыт технического основателя (3 экзита)", y)
    y = draw_role(
        c,
        y,
        "AISales / AIDA Finance Bot (экзит 2022)",
        "Авг 2017 — Фев 2022",
        "Сооснователь и CTO",
        [
            "Масштабировал финтех-платформу AIDA с нуля до экзита, руководя 15+ разработчиками: 1M+ пользователей в Telegram/WhatsApp/VK, +25–40% точности ML-подбора кредитов, 99,9% uptime, −70% латентности и $77K–$100K/мес выручки (Python/Go, ClickHouse, Redis/RabbitMQ).",
        ],
    )
    y -= 4
    y = draw_role(
        c,
        y,
        "CallProfit (экзит 2017) · AviHost (экзит 2012)",
        "2007 — 2017",
        "Сооснователь и CTO",
        [
            "Построил и продал CallProfit (ИТ-инфраструктура удалённого колл-центра, автоматизация Bitrix24/Oktell, +35% конверсии, −40% затрат) и AviHost (хостинг-провайдер, эксплуатация Linux/DNS/БД).",
        ],
    )

    assert 34 <= y <= 115, f"Main column vertical balance out of target range: y={y}"
    c.save()
    assert OUTPUT.read_bytes().startswith(b"%PDF-"), "PDF generation failed"
    print(f"Generated {OUTPUT} (final y={y:.1f}, side y={y_side:.1f})")


if __name__ == "__main__":
    main()
