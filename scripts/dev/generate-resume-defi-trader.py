"""Generate the 1-page English DeFi Trader (Hyperliquid) resume PDF with ReportLab."""
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas


ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "public" / "resume-defi-trader.pdf"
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
    size: float = 8.6,
    leading: float = 10.3,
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
    c.setFont("Arial-Bold", 11.7)
    c.setFillColor(INK)
    c.drawString(MAIN_X + 20, y - 0.5, title)
    c.setStrokeColor(RULE)
    c.setLineWidth(0.7)
    c.line(MAIN_X + 20, y - 6.5, MAIN_RIGHT, y - 6.5)
    return y - 19.5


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
            size=8.45,
            leading=10.05,
            color=INK,
        )
        y -= 2.6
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
    comp_w = stringWidth(company, "Arial-Bold", 10.1)
    date_w = stringWidth(date, "Arial", 8.1)
    repo_w = stringWidth(f"  ·  {repo_label}", "Arial", 7.8) if repo_label else 0.0
    assert comp_w + repo_w + date_w + 14 <= MAIN_WIDTH, (
        f"Role header overlap: {company} ({comp_w + repo_w + date_w:.1f} vs {MAIN_WIDTH:.1f})"
    )

    c.setFont("Arial-Bold", 10.1)
    c.setFillColor(INK)
    c.drawString(MAIN_X, y, company)
    if url and not repo_label:
        c.linkURL(url, (MAIN_X, y - 2, MAIN_X + comp_w, y + 10), relative=0)

    if repo_label:
        c.setFont("Arial", 7.8)
        c.setFillColor(BLUE)
        c.drawString(MAIN_X + comp_w, y, f"  ·  {repo_label}")
        if url:
            c.linkURL(url, (MAIN_X, y - 2, MAIN_X + comp_w + repo_w, y + 10), relative=0)

    c.setFont("Arial", 8.1)
    c.setFillColor(MUTED)
    c.drawRightString(MAIN_RIGHT, y, date)
    y -= 11.4
    c.setFont("Arial-Bold", 8.45)
    c.setFillColor(BLUE)
    c.drawString(MAIN_X, y, title)
    return draw_bullets(c, items, y - 10.8)


