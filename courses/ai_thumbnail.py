"""
Automatic AI Course Logo & Thumbnail Generation Service
Generates professional 16:9 (1200x675) educational course visuals based on topic analysis.
Supports external AI APIs (Gemini/OpenAI) with an intelligent built-in Pillow graphic synthesizer fallback.
"""

import hashlib
import io
import logging
import os
import re
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

from django.conf import settings
from django.core.files.storage import default_storage
from django.core.files.base import ContentFile
from django.utils.text import slugify

logger = logging.getLogger(__name__)

CANVAS_WIDTH = 1200
CANVAS_HEIGHT = 675  # Exact 16:9 aspect ratio

# Topic Design Profiles: Palettes, Symbols, and Accents
TOPIC_PROFILES = {
    "python": {
        "title": "PYTHON DEVELOPMENT",
        "symbol": "🐍",
        "bg_start": (10, 25, 47),
        "bg_mid": (23, 42, 69),
        "bg_end": (7, 13, 26),
        "accent": (56, 189, 248),
        "accent_secondary": (250, 204, 21),
        "tag": "PYTHON • DJANGO • DATA STRUCTURES",
    },
    "django": {
        "title": "DJANGO FULL-STACK",
        "symbol": "🌐",
        "bg_start": (6, 44, 33),
        "bg_mid": (15, 60, 48),
        "bg_end": (4, 20, 16),
        "accent": (52, 211, 153),
        "accent_secondary": (255, 255, 255),
        "tag": "DJANGO • REST APIS • ORM",
    },
    "java": {
        "title": "JAVA & SPRING ENTERPRISE",
        "symbol": "☕",
        "bg_start": (45, 15, 15),
        "bg_mid": (70, 25, 25),
        "bg_end": (18, 6, 6),
        "accent": (248, 113, 113),
        "accent_secondary": (251, 146, 60),
        "tag": "JAVA • SPRING BOOT • MICROSERVICES",
    },
    "javascript": {
        "title": "MODERN JAVASCRIPT & TS",
        "symbol": "⚡",
        "bg_start": (35, 30, 5),
        "bg_mid": (55, 45, 10),
        "bg_end": (15, 12, 4),
        "accent": (250, 204, 21),
        "accent_secondary": (96, 165, 250),
        "tag": "JAVASCRIPT • TYPESCRIPT • ES6+",
    },
    "react": {
        "title": "REACT & NEXT.JS FRONTEND",
        "symbol": "⚛️",
        "bg_start": (8, 28, 48),
        "bg_mid": (15, 45, 75),
        "bg_end": (5, 15, 28),
        "accent": (34, 211, 238),
        "accent_secondary": (129, 140, 248),
        "tag": "REACT • NEXT.JS • STATE & HOOKS",
    },
    "aws": {
        "title": "AWS CLOUD ARCHITECTURE",
        "symbol": "☁️",
        "bg_start": (35, 20, 8),
        "bg_mid": (60, 32, 12),
        "bg_end": (18, 10, 4),
        "accent": (251, 146, 60),
        "accent_secondary": (253, 224, 71),
        "tag": "AWS • S3 • EC2 • LAMBDA • IAM",
    },
    "cloud": {
        "title": "CLOUD COMPUTING & INFRA",
        "symbol": "☁️",
        "bg_start": (15, 23, 42),
        "bg_mid": (30, 41, 59),
        "bg_end": (10, 15, 30),
        "accent": (56, 189, 248),
        "accent_secondary": (168, 85, 247),
        "tag": "CLOUD ARCHITECTURE • DEPLOYMENT",
    },
    "devops": {
        "title": "DEVOPS & CI/CD PIPELINES",
        "symbol": "♾️",
        "bg_start": (25, 12, 45),
        "bg_mid": (48, 22, 85),
        "bg_end": (12, 6, 25),
        "accent": (192, 132, 252),
        "accent_secondary": (56, 189, 248),
        "tag": "DOCKER • K8S • GITHUB ACTIONS",
    },
    "docker": {
        "title": "DOCKER & CONTAINERIZATION",
        "symbol": "🐳",
        "bg_start": (10, 30, 55),
        "bg_mid": (18, 48, 85),
        "bg_end": (6, 18, 35),
        "accent": (56, 189, 248),
        "accent_secondary": (255, 255, 255),
        "tag": "DOCKER • CONTAINERS • COMPOSE",
    },
    "kubernetes": {
        "title": "KUBERNETES ORCHESTRATION",
        "symbol": "☸️",
        "bg_start": (12, 25, 55),
        "bg_mid": (22, 42, 90),
        "bg_end": (8, 14, 32),
        "accent": (96, 165, 250),
        "accent_secondary": (192, 132, 252),
        "tag": "K8S • PODS • CLUSTER SCALING",
    },
    "sql": {
        "title": "SQL & RELATIONAL DATABASES",
        "symbol": "🗄️",
        "bg_start": (12, 35, 42),
        "bg_mid": (20, 55, 65),
        "bg_end": (6, 20, 25),
        "accent": (45, 212, 191),
        "accent_secondary": (250, 204, 21),
        "tag": "POSTGRESQL • MYSQL • QUERY TUNING",
    },
    "security": {
        "title": "CYBERSECURITY & DEFENSE",
        "symbol": "🛡️",
        "bg_start": (8, 32, 24),
        "bg_mid": (14, 52, 38),
        "bg_end": (4, 18, 14),
        "accent": (52, 211, 153),
        "accent_secondary": (248, 113, 113),
        "tag": "NETWORK SECURITY • ETHICAL HACKING",
    },
    "data": {
        "title": "DATA SCIENCE & ANALYTICS",
        "symbol": "📊",
        "bg_start": (20, 15, 45),
        "bg_mid": (38, 25, 80),
        "bg_end": (10, 8, 26),
        "accent": (168, 85, 247),
        "accent_secondary": (244, 114, 182),
        "tag": "PANDAS • NUMPY • VISUALIZATION",
    },
    "machine learning": {
        "title": "AI & MACHINE LEARNING",
        "symbol": "🧠",
        "bg_start": (28, 10, 40),
        "bg_mid": (52, 18, 72),
        "bg_end": (14, 5, 22),
        "accent": (244, 114, 182),
        "accent_secondary": (56, 189, 248),
        "tag": "DEEP LEARNING • PYTORCH • TENSORFLOW",
    },
    "web": {
        "title": "FULL-STACK WEB DEVELOPMENT",
        "symbol": "💻",
        "bg_start": (15, 20, 45),
        "bg_mid": (28, 35, 78),
        "bg_end": (8, 12, 28),
        "accent": (129, 140, 248),
        "accent_secondary": (56, 189, 248),
        "tag": "HTML5 • CSS3 • JAVASCRIPT • APIS",
    },
}

