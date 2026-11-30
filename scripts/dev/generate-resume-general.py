"""Generate the canonical 1-page English resume PDF (public/resume.pdf) with ReportLab."""
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas


ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "public" / "resume.pdf"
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
    size: float = 8.6,
    leading: float = 10.3,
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
    c.setFont("Arial-Bold", 11.6)
    c.setFillColor(INK)
    c.drawString(MAIN_X + 20, y - 0.5, title)
    c.setStrokeColor(RULE)
    c.setLineWidth(0.7)
    c.line(MAIN_X + 20, y - 6.5, MAIN_RIGHT, y - 6.5)
    return y - 19


def draw_bullets(c: canvas.Canvas, items: list[str], y: float) -> float:
    for item in items:
        c.setFont("Arial-Bold", 8.7)
        c.setFillColor(BLUE)
        c.drawString(MAIN_X, y, "•")
        y = draw_text(
            c,
            item,
            MAIN_X + 10.5,
            y,
            MAIN_WIDTH - 10.5,
            font="Arial",
            size=8.55,
            leading=10.35,
            color=INK,
        )
        y -= 3.2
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
    comp_w = stringWidth(company, "Arial-Bold", 10.0)
    date_w = stringWidth(date, "Arial", 8.05)
    badge_w = stringWidth(f"  ·  {link_badge}", "Arial", 7.75) if link_badge else 0.0
    assert comp_w + badge_w + date_w + 14 <= MAIN_WIDTH, (
        f"Role header overlap: {company} ({comp_w + badge_w + date_w:.1f} vs {MAIN_WIDTH:.1f})"
    )

    c.setFont("Arial-Bold", 10.0)
    c.setFillColor(INK)
    c.drawString(MAIN_X, y, company)
    if url and not link_badge:
        c.linkURL(url, (MAIN_X, y - 2, MAIN_X + comp_w, y + 10), relative=0)

    if link_badge:
        c.setFont("Arial", 7.75)
        c.setFillColor(BLUE)
        c.drawString(MAIN_X + comp_w, y, f"  ·  {link_badge}")
        if url:
            c.linkURL(url, (MAIN_X, y - 2, MAIN_X + comp_w + badge_w, y + 10), relative=0)

    c.setFont("Arial", 8.05)
    c.setFillColor(MUTED)
    c.drawRightString(MAIN_RIGHT, y, date)
    y -= 11.2
    c.setFont("Arial-Bold", 8.35)
    c.setFillColor(BLUE)
    c.drawString(MAIN_X, y, title)
    return draw_bullets(c, items, y - 10.5)


