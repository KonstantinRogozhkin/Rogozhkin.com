"""Build the focused Quantiacs application PDF with ReportLab."""
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Image, PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "public" / "resume-quantiacs.pdf"
INK = colors.HexColor("#172033")
ACCENT = colors.HexColor("#176b70")
STYLES = {
    "name": ParagraphStyle("name", fontName="Helvetica-Bold", fontSize=25, leading=29, textColor=INK, spaceAfter=5),
    "headline": ParagraphStyle("headline", fontName="Helvetica-Bold", fontSize=11, leading=15, textColor=ACCENT, spaceAfter=9),
    "contact": ParagraphStyle("contact", fontName="Helvetica", fontSize=9, leading=13, textColor=INK, spaceAfter=12),
    "section": ParagraphStyle("section", fontName="Helvetica-Bold", fontSize=12, leading=16, textColor=ACCENT, spaceBefore=9, spaceAfter=5, keepWithNext=True),
    "body": ParagraphStyle("body", fontName="Helvetica", fontSize=9.5, leading=12.5, textColor=INK, spaceAfter=4),
    "note": ParagraphStyle("note", fontName="Helvetica", fontSize=8, leading=11, textColor=colors.HexColor("#55616c"), spaceAfter=5),
}

# ponytail: one focused profile; ReportLab handles wrapping and pagination.
CONTENT = [
    ("name", "Konstantin Rogozhkin"),
    ("headline", "Product Engineering &amp; Growth | SEO, AI Search &amp; Chatbots"),
    ("contact", '<link href="mailto:konstantin@rogozhkin.com">konstantin@rogozhkin.com</link> &nbsp; | &nbsp; <link href="https://rogozhkin.com">rogozhkin.com</link> &nbsp; | &nbsp; <link href="https://github.com/konstantinRogozhkin">GitHub</link>'),
    ("body", "Software engineer and quantitative researcher with 15+ years building chatbots, AI agents, analytics platforms and websites. Combine product delivery with SEO and audience acquisition. Active Quantiacs participant and creator of Quant Challenges."),
    ("section", "Selected project: Quant Challenges"),
    ("body", '<b>Creator / developer</b> &nbsp; | &nbsp; <link href="https://quantchallenges.com" color="#176b70">quantchallenges.com</link>'),
    ("body", "Built an independent SEO portal for trading, financial ML and forecasting competitions, organized by topic, deadlines, rewards and eligibility, with links to organizer sources."),
    ("body", "Built the portal specifically for SEO and already generate around <b>20 targeted Google Search clicks per day</b> from people interested in quantitative research. See potential to scale the portal to <b>1,000+ daily visitors</b> through broader search coverage and continued development."),
    ("body", "<b>Measured search visibility:</b> 318 Google Search clicks, approximately 12.3K impressions and 2.6% CTR over 28 days."),
    ("note", "Source: Google Search Console, Web search, 25 Aug-21 Sep 2026; checked 23 Sep 2026. Current daily clicks are rounded (latest 24-hour view: 18). The 1,000+ daily visitor figure is a scaling ambition, not a current result."),
    ("section", "Relevant experience"),
    ("body", "<b>Spy2Money / ResearchLAB | Quantitative Research &amp; Engineering</b><br/>Building automated strategy discovery, candidate generation and reproducible OOS/robustness evaluation. Aim to scale research throughput and develop more robust strategies. Q25 account <b>exploit</b>: <link href='https://quantiacs.com/statistic/20261396' color='#176b70'>MACD RSI75 Vol Cap 40</link> showed OOS Sharpe 2.485, 62 days after submission (23 Sep 2026). <link href='https://quantiacs.com/statistic/20595101' color='#176b70'>ResearchLAB submissions</link> are also under public evaluation; early results have short histories."),
    ("body", "<b>AIDA chatbot / AISales | CTO &amp; Team Lead | 2017-2022</b><br/>Led development and launch of a financial chatbot used by <b>over 1 million people</b> across VK, WhatsApp and Telegram. Managed 15+ developers; built conversational journeys matching users with credit and loan offers, supporting customer engagement and conversion at scale."),
    ("body", "<b>Chatbots &amp; targeted audience acquisition</b><br/>Build chatbot-assisted workflows to identify relevant people and attract them through LinkedIn and other social networks. Connect audience discovery, personalized engagement and CRM follow-up to reach the right prospective users."),
    ("body", "<b>AI search visibility (GEO / AEO)</b><br/>Optimize sites for discovery and recommendations in ChatGPT and other AI systems. Quant Challenges has recorded 441 impressions in Google generative AI features over the selected three-month reporting window."),
    ("body", "<b>Spy2Money | 2024-Present</b><br/>Developed a trading analytics platform with 20+ real-time widgets for 1,000+ subscribers, alongside quantitative research and backtesting tools."),
    ("body", "<b>AI agents, affiliate products &amp; media platforms</b><br/>Tech Lead Software Engineer at neira.sale (2024-2026): AI agents and workflow automation. Project work in 2026: Leads.su affiliate platform and support agents; SuperEgo AI media and learning workflows."),
    ("body", "<b>Earlier experience: AviHost &amp; CallProfit</b><br/>Co-founded AviHost (2007-2013), developing its website, SEO and advertising. As IT Director at CallProfit (2015-2017), delivered CRM automation and conversion reporting."),
    ("section", "Education &amp; current status"),
    ("body", "<b>Vyatka State Humanitarian University | 2007-2012</b><br/>Specialist degree in Applied Informatics (Economics)."),
    ("body", "Currently working and exploring a growth role that combines SEO, web development and quantitative finance. Collaboration format and availability to be discussed."),
]


