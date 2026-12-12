"""Create a short, narrated AI-literacy course video starring Aarav and Bitto."""

from __future__ import annotations

import json
import textwrap
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
ASSET_DIR = ROOT / "ai_course_video_assets"
WIDTH, HEIGHT = 1280, 720
NAVY = (25, 42, 72)
BLUE = (66, 140, 242)
MINT = (72, 199, 168)
GOLD = (255, 185, 78)
PAPER = (245, 249, 255)
MUTED = (99, 119, 146)
WHITE = (255, 255, 255)

LESSONS = [
    {
        "title": "Meet your AI helper",
        "label": "LESSON 1 · WHAT IS AI?",
        "copy": "AI finds patterns in examples and uses them to make a response.",
        "narration": "Welcome to AI Basics with Aarav and Bitto. Artificial intelligence is software that learns patterns from examples and uses those patterns to make a response. It can be useful, but it can also make mistakes.",
        "badge": "PATTERNS → RESPONSE",
    },
    {
        "title": "AI is a tool, not a mind",
        "label": "LESSON 2 · HOW IT WORKS",
        "copy": "It predicts a helpful next answer from patterns in its training.",
        "narration": "Aarav asks Bitto how a chatbot replies. Bitto explains: the model predicts a likely next word from patterns it learned. It does not understand the world the way a person does, so a confident answer can still be wrong.",
        "badge": "PREDICTION ≠ PROOF",
    },
    {
        "title": "Give a clear prompt",
        "label": "LESSON 3 · ASK WELL",
        "copy": "Say the goal, useful context, and the format you want.",
        "narration": "Aarav wants a study plan. Instead of saying, make it better, he gives Bitto a goal, useful context, and a format: make a three-step plan to revise fractions in fifteen minutes. Clear instructions make a more useful starting point.",
        "badge": "GOAL + CONTEXT + FORMAT",
    },
    {
        "title": "Check before you trust",
        "label": "LESSON 4 · VERIFY",
        "copy": "Check facts, calculations, and important advice with reliable sources.",
        "narration": "Bitto suggests an answer. Aarav checks the calculation and compares the fact with his textbook. For anything important, ask where the information came from and confirm it with a reliable source. AI can help you think; it should not replace checking.",
        "badge": "ASK · CHECK · CONFIRM",
    },
    {
        "title": "Keep private details private",
        "label": "LESSON 5 · STAY SAFE",
        "copy": "Do not share passwords, addresses, or private information in a prompt.",
        "narration": "A safe rule from Aarav and Bitto: never paste passwords, home addresses, private photos, or someone else’s personal details into an AI tool. If a prompt feels too personal, leave that information out and ask a trusted adult.",
        "badge": "PAUSE BEFORE YOU SHARE",
    },
    {
        "title": "Try it: explain a rainbow",
        "label": "QUICK ACTIVITY · 30 SECONDS",
        "copy": "Ask for a kid-friendly answer, then check one fact together.",
        "narration": "Your turn. Ask an AI assistant to explain how a rainbow forms in two sentences for a curious ten-year-old. Read the answer together, then check one science fact in a trusted book or learning site. What did the AI explain clearly, and what needed checking?",
        "badge": "YOUR TURN!",
    },
    {
        "title": "You are the decision maker",
        "label": "COURSE RECAP",
        "copy": "Ask clearly. Check carefully. Use AI responsibly.",
        "narration": "Nice work. You learned what AI does, how a clear prompt helps, why answers need checking, and how to protect private information. Aarav and Bitto’s rule is simple: ask clearly, check carefully, and use AI responsibly.",
        "badge": "ASK · CHECK · CREATE",
    },
]


def font(size: int, bold: bool = False):
    path = "C:/Windows/Fonts/seguisb.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf"
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.load_default()


def draw_wrapped(draw: ImageDraw.ImageDraw, text: str, box: tuple[int, int, int, int], fnt, fill):
    x, y, max_w, line_h = box
    words, lines, line = text.split(), [], ""
    for word in words:
        candidate = f"{line} {word}".strip()
        if draw.textbbox((0, 0), candidate, font=fnt)[2] > max_w and line:
            lines.append(line)
            line = word
        else:
            line = candidate
    if line:
        lines.append(line)
    for i, row in enumerate(lines):
        draw.text((x, y + i * line_h), row, font=fnt, fill=fill)
    return len(lines)