def main() -> None:
    pdfmetrics.registerFont(TTFont("Arial", REGULAR))
    pdfmetrics.registerFont(TTFont("Arial-Bold", BOLD))

    c = canvas.Canvas(str(OUTPUT), pagesize=A4)
    c.setTitle("Konstantin Rogozhkin — Quantitative Developer & Systematic Researcher")
    c.setAuthor("Konstantin Rogozhkin")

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
    c.drawString(SIDE_PADDING, y_side, "Konstantin")
    y_side -= 21
    c.drawString(SIDE_PADDING, y_side, "Rogozhkin")
    y_side -= 17
    y_side = draw_text(
        c,
        "Quantitative Developer & Systematic Researcher",
        SIDE_PADDING,
        y_side,
        SIDE_TEXT,
        font="Arial-Bold",
        size=8.4,
        leading=10.4,
        color=ACCENT,
    )
    y_side -= 11

    # Contact
    y_side = side_heading(c, "Contact", y_side)
    y_side = side_single_line(c, "konstantin@rogozhkin.com", y_side, size=7.4, url="mailto:konstantin@rogozhkin.com")
    y_side = side_single_line(c, "rogozhkin.com", y_side, size=7.4, url="https://rogozhkin.com")
    y_side = side_single_line(c, "github.com/KonstantinRogozhkin", y_side, size=7.25, url="https://github.com/KonstantinRogozhkin")
    y_side = side_single_line(c, "linkedin.com/in/konstantin-rogozhkin", y_side, size=7.0, url="https://www.linkedin.com/in/konstantin-rogozhkin/")
    y_side = side_single_line(c, "t.me/konstik", y_side, size=7.4, url="https://t.me/konstik")
    y_side = side_single_line(c, "Remote", y_side, size=7.4)
    y_side -= 9

    # Public Quant Benchmarks
    y_side = side_heading(c, "Public Benchmarks", y_side)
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
    y_side = side_single_line(c, "exdattlee · verified 18 Aug 2026", y_side - 1, size=7.05, leading=11.5, color=ACCENT)
    for badge in [
        "#8 · QRT Challenge Data (2026)",
        "#14 · AlphaNova Biweekly (2026)",
        "Gold · WorldQuant BRAIN (2026)",
    ]:
        y_side = side_single_line(c, badge, y_side, size=7.25, leading=10.2, color=SIDE_MUTED)
    y_side -= 9

    # Core Stack (matches LinkedIn general profile)
    y_side = side_heading(c, "Core Stack", y_side)
    for skill_line in [
        "Python (15+ yrs) · Async / WS",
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
    y_side = side_heading(c, "Languages", y_side)
    y_side = side_single_line(c, "Russian — Native", y_side, font="Arial-Bold", size=7.65, leading=10.6, color=WHITE)
    y_side = side_single_line(c, "English — Full Professional", y_side, font="Arial", size=7.5, leading=10.4, color=SIDE_MUTED)

    # Education pinned near bottom
    y_edu = 72
    assert y_side > y_edu + 12, f"Sidebar collided with education: y_side={y_side}"
    y_edu = side_heading(c, "Education", y_edu)
    y_edu = draw_text(
        c,
        "Vyatka State Humanitarian University",
        SIDE_PADDING,
        y_edu,
        SIDE_TEXT,
        font="Arial-Bold",
        size=7.65,
        leading=9.7,
        color=WHITE,
    )
    draw_text(
        c,
        "2007 – 2012 · Specialist Degree in Applied Informatics (Economics)",
        SIDE_PADDING,
        y_edu - 2,
        SIDE_TEXT,
        font="Arial",
        size=7.15,
        leading=9.2,
        color=ACCENT,
    )

    # Main column header
    y = PAGE_HEIGHT - 16 * mm
    h1 = "Quantitative & Trading Systems"
    h1_size = 19.5
    assert stringWidth(h1, "Arial-Bold", h1_size) <= MAIN_WIDTH, "H1 too wide"
    c.setFont("Arial-Bold", h1_size)
    c.setFillColor(INK)
    c.drawString(MAIN_X, y, h1)
    y -= 15.5
    sub_h1 = "Systematic Strategies · Market Microstructure · High-Load Data Infrastructure"
    assert stringWidth(sub_h1, "Arial-Bold", 9.3) <= MAIN_WIDTH, "Subtitle too wide"
    c.setFont("Arial-Bold", 9.3)
    c.setFillColor(BLUE)
    c.drawString(MAIN_X, y, sub_h1)
    y -= 16
    y = draw_text(
        c,
        "Quantitative developer, system architect, and technical founder (3 startup exits) with 15+ years in production Python, ML, and distributed data platforms, and hands-on algorithmic trading since 2020. Creator of Spy2Money, ResearchLAB, and Quant Challenges, focusing on reproducible out-of-sample validation, execution-aware modeling, and real-time market systems.",
        MAIN_X,
        y,
        MAIN_WIDTH,
        font="Arial",
        size=8.7,
        leading=10.5,
        color=INK,
    )
    y -= 9.5

    # Section 01
    y = main_heading(c, "01", "Quantitative Platforms & Systematic Trading", y)
    y = draw_role(
        c,
        y,
        "Spy2Money & ResearchLAB",
        "Jan 2024 – Present",
        "Quantitative Developer, System Architect & Founder of ResearchLAB",
        [
            "Built ResearchLAB — an immutable, multi-agent strategy discovery and evaluation OS (PostgreSQL, DuckDB/Parquet, FastAPI, Docker+gVisor, macOS SwiftUI compute client) with purged walk-forward validation and execution-aware accounting over 100M+ options rows (81.4% base / 12.7% OOS return, 10.0% MaxDD on core lane; simulation, not live P&L).",
            "Architected Spy2Money's real-time ingestion across 50+ feeds (6M+ rows/day into ClickHouse, DragonflyDB/Redis Streams, PostgreSQL), shipping 40 US & crypto (BTC/ETH) options flow, darkpool, and GEX/IV widgets plus a remote OAuth MCP server for 1,000+ subscribers (2× throughput at lower infrastructure cost).",
        ],
        url="https://spy2money.com",
        link_badge="spy2money.com",
    )
    y -= 4.5

    y = draw_role(
        c,
        y,
        "Independent Quantitative Research & Algorithmic Trading",
        "Nov 2020 – Present",
        "Algorithmic Trading Developer & Systematic Researcher",
        [
            "Public quant competitions (2026): #2 on Quantiacs Q25 Global Leaderboard by account (exdattlee, verified 18 Aug 2026; liquid crypto strategies, lead OOS Sharpe 3.19 vs IS 2.13 at 35d; leaderboard metric, not live P&L), #8 in QRT Challenge Data, #14 in AlphaNova Biweekly (hourly net-of-cost signals), Gold in WorldQuant BRAIN, and live zero-miss Numerai ensembles.",
            "Systematic crypto & futures trading (2020–Present): designed and operated live delta-neutral (Spot-Long + Perp-Short) and geometric volatility-harvesting grid systems (Python, CCXT REST/WebSocket, vectorbt) with continuous net-delta (Δ), margin buffer, fee-to-carry, and liquidation-distance controls.",
            "On-chain & DEX microstructure R&D (hl.rogozhkin.com · github.com/KonstantinRogozhkin/hyperliquid-quant-defi): open-source multi-venue perp DEX stack covering Avellaneda–Stoikov quoting, Post-Only ALO routing (97.2% maker share on Testnet), cross-DEX / Spot+Perp funding & basis scanners (Hyperliquid, dYdX, Lighter, HyperEVM), and 15m clearinghouse reconciliation.",
        ],
        url="https://github.com/KonstantinRogozhkin/hyperliquid-quant-defi",
    )
    y -= 5.5

    # Section 02
    y = main_heading(c, "02", "Ecosystem Products & AI Engineering", y)
    y = draw_role(
        c,
        y,
        "Quant Challenges & Hedge Fund Atlas",
        "Jul 2026 – Present",
        "Founder & Product Engineer",
        [
            "Built quantchallenges.com (259+ verified quant competitions, 530+ daily-synced direct ATS quant jobs across 50+ boards, interactive market-making & 80-in-8 drills, Kelly/Sharpe tools) and hedgefundatlas.com (source-linked SEC Form 13F catalog of 260+ institutional managers; Next.js, TypeScript, Cloudflare Workers).",
        ],
        url="https://quantchallenges.com",
        link_badge="quantchallenges.com",
    )
    y -= 3.5

    y = draw_role(
        c,
        y,
        "NEiRA AI",
        "Jan 2024 – Jul 2026",
        "Co-Founder & Tech Lead",
        [
            "Architected multi-agent workflow automation (neira.sale) with deterministic prompt/model evaluation suites, leakage checks, regression harnesses, and human-in-the-loop routing, reducing manual operational work by ~60% (Python/FastAPI, TypeScript, PostgreSQL/Prisma, Docker, n8n, Dify).",
        ],
    )
    y -= 5.5

    # Section 03
    y = main_heading(c, "03", "Prior Startup Leadership (3 Exits)", y)
    y = draw_role(
        c,
        y,
        "AISales / AIDA Finance Bot (Exited 2022)",
        "Aug 2017 – Feb 2022",
        "Co-Founder & CTO",
        [
            "Co-founded AISales and led 15+ developers building the AIDA conversational fintech platform from zero to exit: 1M+ users across Telegram/WhatsApp/VK, +25–40% ML credit-matching accuracy, 99.9% uptime, 70% latency reduction, and $77K–$100K/mo peak revenue (Python/Go, ClickHouse, Redis/RabbitMQ).",
        ],
    )
    y -= 4
    y = draw_role(
        c,
        y,
        "CallProfit (Exited 2017) · AviHost (Exited 2012)",
        "2007 – 2017",
        "Co-Founder & CTO",
        [
            "Built and exited CallProfit (remote call-center IT infrastructure, Bitrix24/Oktell telephony automation, +35% sales conversion, −40% operational cost) and AviHost (shared/VPS hosting provider, Linux/DNS/DB operations).",
        ],
    )

    assert 34 <= y <= 115, f"Main column vertical balance out of target range: y={y}"
    c.save()
    assert OUTPUT.read_bytes().startswith(b"%PDF-"), "PDF generation failed"
    print(f"Generated {OUTPUT} (final y={y:.1f}, side y={y_side:.1f})")


if __name__ == "__main__":
    main()