def main():
    header = Table([[
        [Paragraph(text, STYLES[style]) for style, text in CONTENT[:3]],
        Image(str(ROOT / "public" / "main-photo.png"), width=75, height=75 * 1218 / 1176),
    ]], colWidths=[418, 79], style=[
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("TOPPADDING", (0, 0), (-1, -1), 0),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
    ])
    story = [header, Spacer(1, 12)]
    story.extend(Paragraph(text, STYLES[style]) for style, text in CONTENT[3:])
    story.extend([
        PageBreak(),
        Paragraph("Quant Challenges: organic search evidence", STYLES["section"]),
        Paragraph('<link href="https://quantchallenges.com" color="#176b70">quantchallenges.com</link> | Google Search Console', STYLES["headline"]),
        Paragraph("587 web search clicks over the period shown; 236 indexed pages. Screenshot supplied by the site owner on 23 September 2026.", STYLES["body"]),
        Spacer(1, 12),
        Image(str(ROOT / "public" / "quantchallenges-search-console.png"), width=509, height=431),
        Spacer(1, 12),
        Paragraph("This overview covers a different period from the 28-day performance figures on page 1. The screenshot is reproduced as supplied.", STYLES["note"]),
        PageBreak(),
        Paragraph("Quant Challenges: search traffic &amp; content", STYLES["section"]),
        Paragraph('<link href="https://quantchallenges.com" color="#176b70">quantchallenges.com</link> | Google Search Console', STYLES["headline"]),
        Paragraph("318 search clicks and approximately 12.3K impressions. The content and query breakdown shows relevant discovery traffic reaching competition pages.", STYLES["body"]),
        Spacer(1, 12),
        Image(str(ROOT / "public" / "quantchallenges-search-insights.png"), width=509, height=500),
        Spacer(1, 12),
        Paragraph("Screenshot supplied by the site owner on 23 September 2026. The totals match the independently checked 25 Aug-21 Sep 2026 performance report. Comparison percentages are reproduced as shown; the comparison period is not visible in this screenshot.", STYLES["note"]),
        PageBreak(),
        Paragraph("Quant Challenges: generative AI visibility", STYLES["section"]),
        Paragraph('<link href="https://quantchallenges.com" color="#176b70">quantchallenges.com</link> | Google Search Console', STYLES["headline"]),
        Paragraph("441 impressions in Google's generative AI features, with the three-month filter selected. The report includes competition category pages and the homepage.", STYLES["body"]),
        Spacer(1, 12),
        Image(str(ROOT / "public" / "quantchallenges-ai-search.png"), width=509, height=264),
        Spacer(1, 12),
        Paragraph("Screenshot supplied by the site owner on 23 September 2026. These are Google AI impressions, not clicks or ChatGPT referrals. ChatGPT optimization is listed as a candidate capability; this screenshot measures Google visibility only.", STYLES["note"]),
    ])
    doc = SimpleDocTemplate(str(OUTPUT), pagesize=A4, rightMargin=43, leftMargin=43,
                            topMargin=35, bottomMargin=35,
                            title="Konstantin Rogozhkin - Product Engineering, Growth and Quantitative Research",
                            author="Konstantin Rogozhkin")
    doc.build(story)
    assert OUTPUT.read_bytes().startswith(b"%PDF-"), "PDF generation failed"
    print(OUTPUT)


if __name__ == "__main__":
    main()
