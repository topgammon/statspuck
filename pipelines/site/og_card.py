"""Site-wide share preview card (Open Graph / X) for statspuck.com.

Writes public/og/statspuck.png (1200x630). Run once by hand when the branding changes:
    python pipelines/site/og_card.py
"""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
FONTS = ROOT / "pipelines" / "draft-rater" / "fonts"
LOGO = ROOT / "public" / "statspuck-logo-480.png"
OUT = ROOT / "public" / "og" / "statspuck.png"

W, H = 1200, 630
BG = (11, 13, 16)  # Obsidian Black
PANEL = (20, 23, 31)  # Carbon Slate
LINE = (38, 43, 54)
INK = (248, 250, 252)
MUTED = (148, 163, 184)
CRIMSON = (225, 29, 72)
ICE = (56, 189, 248)


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(FONTS / name), size)


def tracked(draw: ImageDraw.ImageDraw, xy: tuple[int, int], text: str, f: ImageFont.FreeTypeFont, fill, spacing: float) -> None:
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=f, fill=fill)
        x += draw.textlength(ch, font=f) + spacing


def main() -> None:
    image = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(image)

    # Brand frame: crimson top + left bars (matches the module share cards).
    draw.rectangle((0, 0, W, 8), fill=CRIMSON)
    draw.rectangle((0, 0, 16, H), fill=CRIMSON)

    # Logo panel on the left.
    draw.rounded_rectangle((64, 96, 444, 476), radius=28, fill=PANEL, outline=LINE, width=2)
    logo = Image.open(LOGO).convert("RGBA")
    logo.thumbnail((320, 320), Image.Resampling.LANCZOS)
    image.paste(logo, (64 + (380 - logo.width) // 2, 96 + (380 - logo.height) // 2), logo)

    # Headline block on the right.
    x = 500
    tracked(draw, (x, 120), "STATSPUCK", font("Barlow-Bold.ttf", 24), CRIMSON, 5)
    head = font("Oswald-Bold.ttf", 58)
    draw.text((x, 166), "EVERY HOCKEY DECISION,", font=head, fill=INK)
    draw.text((x, 246), "SETTLED BY THE MATH.", font=head, fill=ICE)
    body = font("Barlow-Medium.ttf", 27)
    draw.text((x, 356), "Objective, math-backed NHL grades. No hot takes,", font=body, fill=MUTED)
    draw.text((x, 392), "no team bias.", font=body, fill=MUTED)

    # Tool chips.
    chip_font = font("Barlow-SemiBold.ttf", 20)
    cx, cy = x, 452
    for label in ("Draft Rater", "Trade Machine", "Game Edge", "Card Studio"):
        width = int(draw.textlength(label, font=chip_font)) + 32
        draw.rounded_rectangle((cx, cy, cx + width, cy + 40), radius=20, fill=PANEL, outline=LINE, width=2)
        draw.text((cx + 16, cy + 8), label, font=chip_font, fill=INK)
        cx += width + 10

    # Footer.
    foot = font("Barlow-Medium.ttf", 22)
    draw.line((48, H - 76, W - 48, H - 76), fill=LINE, width=2)
    draw.text((48, H - 56), "HOCKEY INTELLIGENCE · BETA", font=foot, fill=MUTED)
    label = "statspuck.com"
    draw.text((W - 48 - draw.textlength(label, font=foot), H - 56), label, font=font("Barlow-Bold.ttf", 22), fill=INK)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    image.save(OUT, "PNG", optimize=True)
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()
