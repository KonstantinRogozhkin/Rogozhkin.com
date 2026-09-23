"""Build the focused Quantiacs application PDF with ReportLab."""
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Image, PageBreak, Paragraph, SimpleDocTemplate, Spacer

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "public" / "resume-quantiacs.pdf"
INK = colors.HexColor("#172033")
ACCENT = colors.HexColor("#176b70")
STYLES = {
    "name": ParagraphStyle("name", fontName="Helvetica-Bold", fontSize=25, leading=29, textColor=INK, spaceAfter=5),
    "headline": ParagraphStyle("headline", fontName="Helvetica-Bold", fontSize=11, leading=15, textColor=ACCENT, spaceAfter=9),
    "contact": ParagraphStyle("contact", fontName="Helvetica", fontSize=9, leading=13, textColor=INK, spaceAfter=12),
    "section": ParagraphStyle("section", fontName="Helvetica-Bold", fontSize=12, leading=16, textColor=ACCENT, spaceBefore=12, spaceAfter=5, keepWithNext=True),
    "body": ParagraphStyle("body", fontName="Helvetica", fontSize=10, leading=14, textColor=INK, spaceAfter=6),
    "note": ParagraphStyle("note", fontName="Helvetica", fontSize=8, leading=11, textColor=colors.HexColor("#55616c"), spaceAfter=5),
}

# ponytail: one focused profile; ReportLab handles wrapping and pagination.
CONTENT = [
    ("name", "Konstantin Rogozhkin"),
    ("headline", "SEO &amp; Web Development | Quantitative Research"),
    ("contact", '<link href="mailto:konstantin@rogozhkin.com">konstantin@rogozhkin.com</link> &nbsp; | &nbsp; <link href="https://rogozhkin.com">rogozhkin.com</link> &nbsp; | &nbsp; <link href="https://github.com/konstantinRogozhkin">GitHub</link>'),
    ("body", "Software engineer and quantitative researcher with hands-on experience in SEO, website development and business analytics. Currently participating in a Quantiacs competition and operating a search-driven portal for people exploring quantitative finance and research opportunities."),
    ("section", "Selected project: Quant Challenges"),
    ("body", '<b>Creator / developer</b> &nbsp; | &nbsp; <link href="https://quantchallenges.com" color="#176b70">quantchallenges.com</link>'),
    ("body", "Built an independent discovery portal for quantitative trading, financial machine learning, forecasting and alpha research competitions. Organizes opportunities by research topic, deadlines, rewards and eligibility, with links to organizer sources."),
    ("body", "Built the portal specifically for SEO and already generate around <b>20 targeted Google Search clicks per day</b> from people interested in quantitative research. See potential to scale the portal to <b>1,000+ daily visitors</b> through broader search coverage and continued development."),
    ("body", "<b>Measured search visibility:</b> 318 Google Search clicks, approximately 12.3K impressions and 2.6% CTR over 28 days."),
    ("note", "Source: Google Search Console, Web search, 25 Aug-21 Sep 2026; checked 23 Sep 2026. Current daily clicks are rounded (latest 24-hour view: 18). The 1,000+ daily visitor figure is a scaling ambition, not a current result."),
    ("section", "Relevant experience"),
    ("body", "<b>Quantitative research &amp; Quantiacs participation | Current</b><br/>Research systematic trading strategies and participate in a Quantiacs competition. Bring a participant's perspective on discovering contests, understanding requirements and moving from initial interest to research work."),
    ("body", "<b>AviHost | Co-Founder | 2007-2013</b><br/>Developed the website and internal systems for a hosting business. Worked on search engine promotion, Google AdWords and Yandex Direct campaigns, service offers, customer support and partner relationships."),
    ("body", "<b>CallProfit | IT Director | 2015-2017</b><br/>Built websites, CRM integrations and call-center automation. Implemented real-time reporting on operator conversion and activity, with business reporting in Google Data Studio."),
    ("body", "<b>AISales | Chief Technology Officer | Aug 2017-Feb 2022</b><br/>Developed chatbot and automation products for customer engagement, sales and support, combining technical delivery with an understanding of customer journeys."),
    ("section", "Capabilities"),
    ("body", "SEO portal development; search intent and content structure; Google Search Console analysis; website implementation; conversion reporting and CRM automation; quantitative research and independent project delivery."),
    ("section", "Education &amp; current status"),
    ("body", "<b>Vyatka State Humanitarian University | 2007-2012</b><br/>Specialist degree in Applied Informatics (Economics)."),
    ("body", "Currently working and exploring a growth role that combines SEO, web development and quantitative finance. Collaboration format and availability to be discussed."),
]


def main():
    story = [Paragraph(text, STYLES[style]) for style, text in CONTENT]
    story.insert(3, Spacer(1, 3))
    story.extend([
        PageBreak(),
        Paragraph("Quant Challenges: organic search evidence", STYLES["section"]),
        Paragraph('<link href="https://quantchallenges.com" color="#176b70">quantchallenges.com</link> | Google Search Console', STYLES["headline"]),
        Paragraph("587 web search clicks over the period shown; 236 indexed pages. Screenshot supplied by the site owner on 23 September 2026.", STYLES["body"]),
        Spacer(1, 12),
        Image(str(ROOT / "public" / "quantchallenges-search-console.png"), width=509, height=431),
        Spacer(1, 12),
        Paragraph("This overview covers a different period from the 28-day performance figures on page 1. The screenshot is reproduced as supplied.", STYLES["note"]),
    ])
    doc = SimpleDocTemplate(str(OUTPUT), pagesize=A4, rightMargin=43, leftMargin=43,
                            topMargin=35, bottomMargin=35,
                            title="Konstantin Rogozhkin - SEO, Web Development and Quantitative Research",
                            author="Konstantin Rogozhkin")
    doc.build(story)
    assert OUTPUT.read_bytes().startswith(b"%PDF-"), "PDF generation failed"
    print(OUTPUT)


if __name__ == "__main__":
    main()
