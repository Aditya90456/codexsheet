"""Render the Hindi JavaScript DSA Maze story as an illustrated animated video.

The narration comes from videogen-dsa-1hr-body.json. This local renderer makes
original cartoon scenes, synthesizes Hindi voice-over, and exports an hour-long MP4.
"""

from __future__ import annotations

import asyncio
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

import edge_tts
from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "videogen-dsa-1hr-body.json"
FRAMES = ROOT / "javascript_dsa_maze_story_frames"
VOICE_DIR = ROOT / "javascript_dsa_maze_story_voice_hi"
OUTLINE_PATH = ROOT / "javascript_dsa_maze_1hr_outline.json"
TRANSCRIPT_PATH = ROOT / "javascript_dsa_maze_1hr_transcript_hi.txt"
OUTPUT = ROOT / "javascript_dsa_maze_1hr_hi.mp4"
PREVIEW = ROOT / "javascript_dsa_maze_preview.mp4"
VOICE = "hi-IN-SwaraNeural"
WIDTH, HEIGHT = 1280, 720
SCENE_COUNT = 60
FRAMES_PER_SCENE = 3
SCENE_SECONDS = 60
SHOT_SECONDS = 20
FPS = 8
FONT_HI = "C:/Windows/Fonts/Nirmala.ttc"
FONT_EN = "C:/Windows/Fonts/segoeui.ttf"
FONT_MONO = "C:/Windows/Fonts/consola.ttf"

INK = (35, 54, 76)
MUTED = (93, 117, 139)
BLUE = (54, 150, 224)
TEAL = (58, 190, 170)
CORAL = (247, 126, 111)
PURPLE = (150, 121, 218)
YELLOW = (255, 197, 90)
PALETTE = [BLUE, TEAL, CORAL, PURPLE, YELLOW]

TOPIC_DATA: dict[str, tuple[str, list[str]]] = {
    "array": ("Array ka kamra", ["const steps = [3, 6, 9];", "steps[0]  // pehla index", "steps.length  // kul items"]),
    "two pointers": ("Do pointers", ["let left = 0;", "let right = nums.length - 1;", "left++ ya right--"]),
    "sliding window": ("Chalti hui khidki", ["sum += nums[right];", "while (valid) {", "  sum -= nums[left++];"]),
    "map": ("Map ki almari", ["const seen = new Map();", "seen.set(key, value);", "seen.has(target)"]),
    "set": ("Set ke taale", ["const visited = new Set();", "visited.has(cell)", "visited.add(cell)"]),
    "stack": ("Stack ka tower", ["stack.push(step);", "const last = stack.pop();", "// LIFO"]),
    "queue": ("Queue ki rail", ["queue.push(next);", "const node = queue[head++];", "// FIFO"]),
    "linked list": ("Jude hue nodes", ["current.next = previous;", "previous = current;", "current = next;"]),
    "recursion": ("Recursion ka darwaza", ["function explore(state) {", "  if (done) return;", "  explore(nextState);"]),
    "backtracking": ("Choice ka raasta", ["choose(option);", "search(next);", "undo(option);"]),
    "binary search": ("Aadha-aadha khoj", ["const mid = lo + Math.floor((hi-lo)/2);", "if (works(mid)) hi = mid;", "else lo = mid + 1;"]),
    "sorting": ("Sorted pathar", ["nums.sort((a, b) => a - b);", "check neighbors", "preserve original index"]),
    "tree": ("Decision tree", ["visit(node);", "visit(node.left);", "visit(node.right);"]),
    "heap": ("Priority tower", ["push({ node, distance });", "popMin();", "// O(log n)"]),
    "graph": ("Graph ka naksha", ["for (const next of graph[node]) {", "  if (!seen.has(next)) {", "    queue.push(next);"]),
    "bfs": ("Breadth-first bridge", ["queue.push(start);", "while (head < queue.length) {", "visit(queue[head++]);"]),
    "dynamic programming": ("DP ke tiles", ["dp[0] = baseCase;", "dp[i] = combine(dp[i-1]);", "// reuse known answers"]),
    "greedy": ("Greedy raasta", ["sortByFinishTime(items);", "chooseBestNext();", "prove the choice"]),
    "maze": ("Digital bhoolbhulaiya", ["read the rules", "choose a path", "test each move"]),
}