def draw_aarav(draw: ImageDraw.ImageDraw, x: int, y: int, s: float = 1.0):
    # Friendly, simple illustrated student; all artwork is generated in this script.
    draw.ellipse((x + 35*s, y, x + 125*s, y + 90*s), fill=(194, 137, 94))
    draw.pieslice((x + 30*s, y - 8*s, x + 130*s, y + 50*s), 180, 355, fill=(43, 37, 34))
    draw.ellipse((x + 57*s, y + 42*s, x + 67*s, y + 52*s), fill=NAVY)
    draw.ellipse((x + 92*s, y + 42*s, x + 102*s, y + 52*s), fill=NAVY)
    draw.arc((x + 67*s, y + 51*s, x + 98*s, y + 75*s), 5, 170, fill=(117, 57, 49), width=max(2, int(3*s)))
    draw.rounded_rectangle((x + 18*s, y + 88*s, x + 142*s, y + 236*s), radius=int(34*s), fill=BLUE)
    draw.rounded_rectangle((x + 49*s, y + 88*s, x + 111*s, y + 120*s), radius=int(12*s), fill=(194, 137, 94))
    draw.line((x + 30*s, y + 127*s, x - 8*s, y + 192*s), fill=(194, 137, 94), width=max(8, int(18*s)))
    draw.line((x + 129*s, y + 127*s, x + 164*s, y + 177*s), fill=(194, 137, 94), width=max(8, int(18*s)))
    draw.rounded_rectangle((x + 34*s, y + 228*s, x + 78*s, y + 292*s), radius=int(12*s), fill=NAVY)
    draw.rounded_rectangle((x + 83*s, y + 228*s, x + 128*s, y + 292*s), radius=int(12*s), fill=NAVY)


def draw_bitto(draw: ImageDraw.ImageDraw, x: int, y: int, s: float = 1.0, blink: bool = False):
    body = (x + 15*s, y + 18*s, x + 155*s, y + 160*s)
    draw.rounded_rectangle(body, radius=int(30*s), fill=(225, 243, 249), outline=MINT, width=max(3, int(5*s)))
    draw.line((x + 85*s, y + 18*s, x + 85*s, y), fill=MINT, width=max(3, int(5*s)))
    draw.ellipse((x + 76*s, y - 11*s, x + 94*s, y + 7*s), fill=GOLD)
    if blink:
        draw.line((x + 47*s, y + 77*s, x + 67*s, y + 77*s), fill=BLUE, width=max(3, int(5*s)))
    else:
        draw.ellipse((x + 46*s, y + 66*s, x + 67*s, y + 87*s), fill=BLUE)
    draw.ellipse((x + 104*s, y + 66*s, x + 125*s, y + 87*s), fill=BLUE)
    draw.arc((x + 68*s, y + 93*s, x + 106*s, y + 126*s), 5, 175, fill=NAVY, width=max(3, int(4*s)))
    draw.rounded_rectangle((x + 38*s, y + 161*s, x + 132*s, y + 207*s), radius=int(20*s), fill=MINT)
    draw.line((x + 26*s, y + 79*s, x - 8*s, y + 117*s), fill=MINT, width=max(7, int(14*s)))
    draw.line((x + 145*s, y + 79*s, x + 178*s, y + 116*s), fill=MINT, width=max(7, int(14*s)))
    draw.line((x + 61*s, y + 207*s, x + 48*s, y + 239*s), fill=NAVY, width=max(7, int(14*s)))
    draw.line((x + 108*s, y + 207*s, x + 122*s, y + 239*s), fill=NAVY, width=max(7, int(14*s)))