def main() -> None:
    pdfmetrics.registerFont(TTFont("Arial", REGULAR))
    pdfmetrics.registerFont(TTFont("Arial-Bold", BOLD))

    c = canvas.Canvas(str(OUTPUT), pagesize=A4)
    c.setTitle("Konstantin Rogozhkin - DeFi Trader (Hyperliquid) Resume")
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
        "DeFi & Algorithmic Trader · Quantitative Developer",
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

    # Verified Benchmarks (independent baseline for oversized #2 per SKILL.md rule 26)
    y_side = side_heading(c, "Quant Benchmarks", y_side)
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

    # Technical Stack
    y_side = side_heading(c, "Technical Stack", y_side)
    for skill_line in [
        "Python (15+ yrs) · Async / WS",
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
    y_side = side_heading(c, "Languages", y_side)
    y_side = side_single_line(c, "Russian — Native / Fluent", y_side, font="Arial-Bold", size=7.65, leading=10.6, color=WHITE)
    y_side = side_single_line(c, "English — Full Professional", y_side, font="Arial", size=7.55, leading=10.4, color=SIDE_MUTED)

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
    c.setFont("Arial-Bold", 20)
    c.setFillColor(INK)
    c.drawString(MAIN_X, y, "DeFi & Systematic Crypto Trading")
    y -= 15.5
    c.setFont("Arial-Bold", 9.4)
    c.setFillColor(BLUE)
    c.drawString(MAIN_X, y, "Hyperliquid (HyperCore & HyperEVM) · Market Making · Cross-DEX Arbitrage · Python")
    y -= 16
    y = draw_text(
        c,
        "Algorithmic trader and quantitative developer with 15+ years in production Python and low-latency data systems, and hands-on systematic crypto trading since 2020. I design and operate Hyperliquid market-making, funding/basis arbitrage, and execution engines alongside live delta-neutral derivatives strategies and top-ranked out-of-sample quant models.",
        MAIN_X,
        y,
        MAIN_WIDTH,
        font="Arial",
        size=8.8,
        leading=10.6,
        color=INK,
    )
    y -= 10

    # Section 01
    y = main_heading(c, "01", "Hyperliquid & Algorithmic Crypto Trading", y)
    y = draw_role(
        c,
        y,
        "Hyperliquid Quant DeFi",
        "2026 – Present",
        "Founder & Lead Quant Developer — HyperCore L1 · HyperEVM · Cross-DEX Desk",
        [
            "Built an Avellaneda–Stoikov v2 market maker (5.6 µs p50 quote latency, Mainnet WS κ-calibration on BTC/ETH, Top-5 L2 OBI microprice tilt, Binance lead-lag toxic-flow pull, VPIN widening) and a pure Post-Only ALO batch executor (bulk_orders/bulk_modify, EIP-712 trade-only agent wallet, schedule_cancel dead-man switch, 5-sig-fig rounding); achieved 97.2% maker share and 80.6% ALO fill rate across 269 live Hyperliquid Testnet fills.",
            "Engineered Mainnet L2 paper/shadow arbitrage sleeves gated by a 9-point Mainnet Go-Live checklist: HyperCore Spot+Perp cash-and-carry (UBTC/UETH/USOL + HLP sweep), 5-DEX funding/basis (Hyperliquid × Lighter × Extended × dYdX v4 × Paradex with $10k/$50k L2 VWAP slippage caps), HIP-3 cross-builder equity/RWA perps (xyz/io/para split-margin), CEX×DEX (OKX/Bybit/Binance), and cointegrated Stat-Arb pairs.",
            "Developed HyperEVM (Chain 999) L1Read precompile and Uniswap-V3 (HyperSwap/Project X) pool dislocation scanners, Pendle Boros fixed-vs-floating funding locks, HLP child-vault delta-hedge and whale liquidation-wall monitors, a 60,370-event :00 funding settlement OOS study, 15m clearinghouseState reconciliation (drift = 0), and 5% HWM drawdown kill-switches (44 Python modules, 540+ pytest checks).",
        ],
        url="https://github.com/KonstantinRogozhkin/hyperliquid-quant-defi",
        repo_label="KonstantinRogozhkin/hyperliquid-quant-defi",
    )
    y -= 5

    y = draw_role(
        c,
        y,
        "Systematic Crypto Derivatives & Public Quant Benchmarks",
        "2020 – Present",
        "Independent Algorithmic Trader & Quantitative Researcher",
        [
            "Designed and managed live Spot-Long + Perp/Futures-Short delta-neutral and geometric volatility-harvesting grid strategies on crypto derivatives (Binance, CCXT REST/WebSocket engines), removing long-side liquidation risk while actively controlling net portfolio delta (Δ), margin buffers, fee-to-carry ratios, and distance-to-liquidation.",
            "Quantiacs Q25 Global Leaderboard: ranked #2 overall by participant account (exdattlee, verified 18 Aug 2026) with liquid systematic crypto strategies; lead submission achieved OOS Sharpe 3.19 vs IS 2.13 after 35 days (public leaderboard metric, not live P&L).",
            "Cross-sectional & ML alpha benchmarks (2026): #8 in Qube Research & Technologies (QRT) Challenge Data, #14 in AlphaNova Biweekly Competition (hourly signals net of transaction costs with orthogonality gates), Gold in WorldQuant BRAIN (12 alphas), and live automated Numerai pipelines.",
        ],
    )
    y -= 6

    # Section 02
    y = main_heading(c, "02", "Quantitative Infrastructure & Market Data", y)
    y = draw_role(
        c,
        y,
        "Spy2Money.com & ResearchLAB",
        "2024 – Present",
        "Quantitative Developer & System Architect",
        [
            "Built ResearchLAB & Options Analytics Backtester over 100M+ rows with execution-aware accounting (allocations, fees, slippage, NAV, concentration, purged walk-forward, fail-closed OOS promotion gates); primary core lane recorded 81.4% base / 12.7% OOS return with 10.0% MaxDD (simulation, not live P&L).",
            "Architected high-load market ingestion across 50+ feeds (6M+ rows/day into ClickHouse, DragonflyDB/Redis Streams, PostgreSQL) powering 40 real-time widgets (BTC/ETH crypto options, GEX/Vanna/Charm, darkpool, IV surface) and a remote MCP server for 1,000+ subscribers, doubling throughput at lower cost.",
        ],
        url="https://spy2money.com",
    )
    y -= 6

    # Section 03
    y = main_heading(c, "03", "Production Engineering & Leadership", y)
    y = draw_role(
        c,
        y,
        "NEiRA AI & QuantChallenges.com",
        "2024 – Present",
        "Co-Founder & Tech Lead · Creator of QuantChallenges.com",
        [
            "Built deterministic LLM/agent evaluation gates and workflow systems at NEiRA AI (~60% manual ops reduction; Python/FastAPI, PostgreSQL, Docker) and created QuantChallenges.com (259+ verified quant competitions, market-making drills, and Kelly/Sharpe tools).",
        ],
        url="https://quantchallenges.com",
    )
    y -= 4
    y = draw_role(
        c,
        y,
        "AISales / AIDA Finance Bot · CallProfit",
        "2015 – 2022",
        "Technical Co-Founder & CTO (3 Startup Exits incl. AviHost)",
        [
            "Led up to 15+ developers building high-availability fintech & analytics platforms in Python, Go (Gin/Twirp), ClickHouse, PostgreSQL, and Redis/RabbitMQ; scaled AIDA to 1M+ users with 99.9% uptime, 70% lower latency, and $77K–$100K/mo peak revenue.",
        ],
    )

    assert 34 <= y <= 105, f"Main column vertical balance out of target range: y={y}"
    c.save()
    assert OUTPUT.read_bytes().startswith(b"%PDF-"), "PDF generation failed"
    print(f"Generated {OUTPUT} (final y={y:.1f}, side y={y_side:.1f})")


if __name__ == "__main__":
    main()