def load_font(path: str, size: int):
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.load_default()


def split_story(text: str) -> tuple[list[dict[str, str]], list[dict[str, object]]]:
    script = text.lstrip("\ufeff")
    script = re.sub(r"^.*?शीर्षक:.*?\n", "", script, count=1, flags=re.S)
    sections: list[tuple[str, list[str]]] = []
    current_title = "भूलभुलैया में प्रवेश"
    current_sentences: list[str] = []

    def save_section() -> None:
        nonlocal current_sentences
        if current_sentences:
            sections.append((current_title, current_sentences))
            current_sentences = []

    for raw_line in script.splitlines():
        line = raw_line.strip()
        if not line:
            continue
        if line.startswith("[") and line.endswith("]"):
            save_section()
            current_title = line[1:-1]
            continue
        pieces = re.split(r"(?<=[।?!])\s+|(?<=[.!?])\s+", line)
        for piece in pieces:
            sentence = piece.strip()
            if not sentence:
                continue
            if len(sentence.split()) > 38:
                clauses = re.split(r"(?<=[,;:])\s+", sentence)
                current_sentences.extend(clause.strip() for clause in clauses if clause.strip())
            else:
                current_sentences.append(sentence)
    save_section()

    atoms: list[dict[str, str]] = []
    for title, sentences in sections:
        atoms.extend({"section": title, "text": sentence} for sentence in sentences)
    if len(atoms) < SCENE_COUNT:
        raise ValueError(f"Story has only {len(atoms)} sentence units for {SCENE_COUNT} scenes.")

    weights = [len(item["text"].split()) for item in atoms]
    total_words = sum(weights)
    groups: list[list[dict[str, str]]] = []
    start = 0
    words_before = 0
    for boundary in range(1, SCENE_COUNT):
        desired = total_words * boundary / SCENE_COUNT
        minimum_end = start + 1
        maximum_end = len(atoms) - (SCENE_COUNT - boundary)
        end = min(
            range(minimum_end, maximum_end + 1),
            key=lambda index: abs(sum(weights[start:index]) - (desired - words_before)),
        )
        groups.append(atoms[start:end])
        words_before += sum(weights[start:end])
        start = end
    groups.append(atoms[start:])

    scenes: list[dict[str, object]] = []
    for index, group in enumerate(groups, 1):
        narration = " ".join(sentence["text"] for sentence in group)
        section_counts: dict[str, int] = {}
        for sentence in group:
            section_counts[sentence["section"]] = section_counts.get(sentence["section"], 0) + len(sentence["text"].split())
        section = max(section_counts, key=section_counts.get)
        chunks = split_caption_sentences(narration)
        captions = [caption_text(chunks, part) for part in range(FRAMES_PER_SCENE)]
        scenes.append({
            "scene": index,
            "start": f"{index - 1:02d}:00",
            "duration_seconds": SCENE_SECONDS,
            "section": section,
            "topic": classify_topic(section, narration),
            "narration_hi": narration,
            "word_count": len(narration.split()),
            "captions_hi": captions,
        })
    return sections_to_outline(scenes), scenes


def sections_to_outline(scenes: list[dict[str, object]]) -> list[dict[str, str]]:
    return [
        {
            "scene": str(scene["scene"]),
            "start": str(scene["start"]),
            "section": str(scene["section"]),
            "topic": str(scene["topic"]),
        }
        for scene in scenes
    ]


def split_caption_sentences(text: str) -> list[str]:
    result = [part.strip() for part in re.split(r"(?<=[।?!])\s+|(?<=[.!?])\s+", text) if part.strip()]
    return result or [text]