DEFAULT_PROFILE = {
    "title": "PROFESSIONAL MASTERCLASS",
    "symbol": "🎓",
    "bg_start": (15, 23, 42),
    "bg_mid": (30, 41, 59),
    "bg_end": (8, 12, 24),
    "accent": (99, 102, 241),
    "accent_secondary": (56, 189, 248),
    "tag": "TECH SKILLS • CERTIFICATION READY",
}


def detect_topic(title: str, category_name: str = "") -> dict:
    """Detects the tech topic profile based on title and category keywords."""
    combined = f"{title} {category_name}".lower()

    if "python" in combined:
        return TOPIC_PROFILES["python"]
    if "django" in combined:
        return TOPIC_PROFILES["django"]
    if "java " in combined or "java/" in combined or "java:" in combined or combined.startswith("java"):
        return TOPIC_PROFILES["java"]
    if "typescript" in combined or "javascript" in combined or " js " in combined:
        return TOPIC_PROFILES["javascript"]
    if "react" in combined or "next.js" in combined or "nextjs" in combined:
        return TOPIC_PROFILES["react"]
    if "aws" in combined or "amazon web services" in combined:
        return TOPIC_PROFILES["aws"]
    if "docker" in combined:
        return TOPIC_PROFILES["docker"]
    if "kubernetes" in combined or "k8s" in combined:
        return TOPIC_PROFILES["kubernetes"]
    if "devops" in combined or "ci/cd" in combined or "pipeline" in combined:
        return TOPIC_PROFILES["devops"]
    if "sql" in combined or "database" in combined or "postgres" in combined or "mysql" in combined:
        return TOPIC_PROFILES["sql"]
    if "security" in combined or "cyber" in combined or "hack" in combined or "pentest" in combined:
        return TOPIC_PROFILES["security"]
    if "machine learning" in combined or "deep learning" in combined or "ai " in combined or "artificial intelligence" in combined or "pytorch" in combined:
        return TOPIC_PROFILES["machine learning"]
    if "data" in combined or "analytics" in combined or "pandas" in combined:
        return TOPIC_PROFILES["data"]
    if "cloud" in combined or "gcp" in combined or "azure" in combined:
        return TOPIC_PROFILES["cloud"]
    if "web" in combined or "html" in combined or "css" in combined or "frontend" in combined or "backend" in combined:
        return TOPIC_PROFILES["web"]

    return DEFAULT_PROFILE