def make_frame(index: int, lesson: dict) -> Path:
    img = Image.new("RGB", (WIDTH, HEIGHT), PAPER)
    d = ImageDraw.Draw(img)
    # Soft geometric backdrop and a consistent free-course title card.
    for r, col in [(420, (229, 241, 255)), (290, (237, 247, 255))]:
        d.ellipse((WIDTH - r, -r // 2, WIDTH + r, r * 1.5), fill=col)
    d.rounded_rectangle((52, 42, 305, 83), radius=20, fill=NAVY)
    d.text((72, 51), "FREE MINI COURSE", font=font(19, True), fill=WHITE)
    d.text((52, 112), lesson["label"], font=font(22, True), fill=BLUE)
    draw_wrapped(d, lesson["title"], (52, 158, 720, 72), font(54, True), NAVY)
    d.rounded_rectangle((52, 280, 704, 442), radius=26, fill=WHITE, outline=(216, 230, 248), width=2)
    draw_wrapped(d, lesson["copy"], (82, 315, 590, 44), font(31), NAVY)
    d.rounded_rectangle((52, 481, 480, 538), radius=24, fill=(228, 247, 241))
    d.text((76, 497), lesson["badge"], font=font(21, True), fill=(29, 126, 103))
    # Scene-specific decorative concept icon.
    icon_x, icon_y = 948, 170
    d.ellipse((789, 103, 1190, 506), fill=(255, 255, 255), outline=(220, 234, 249), width=3)
    if index == 2:
        for j, txt in enumerate(("GOAL", "CONTEXT", "FORMAT")):
            yy = 175 + j * 78
            d.rounded_rectangle((870, yy, 1110, yy + 52), radius=16, fill=(231, 242, 255) if j != 1 else (228, 247, 241))
            d.text((900, yy + 11), txt, font=font(25, True), fill=NAVY)
    elif index == 3:
        d.ellipse((895, 199, 1080, 384), outline=MINT, width=18)
        d.line((1030, 345, 1138, 450), fill=BLUE, width=24)
        d.text((925, 262), "CHECK", font=font(25, True), fill=NAVY)
    elif index == 4:
        d.rounded_rectangle((923, 166, 1062, 304), radius=30, fill=(255, 232, 214), outline=GOLD, width=5)
        d.arc((951, 126, 1034, 224), 180, 360, fill=GOLD, width=13)
        d.text((951, 211), "PRIVATE", font=font(20, True), fill=NAVY)
    elif index == 5:
        d.rounded_rectangle((860, 177, 1124, 333), radius=25, fill=(236, 247, 255), outline=BLUE, width=4)
        d.text((900, 215), "Why is the sky", font=font(23, True), fill=NAVY)
        d.text((900, 258), "blue? 🌈", font=font(25, True), fill=BLUE)
    else:
        # Pattern-to-answer nodes for introduction and recap.
        for cx, cy, label, color in [(874, 257, "EXAMPLES", BLUE), (1055, 257, "ANSWER", MINT)]:
            d.ellipse((cx - 62, cy - 62, cx + 62, cy + 62), fill=color)
            d.text((cx - 53, cy - 9), label, font=font(17, True), fill=WHITE)
        d.line((944, 257, 981, 257), fill=GOLD, width=10)
        d.polygon([(980, 245), (1006, 257), (980, 269)], fill=GOLD)
    # Aarav and Bitto return on every lesson card, with a small alternating animation pose.
    draw_aarav(d, 807, 458, 0.68)
    draw_bitto(d, 1028, 484, 0.72, blink=index % 2 == 0)
    d.text((826, 670), "AARAV", font=font(18, True), fill=NAVY)
    d.text((1064, 670), "BITTO", font=font(18, True), fill=NAVY)
    d.text((1171, 676), f"{index + 1:02d} / {len(LESSONS):02d}", font=font(16, True), fill=MUTED)
    if index == 0:
        d.text((53, 572), "AI BASICS WITH AARAV & BITTO", font=font(19, True), fill=MUTED)
    return img


def run():
    ASSET_DIR.mkdir(exist_ok=True)
    for i, scene in enumerate(LESSONS):
        make_frame(i, scene).save(ASSET_DIR / f"scene_{i+1:02d}.png")
    outline = []
    for i, scene in enumerate(LESSONS):
        outline.append({
            "slide": i + 1,
            "title": scene["title"],
            "narration": scene["narration"],
            "duration_seconds": 9,
            "presenter_note": "Pause after the question and let the learner name one thing to check." if i == 5 else "",
        })
    (ROOT / "ai_course_aarav_bitto_notes.json").write_text(json.dumps(outline, indent=2, ensure_ascii=False), encoding="utf-8")
    (ROOT / "ai_course_aarav_bitto_transcript.txt").write_text("\n\n".join(s["narration"] for s in LESSONS), encoding="utf-8")
    print(f"Created course scenes, narration, and notes in {ASSET_DIR}")


if __name__ == "__main__":
    run()