def caption_text(sentences: list[str], part: int) -> str:
    start = len(sentences) * part // FRAMES_PER_SCENE
    end = len(sentences) * (part + 1) // FRAMES_PER_SCENE
    excerpt = " ".join(sentences[start:end]).strip()
    if not excerpt:
        excerpt = sentences[min(part, len(sentences) - 1)]
    return excerpt


def classify_topic(section: str, text: str) -> str:
    keys = [
        ("sliding window", ("sliding window", "window", "खिड़की")),
        ("two pointers", ("two pointers", "दो pointers", "दो pointer", "दोनों सिरों")),
        ("binary search", ("binary search", "बाइनरी सर्च")),
        ("dynamic programming", ("dynamic programming", "डायनामिक प्रोग्रामिंग")),
        ("backtracking", ("backtracking", "backtrack", "undo")),
        ("recursion", ("recursion", "recursive", "recursion tree")),
        ("stack", ("stack", "स्टैक", "lifo")),
        ("queue", ("queue", "क्यू", "fifo")),
        ("linked list", ("linked list", "linked-list")),
        ("map", ("map", "मैप", "hash")),
        ("set", ("set", "सेट", "visited")),
        ("tree", ("tree", "ट्री", "bst")),
        ("heap", ("heap", "हीप", "priority queue")),
        ("bfs", ("bfs", "breadth-first")),
        ("graph", ("graph", "ग्राफ", "vertex", "edge")),
        ("greedy", ("greedy", "ग्रीडी")),
        ("sorting", ("sorting", "sort", "sorted", "क्रम")),
        ("array", ("array", "ऐरे", "numbers की list")),
    ]
    practice_section = any(marker in section.lower() for marker in ("practice", "अभ्यास"))
    sources = (text.split("।", 1)[0],) if practice_section else (section, text)
    for source in sources:
        lower = source.lower()
        for topic, markers in keys:
            if any(marker in lower for marker in markers):
                return topic
    return "maze"