def synthesize_course_thumbnail(title: str, provider: str = "Verified Provider", category_name: str = "") -> bytes:
    """
    Renders an ultra-clean, high-resolution 16:9 (1200x675) educational banner using Pillow.
    Features layered radial gradients, ambient tech glow, topic badges, and crisp typography.
    """
    profile = detect_topic(title, category_name)
    img = Image.new("RGB", (CANVAS_WIDTH, CANVAS_HEIGHT), color=profile["bg_end"])
    draw = ImageDraw.Draw(img)

    # 1. Background Layered Gradient
    for y in range(CANVAS_HEIGHT):
        ratio = y / CANVAS_HEIGHT
        if ratio < 0.5:
            local_ratio = ratio * 2
            r = int(profile["bg_start"][0] * (1 - local_ratio) + profile["bg_mid"][0] * local_ratio)
            g = int(profile["bg_start"][1] * (1 - local_ratio) + profile["bg_mid"][1] * local_ratio)
            b = int(profile["bg_start"][2] * (1 - local_ratio) + profile["bg_mid"][2] * local_ratio)
        else:
            local_ratio = (ratio - 0.5) * 2
            r = int(profile["bg_mid"][0] * (1 - local_ratio) + profile["bg_end"][0] * local_ratio)
            g = int(profile["bg_mid"][1] * (1 - local_ratio) + profile["bg_end"][1] * local_ratio)
            b = int(profile["bg_mid"][2] * (1 - local_ratio) + profile["bg_end"][2] * local_ratio)
        draw.line([(0, y), (CANVAS_WIDTH, y)], fill=(r, g, b))

    # 2. Geometric Tech Grid Lines (Subtle Opacity)
    grid_color = (255, 255, 255, 12)
    overlay = Image.new("RGBA", (CANVAS_WIDTH, CANVAS_HEIGHT), (0, 0, 0, 0))
    overlay_draw = ImageDraw.Draw(overlay)

    # Subtle horizontal & vertical perspective lines
    for x in range(0, CANVAS_WIDTH, 80):
        overlay_draw.line([(x, 0), (x, CANVAS_HEIGHT)], fill=(255, 255, 255, 8), width=1)
    for y in range(0, CANVAS_HEIGHT, 80):
        overlay_draw.line([(0, y), (CANVAS_WIDTH, y)], fill=(255, 255, 255, 8), width=1)

    # Glowing Accent Corner Spheres
    accent_glow = (*profile["accent"], 40)
    overlay_draw.ellipse([-80, -80, 240, 240], fill=accent_glow)
    overlay_draw.ellipse([CANVAS_WIDTH - 200, CANVAS_HEIGHT - 200, CANVAS_WIDTH + 100, CANVAS_HEIGHT + 100], fill=(*profile["accent_secondary"], 30))

    # Outer Glass Card Border
    border_color = (*profile["accent"], 90)
    overlay_draw.rounded_rectangle([32, 32, CANVAS_WIDTH - 32, CANVAS_HEIGHT - 32], radius=24, outline=border_color, width=2)
    inner_border = (255, 255, 255, 20)
    overlay_draw.rounded_rectangle([36, 36, CANVAS_WIDTH - 36, CANVAS_HEIGHT - 36], radius=22, outline=inner_border, width=1)

    # 3. Provider Badge Pill (Top Left)
    provider_text = (provider or "CAREER PORTAL ACADEMY").upper()
    overlay_draw.rounded_rectangle([64, 60, 64 + len(provider_text) * 11 + 34, 100], radius=10, fill=(0, 0, 0, 160), outline=(255, 255, 255, 45), width=1)

    # 4. Composite the overlay
    img = Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB")
    draw = ImageDraw.Draw(img)

    # Load system or default font safely
    def get_font(size):
        font_paths = [
            "C:/Windows/Fonts/segoeui.ttf",
            "C:/Windows/Fonts/arial.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        ]
        for path in font_paths:
            if os.path.exists(path):
                try:
                    return ImageFont.truetype(path, size)
                except Exception:
                    pass
        return ImageFont.load_default()

    font_small = get_font(18)
    font_medium = get_font(26)
    font_large = get_font(44)
    font_badge = get_font(20)

    # Draw Provider Text
    draw.text((80, 71), f"🏛️  {provider_text}", fill=(241, 245, 249), font=font_small)

    # Top Right Verification Pill
    draw.text((CANVAS_WIDTH - 340, 71), "VERIFIED CURRICULUM ✓", fill=profile["accent"], font=font_small)

    # Topic Subject Tag (Above Main Title)
    topic_tag = f"{profile['symbol']}  {profile['title']}"
    draw.text((64, 175), topic_tag, fill=profile["accent_secondary"], font=font_medium)

    # Main Course Title Wrapping
    words = title.split()
    lines = []
    current_line = []
    for word in words:
        test_line = " ".join(current_line + [word])
        # Approximate width based on characters
        if len(test_line) > 34:
            if current_line:
                lines.append(" ".join(current_line))
                current_line = [word]
            else:
                lines.append(word)
        else:
            current_line.append(word)
    if current_line:
        lines.append(" ".join(current_line))

    # Keep at most 3 lines
    lines = lines[:3]

    y_offset = 230
    for line in lines:
        # Subtle Drop Shadow for depth
        draw.text((66, y_offset + 3), line, fill=(0, 0, 0), font=font_large)
        # Main text (High-contrast pure white)
        draw.text((64, y_offset), line, fill=(255, 255, 255), font=font_large)
        y_offset += 62

    # Bottom Metadata Bar
    tagline = profile.get("tag", "TECH SKILLS • HANDS-ON PROJECTS • CERTIFICATION")
    draw.line([(64, CANVAS_HEIGHT - 110), (CANVAS_WIDTH - 64, CANVAS_HEIGHT - 110)], fill=(255, 255, 255, 30), width=1)
    draw.text((64, CANVAS_HEIGHT - 85), f"🎯  {tagline}", fill=(203, 213, 225), font=font_badge)
    draw.text((CANVAS_WIDTH - 320, CANVAS_HEIGHT - 85), "16:9 HD COURSE MATERIAL", fill=(148, 163, 184), font=font_small)

    # Output to JPEG Bytes
    output = io.BytesIO()
    img.save(output, format="JPEG", quality=92, optimize=True)
    return output.getvalue()


def generate_and_save_course_thumbnail(title: str, provider: str = "", category_name: str = "") -> dict:
    """
    Generates and persists the 16:9 course thumbnail image.
    Attempts external AI diffusion API if configured; falls back reliably to our high-res synthesizer.
    Returns: { "success": bool, "thumbnail_path": str, "thumbnail_url": str, "message": str }
    """
    cleaned_title = (title or "").strip()
    if not cleaned_title:
        return {"success": False, "message": "Course title cannot be empty."}

    # Generate filename hash based on title & provider for cache/uniqueness
    slug = slugify(f"{cleaned_title}-{provider}")[:50] or "course"
    content_hash = hashlib.md5(f"{cleaned_title}_{provider}".encode("utf-8")).hexdigest()[:8]
    filename = f"ai_thumb_{slug}_{content_hash}.jpg"
    relative_path = f"courses/thumbnails/{filename}"

    image_bytes = None
    generation_source = "Intelligent Visual Synthesizer"

    # Check for External AI Generation APIs (Gemini or OpenAI)
    gemini_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    openai_key = os.environ.get("OPENAI_API_KEY")

    if gemini_key:
        try:
            # Google Gemini Imagen 3 REST API Integration
            import base64
            import json
            import urllib.request

            logger.info("Attempting AI generation with Google Gemini / Imagen...")
            url = f"https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key={gemini_key}"
            payload = json.dumps({
                "instances": [
                    {
                        "prompt": f"A clean, modern, professional 16:9 course thumbnail banner for '{cleaned_title}'. Topic: {category_name or 'Technology'}. Minimalist ed-tech design, clean typography, vibrant tech gradients."
                    }
                ],
                "parameters": {
                    "sampleCount": 1,
                    "aspectRatio": "16:9"
                }
            }).encode("utf-8")

            req = urllib.request.Request(
                url,
                data=payload,
                headers={"Content-Type": "application/json"},
                method="POST"
            )
            with urllib.request.urlopen(req, timeout=15) as response:
                res_data = json.loads(response.read().decode())
                predictions = res_data.get("predictions", [])
                if predictions and "bytesBase64Encoded" in predictions[0]:
                    raw_bytes = base64.b64decode(predictions[0]["bytesBase64Encoded"])
                    with Image.open(io.BytesIO(raw_bytes)) as loaded_img:
                        resized = loaded_img.resize((CANVAS_WIDTH, CANVAS_HEIGHT), Image.Resampling.LANCZOS)
                        buf = io.BytesIO()
                        resized.convert("RGB").save(buf, format="JPEG", quality=92)
                        image_bytes = buf.getvalue()
                        generation_source = "Google Gemini Imagen"
        except Exception as exc:
            logger.warning("Gemini AI generation failed, falling back to synthesizer: %s", exc)

    if not image_bytes and openai_key:
        try:
            import urllib.request
            import json

            req = urllib.request.Request(
                "https://api.openai.com/v1/images/generations",
                data=json.dumps({
                    "prompt": f"A clean, modern, ultra high quality 16:9 course thumbnail banner for '{cleaned_title}'. Topic: {category_name}. Educational technology theme.",
                    "n": 1,
                    "size": "1024x1024",
                }).encode("utf-8"),
                headers={
                    "Authorization": f"Bearer {openai_key}",
                    "Content-Type": "application/json",
                },
            )
            with urllib.request.urlopen(req, timeout=12) as response:
                res_data = json.loads(response.read().decode())
                img_url = res_data["data"][0]["url"]
                with urllib.request.urlopen(img_url, timeout=10) as img_resp:
                    raw_data = img_resp.read()
                    # Resize to exact 1200x675
                    with Image.open(io.BytesIO(raw_data)) as loaded_img:
                        resized = loaded_img.resize((CANVAS_WIDTH, CANVAS_HEIGHT), Image.Resampling.LANCZOS)
                        buf = io.BytesIO()
                        resized.convert("RGB").save(buf, format="JPEG", quality=92)
                        image_bytes = buf.getvalue()
                        generation_source = "OpenAI DALL-E"
        except Exception as exc:
            logger.warning("OpenAI image generation failed, falling back to synthesizer: %s", exc)

    # Built-in High-Resolution Synthesizer (Instant, 100% reliable, zero cost)
    if not image_bytes:
        image_bytes = synthesize_course_thumbnail(cleaned_title, provider, category_name)

    # Save to Django Default Storage (Local or Cloudinary)
    try:
        # Delete old file if already exists under this name
        if default_storage.exists(relative_path):
            default_storage.delete(relative_path)

        saved_path = default_storage.save(relative_path, ContentFile(image_bytes))
        storage_url = default_storage.url(saved_path)

        notice = f"Successfully generated 16:9 course thumbnail for '{cleaned_title}' using {generation_source}."
        if not gemini_key and not openai_key:
            notice += " (Tip: Set GEMINI_API_KEY or OPENAI_API_KEY in environment to enable external generative AI diffusion models)."

        return {
            "success": True,
            "thumbnail_path": saved_path,
            "thumbnail_url": storage_url,
            "message": notice,
        }
    except Exception as exc:
        logger.exception("Failed to save generated course thumbnail: %s", exc)
        return {
            "success": False,
            "message": f"Could not save generated thumbnail to storage: {exc}",
        }