def wrap_text(draw: ImageDraw.ImageDraw, text: str, font, max_width: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    line = ""
    for word in words:
        candidate = f"{line} {word}".strip()
        if draw.textbbox((0, 0), candidate, font=font)[2] <= max_width:
            line = candidate
            continue
        if line:
            lines.append(line)
        line = word
    if line:
        lines.append(line)
    return lines


def rounded(draw: ImageDraw.ImageDraw, box: tuple[int, int, int, int], radius: int,
            fill: tuple[int, int, int], outline: tuple[int, int, int] | None = None, width: int = 1) -> None:
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def draw_character(draw: ImageDraw.ImageDraw, x: int, y: int, scale: float, color: tuple[int, int, int]) -> None:
    def box(a: int, b: int, c: int, d: int) -> tuple[int, int, int, int]:
        return (int(x + a * scale), int(y + b * scale), int(x + c * scale), int(y + d * scale))

    draw.line((box(-6, 100, -22, 139)[0], box(-6, 100, -22, 139)[1],
               box(-6, 100, -22, 139)[2], box(-6, 100, -22, 139)[3]), fill=(70, 88, 110), width=max(3, int(8 * scale)))
    draw.line((box(8, 100, 25, 139)[0], box(8, 100, 25, 139)[1],
               box(8, 100, 25, 139)[2], box(8, 100, 25, 139)[3]), fill=(70, 88, 110), width=max(3, int(8 * scale)))
    rounded(draw, box(-30, 55, 30, 110), int(16 * scale), color)
    draw.line((box(-27, 68, -45, 93)[0], box(-27, 68, -45, 93)[1],
               box(-27, 68, -45, 93)[2], box(-27, 68, -45, 93)[3]), fill=(226, 176, 139), width=max(3, int(8 * scale)))
    draw.line((box(26, 67, 45, 90)[0], box(26, 67, 45, 90)[1],
               box(26, 67, 45, 90)[2], box(26, 67, 45, 90)[3]), fill=(226, 176, 139), width=max(3, int(8 * scale)))
    draw.ellipse(box(-31, -8, 31, 56), fill=(240, 190, 151), outline=(115, 77, 65), width=max(1, int(2 * scale)))
    draw.pieslice(box(-34, -15, 34, 41), 180, 360, fill=(74, 49, 42))
    draw.ellipse(box(-14, 17, -8, 23), fill=INK)
    draw.ellipse(box(8, 17, 14, 23), fill=INK)
    draw.arc(box(-9, 23, 10, 38), 10, 160, fill=(166, 75, 67), width=max(1, int(2 * scale)))
    draw.ellipse(box(-33, 2, -23, 18), fill=(74, 49, 42))
    draw.ellipse(box(22, 1, 32, 18), fill=(74, 49, 42))


def draw_robot(draw: ImageDraw.ImageDraw, x: int, y: int, scale: float, phase: int) -> None:
    def box(a: int, b: int, c: int, d: int) -> tuple[int, int, int, int]:
        return (int(x + a * scale), int(y + b * scale), int(x + c * scale), int(y + d * scale))

    bob = (phase % 2) * int(5 * scale)
    draw.line((int(x), int(y + 5 * scale - bob), int(x + 2 * scale), int(y - 8 * scale - bob)), fill=BLUE, width=max(2, int(3 * scale)))
    draw.ellipse(box(-3, -15 - int(bob / scale), 8, -5 - int(bob / scale)), fill=CORAL)
    rounded(draw, box(-35, 13 - int(bob / scale), 35, 86 - int(bob / scale)), int(17 * scale), (117, 198, 238), outline=(55, 130, 187), width=max(1, int(3 * scale)))
    rounded(draw, box(-23, 27 - int(bob / scale), 23, 57 - int(bob / scale)), int(9 * scale), (32, 62, 92))
    draw.ellipse(box(-13, 36 - int(bob / scale), -6, 44 - int(bob / scale)), fill=(140, 240, 242))
    draw.ellipse(box(6, 36 - int(bob / scale), 13, 44 - int(bob / scale)), fill=(140, 240, 242))
    rounded(draw, box(-43, 35 - int(bob / scale), -35, 62 - int(bob / scale)), int(4 * scale), BLUE)
    rounded(draw, box(35, 35 - int(bob / scale), 43, 62 - int(bob / scale)), int(4 * scale), BLUE)
    draw.ellipse(box(-22, 80 - int(bob / scale), -7, 94 - int(bob / scale)), fill=(55, 83, 106))
    draw.ellipse(box(7, 80 - int(bob / scale), 22, 94 - int(bob / scale)), fill=(55, 83, 106))


def draw_maze_background(draw: ImageDraw.ImageDraw, scene_no: int) -> None:
    draw.rectangle((0, 0, WIDTH, HEIGHT), fill=(249, 252, 255))
    draw.ellipse((970, -150, 1350, 220), fill=(229, 244, 252))
    draw.ellipse((-130, 390, 260, 850), fill=(236, 248, 242))
    floor_y = 500
    draw.rectangle((0, floor_y, WIDTH, HEIGHT), fill=(240, 246, 239))
    palette = [(211, 235, 231), (224, 232, 249), (250, 229, 214), (235, 229, 247)]
    for row in range(3):
        for col in range(7):
            x = 440 + col * 106 + (row % 2) * 28
            y = 206 + row * 84
            tile = palette[(row + col + scene_no) % len(palette)]
            rounded(draw, (x, y, x + 84, y + 58), 10, tile)
            if (row * 2 + col + scene_no) % 4 == 0:
                rounded(draw, (x + 23, y + 8, x + 60, y + 58), 8, (255, 255, 255), outline=(188, 205, 215), width=2)
    for i in range(5):
        px = 474 + ((scene_no + i) % 7) * 105
        py = 231 + ((scene_no // 2 + i) % 3) * 84
        draw.ellipse((px, py, px + 18, py + 18), fill=YELLOW)
        draw.ellipse((px + 5, py + 5, px + 13, py + 13), fill=(255, 255, 255))


def draw_array_panel(draw: ImageDraw.ImageDraw, x: int, y: int, topic: str, variant: int) -> None:
    heading, code = TOPIC_DATA.get(topic, TOPIC_DATA["maze"])
    rounded(draw, (x, y, x + 432, y + 238), 22, (255, 255, 255), outline=(218, 228, 236), width=3)
    rounded(draw, (x + 20, y + 18, x + 412, y + 61), 13, (235, 245, 253))
    draw.text((x + 38, y + 24), heading, font=load_font(FONT_HI, 23), fill=(45, 82, 117))

    if topic in ("array", "two pointers", "sliding window", "sorting", "binary search"):
        vals = ["2", "4", "7", "9", "12"]
        start_x = x + 32
        active = (variant + 1) % len(vals)
        for index, val in enumerate(vals):
            color = TEAL if (topic == "sliding window" and active <= index <= active + 1) else (BLUE if index == active else (231, 241, 249))
            text_color = (255, 255, 255) if color in (TEAL, BLUE) else INK
            rounded(draw, (start_x + index * 72, y + 82, start_x + index * 72 + 58, y + 128), 10, color)
            draw.text((start_x + index * 72 + 21, y + 88), val, font=load_font(FONT_EN, 23), fill=text_color)
            draw.text((start_x + index * 72 + 20, y + 132), str(index), font=load_font(FONT_EN, 14), fill=MUTED)
        if topic == "two pointers":
            draw.text((start_x + active * 72, y + 158), "L", font=load_font(FONT_EN, 18), fill=CORAL)
            draw.text((start_x + (4 - active) * 72, y + 158), "R", font=load_font(FONT_EN, 18), fill=PURPLE)
        elif topic == "sliding window":
            draw.rounded_rectangle(
                (start_x + active * 72 - 5, y + 75,
                 start_x + min(active + 2, 5) * 72 - 12, y + 137),
                radius=12,
                outline=CORAL,
                width=3,
            )
    elif topic in ("stack", "queue", "linked list"):
        if topic == "stack":
            for idx, label in enumerate(["start", "hall", "bridge", "exit"]):
                by = y + 161 - idx * 28
                rounded(draw, (x + 95, by, x + 300, by + 28), 8, PALETTE[(idx + variant) % len(PALETTE)])
                draw.text((x + 111, by + 3), label, font=load_font(FONT_EN, 15), fill=(255, 255, 255))
            draw.text((x + 319, y + 101), "push", font=load_font(FONT_EN, 18), fill=BLUE)
            draw.text((x + 319, y + 134), "pop", font=load_font(FONT_EN, 18), fill=CORAL)
        else:
            labels = ["start", "hall", "key", "exit"]
            for idx, label in enumerate(labels):
                bx = x + 24 + idx * 96
                rounded(draw, (bx, y + 103, bx + 79, y + 143), 9, PALETTE[(idx + variant) % len(PALETTE)])
                draw.text((bx + 6, y + 113), label, font=load_font(FONT_EN, 13), fill=(255, 255, 255))
                if idx < len(labels) - 1:
                    draw.line((bx + 80, y + 123, bx + 95, y + 123), fill=BLUE, width=3)
    elif topic in ("tree", "heap", "recursion", "backtracking"):
        nodes = [(216, 78), (132, 118), (300, 118), (83, 157), (176, 157), (258, 157), (349, 157)]
        edges = [(0, 1), (0, 2), (1, 3), (1, 4), (2, 5), (2, 6)]
        for a, b in edges:
            draw.line((x + nodes[a][0], y + nodes[a][1], x + nodes[b][0], y + nodes[b][1]), fill=(151, 177, 201), width=3)
        for idx, (cx, cy) in enumerate(nodes):
            color = PALETTE[(idx + variant) % len(PALETTE)]
            draw.ellipse((x + cx - 18, y + cy - 18, x + cx + 18, y + cy + 18), fill=color)
            draw.text((x + cx - 6, y + cy - 12), str(idx + 1), font=load_font(FONT_EN, 16), fill=(255, 255, 255))
    elif topic in ("map", "set"):
        for idx, (key, val) in enumerate([("red", "tower"), ("blue", "gate"), ("gold", "exit")]):
            by = y + 77 + idx * 31
            rounded(draw, (x + 34, by, x + 168, by + 26), 8, (247, 241, 252))
            rounded(draw, (x + 228, by, x + 390, by + 26), 8, (232, 247, 241))
            draw.text((x + 48, by + 3), key, font=load_font(FONT_EN, 16), fill=PURPLE)
            draw.text((x + 244, by + 3), "visited" if topic == "set" else val, font=load_font(FONT_EN, 16), fill=(49, 135, 105))
            draw.text((x + 179, by + 3), "->", font=load_font(FONT_EN, 18), fill=MUTED)
    elif topic in ("graph", "bfs"):
        nodes = [(90, 124), (185, 91), (186, 153), (295, 91), (340, 153)]
        edges = [(0, 1), (0, 2), (1, 3), (2, 3), (2, 4), (3, 4)]
        for a, b in edges:
            draw.line((x + nodes[a][0], y + nodes[a][1], x + nodes[b][0], y + nodes[b][1]), fill=(145, 172, 197), width=4)
        for idx, (cx, cy) in enumerate(nodes):
            color = PALETTE[(idx + variant) % len(PALETTE)]
            draw.ellipse((x + cx - 21, y + cy - 21, x + cx + 21, y + cy + 21), fill=color)
            draw.text((x + cx - 6, y + cy - 11), chr(65 + idx), font=load_font(FONT_EN, 16), fill=(255, 255, 255))
    elif topic == "dynamic programming":
        for row in range(3):
            for col in range(5):
                bx, by = x + 42 + col * 72, y + 76 + row * 30
                color = PALETTE[(row + col + variant) % len(PALETTE)] if (row + col) < 4 else (232, 241, 248)
                rounded(draw, (bx, by, bx + 55, by + 25), 6, color)
                draw.text((bx + 18, by + 3), str(row + col), font=load_font(FONT_EN, 15), fill=(255, 255, 255) if color != (232, 241, 248) else INK)
    else:
        for idx, label in enumerate(["start", "hall", "bridge", "exit"]):
            bx = x + 26 + idx * 99
            rounded(draw, (bx, y + 105, bx + 82, y + 151), 10, PALETTE[(idx + variant) % len(PALETTE)])
            draw.text((bx + 9, y + 118), label, font=load_font(FONT_EN, 14), fill=(255, 255, 255))

    code_y = y + 185
    for line_no, line in enumerate(code[:2]):
        draw.text((x + 31, code_y + line_no * 23), line, font=load_font(FONT_MONO, 16), fill=(59, 88, 119))


def draw_scene(scene: dict[str, object], variant: int) -> Image.Image:
    scene_no = int(scene["scene"])
    topic = str(scene["topic"])
    image = Image.new("RGB", (WIDTH, HEIGHT), (249, 252, 255))
    draw = ImageDraw.Draw(image)
    draw_maze_background(draw, scene_no + variant)
    section = str(scene["section"])
    heading = re.sub(r"^\d{2}:\d{2}\s*[—-]\s*", "", section)
    heading_lines = wrap_text(draw, heading, load_font(FONT_HI, 26), 870)
    draw.text((64, 34), "JAVASCRIPT DSA MAZE", font=load_font(FONT_EN, 18), fill=(46, 118, 167))
    for line_no, line in enumerate(heading_lines[:2]):
        draw.text((64, 68 + line_no * 37), line, font=load_font(FONT_HI, 29), fill=INK)
    draw.text((1090, 42), f"LEVEL {scene_no:02d}", font=load_font(FONT_EN, 17), fill=MUTED)
    rounded(draw, (64, 145, 1216, 150), 2, (221, 231, 236))
    rounded(draw, (64, 145, 64 + int(1152 * scene_no / SCENE_COUNT), 150), 2, BLUE)

    x_offset = (scene_no * 17 + variant * 33) % 140
    draw_character(draw, 132 + x_offset, 315, 1.05, PALETTE[scene_no % len(PALETTE)])
    draw_robot(draw, 255 + x_offset, 380, 0.94, scene_no + variant)
    draw.text((100 + x_offset, 465), "Aarav", font=load_font(FONT_EN, 17), fill=(66, 94, 119))
    draw.text((227 + x_offset, 474), "Bittoo", font=load_font(FONT_EN, 16), fill=(66, 94, 119))
    draw_array_panel(draw, 622, 184, topic, variant)

    caption = str(scene["captions_hi"][variant])
    rounded(draw, (74, 545, 1206, 650), 18, (38, 51, 67))
    caption_lines = wrap_text(draw, caption, load_font(FONT_HI, 25), 1068)
    for line_no, line in enumerate(caption_lines[:2]):
        draw.text((102, 560 + line_no * 36), line, font=load_font(FONT_HI, 25), fill=(255, 255, 255))
    draw.text((80, 665), "Hindi story  ·  JavaScript  ·  DSA adventure", font=load_font(FONT_EN, 14), fill=MUTED)
    draw.text((1090, 663), f"{variant + 1}/3  ·  {scene_no:02d}/60", font=load_font(FONT_EN, 14), fill=MUTED)
    return image


def build_assets() -> list[dict[str, object]]:
    if not SOURCE.exists():
        raise FileNotFoundError(f"Missing story source: {SOURCE}")
    body = json.loads(SOURCE.read_text(encoding="utf-8"))
    _, scenes = split_story(str(body["script"]))
    FRAMES.mkdir(exist_ok=True)
    for scene in scenes:
        for variant in range(FRAMES_PER_SCENE):
            image = draw_scene(scene, variant)
            image.save(FRAMES / f"scene_{int(scene['scene']):02d}_{variant + 1}.png")
    OUTLINE_PATH.write_text(json.dumps(scenes, ensure_ascii=False, indent=2), encoding="utf-8")
    TRANSCRIPT_PATH.write_text(
        "\n\n".join(
            f"{scene['start']} — {re.sub(r'^\d{2}:\d{2}\s*[—-]\s*', '', str(scene['section']))}\n"
            f"{scene['narration_hi']}"
            for scene in scenes
        ),
        encoding="utf-8",
    )
    print(f"Prepared {len(scenes)} story scenes and {len(scenes) * FRAMES_PER_SCENE} animated shots.")
    return scenes


async def synthesize(scenes: list[dict[str, object]]) -> list[Path]:
    VOICE_DIR.mkdir(exist_ok=True)
    semaphore = asyncio.Semaphore(3)

    async def create_clip(index: int, text: str) -> Path:
        path = VOICE_DIR / f"voice_{index:02d}.mp3"
        if not path.exists() or path.stat().st_size == 0:
            async with semaphore:
                await edge_tts.Communicate(text=text, voice=VOICE, rate="+5%", volume="+0%").save(str(path))
        return path

    return await asyncio.gather(*(
        create_clip(index, str(scene["narration_hi"]))
        for index, scene in enumerate(scenes, 1)
    ))


def audio_duration(ffmpeg: str, path: Path) -> float:
    result = subprocess.run(
        [ffmpeg, "-hide_banner", "-i", str(path)],
        capture_output=True,
        text=True,
        check=False,
    )
    match = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", result.stderr)
    if not match:
        raise RuntimeError(f"Could not read audio duration for {path.name}: {result.stderr[-500:]}")
    hours, minutes, seconds = match.groups()
    return int(hours) * 3600 + int(minutes) * 60 + float(seconds)


def render(ffmpeg: str, voice_files: list[Path], preview: bool = False) -> Path:
    scene_limit = 1 if preview else SCENE_COUNT
    entries = ["ffconcat version 1.0"]
    for scene_no in range(1, scene_limit + 1):
        for variant in range(1, FRAMES_PER_SCENE + 1):
            entries.extend([f"file 'scene_{scene_no:02d}_{variant}.png'", f"duration {SHOT_SECONDS}"])
    entries.append(f"file 'scene_{scene_limit:02d}_{FRAMES_PER_SCENE}.png'")
    image_list = FRAMES / ("preview.ffconcat" if preview else "story.ffconcat")
    image_list.write_text("\n".join(entries) + "\n", encoding="utf-8")

    inputs = [ffmpeg, "-y", "-hide_banner", "-loglevel", "warning", "-safe", "0", "-f", "concat", "-i", str(image_list)]
    selected_voice = voice_files[:scene_limit]
    for path in selected_voice:
        duration = audio_duration(ffmpeg, path)
        if duration > SCENE_SECONDS:
            raise ValueError(f"{path.name} is {duration:.1f}s; increase voice rate or shorten its narration.")
        inputs.extend(["-i", str(path)])

    filters: list[str] = []
    audio_labels: list[str] = []
    for index in range(scene_limit):
        filters.append(
            f"[{index + 1}:a]aresample=48000,apad=whole_dur={SCENE_SECONDS},"
            f"atrim=duration={SCENE_SECONDS},asetpts=PTS-STARTPTS[a{index}]"
        )
        audio_labels.append(f"[a{index}]")
    filters.append(f"{''.join(audio_labels)}concat=n={scene_limit}:v=0:a=1[aout]")
    # Three illustrated shots per minute plus a gentle camera push create visible motion.
    motion = (
        f"zoompan=z='min(zoom+0.00015,1.04)':"
        "x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':"
        f"d={SHOT_SECONDS * FPS}:s={WIDTH}x{HEIGHT}:fps={FPS},format=yuv420p"
    )
    target = PREVIEW if preview else OUTPUT
    inputs.extend([
        "-filter_complex", ";".join(filters) + ";[0:v]" + motion + "[vout]",
        "-map", "[vout]", "-map", "[aout]",
        "-c:v", "libx264", "-preset", "ultrafast", "-crf", "25", "-r", str(FPS),
        "-c:a", "aac", "-b:a", "96k",
        "-t", str(scene_limit * SCENE_SECONDS), "-movflags", "+faststart", str(target),
    ])
    subprocess.run(inputs, cwd=FRAMES, check=True)
    return target


async def ensure_voice_fits(ffmpeg: str, scenes: list[dict[str, object]], clips: list[Path]) -> None:
    too_long = [
        index for index, clip in enumerate(clips)
        if audio_duration(ffmpeg, clip) >= SCENE_SECONDS - 0.25
    ]
    if not too_long:
        return
    semaphore = asyncio.Semaphore(3)

    async def regenerate(index: int) -> None:
        async with semaphore:
            await edge_tts.Communicate(
                text=str(scenes[index]["narration_hi"]),
                voice=VOICE,
                rate="+18%",
                volume="+0%",
            ).save(str(clips[index]))

    await asyncio.gather(*(regenerate(index) for index in too_long))
    still_long = [
        (index + 1, audio_duration(ffmpeg, clips[index]))
        for index in too_long
        if audio_duration(ffmpeg, clips[index]) >= SCENE_SECONDS - 0.25
    ]
    if still_long:
        raise ValueError(f"Narration still exceeds a one-minute scene: {still_long}")


def main() -> None:
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        try:
            import imageio_ffmpeg
            ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
        except (ImportError, AttributeError) as error:
            raise SystemExit("Install video-requirements.txt to provide FFmpeg.") from error

    scenes = build_assets()
    if "--frames-only" in sys.argv:
        return
    clips = asyncio.run(synthesize(scenes))
    asyncio.run(ensure_voice_fits(ffmpeg, scenes, clips))
    if "--preview" in sys.argv:
        print(f"Created {render(ffmpeg, clips, preview=True)}")
        return
    print(f"Created {render(ffmpeg, clips)} (60-minute Hindi animated story).")


if __name__ == "__main__":
    main()
