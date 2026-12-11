#!/usr/bin/env python3
"""
Hero Concept Asset Generator for Eleven Layers Studio
(Vertex AI enterprise=True, location="global", model=gemini-nano-banana-3).

Usage:
  source ~/.zshrc
  /Users/visva/blender-core/.venv/bin/python tools/generate-parallax-assets.py [--force]
"""

import argparse
import base64
import io
import os
import time
from pathlib import Path
from PIL import Image
from google import genai
from google.genai import errors as genai_errors
from google.genai import types

ROOT = Path(__file__).resolve().parent.parent
MASTERS = ROOT / "design-assets" / "masters"
MASTERS.mkdir(parents=True, exist_ok=True)

PROJECT_ID = "23221998690"
LOCATION = "global"
MODEL = "gemini-nano-banana-3"

BRAND_CONTEXT = (
    "Brand: Eleven Layers Studio (Tamil Nadu, India) — bespoke 3D printing studio crafting "
    "personalized miniatures, sculptural twisted vases, custom corporate logos, and playful fidget keychains. "
    "Visual DNA: Deep obsidian atelier (#090B09) and dark basalt (#121612) environment illuminated by "
    "luminous celadon lime rim lighting (#D8F0A8), muted moss accents (#85A354), and warm limestone highlights (#F4F1EA). "
    "Signature craft motif: precision horizontal FDM 3D-printed layer strata and the architectural stacked '11' slice silhouette. "
    "Photorealistic macro studio photography and physical materiality (matte PLA, silk filament, brushed anodized metal), "
    "zero floating text, zero watermarks, zero distorted words."
)


def make_client() -> genai.Client:
    api_key = os.environ.get("GOOGLE_API_KEY")
    if not api_key:
        raise RuntimeError("GOOGLE_API_KEY is not set. Run `source ~/.zshrc` first.")
    return genai.Client(
        enterprise=True,
        project=PROJECT_ID,
        location=LOCATION,
        api_key=api_key,
        http_options={"timeout": 300_000},
    )


def load_part(path: Path) -> types.Part:
    mime = "image/png" if path.suffix.lower() == ".png" else "image/jpeg"
    return types.Part.from_bytes(data=path.read_bytes(), mime_type=mime)


def save_image_response(resp, out_path: Path) -> Path:
    for cand in resp.candidates or []:
        for part in (cand.content.parts if cand.content else []) or []:
            if getattr(part, "inline_data", None) and part.inline_data.data:
                raw = part.inline_data.data
                if isinstance(raw, str):
                    raw = base64.b64decode(raw)
                img = Image.open(io.BytesIO(raw))
                img.save(out_path, format="PNG")
                print(f"Saved {out_path.relative_to(ROOT)} ({img.size[0]}x{img.size[1]}, mode={img.mode})")
                return out_path
    raise RuntimeError(f"No image bytes returned for {out_path.name}")


def run_concept(client: genai.Client, force: bool = False) -> Path:
    out_path = MASTERS / "hero-concept.png"
    if out_path.exists() and not force:
        print(f"Skipping existing {out_path.relative_to(ROOT)}")
        return out_path

    refs = [
        ROOT / "assets" / "studio-24.jpg",
        ROOT / "assets" / "studio-03.jpg",
        ROOT / "gallery" / "images" / "DgpJX-5yYBB.jpg",
    ]
    prompt = (
        f"{BRAND_CONTEXT} "
        "Create a breathtaking wide editorial architectural hero composition for a luxury 3D printing atelier. "
        "Composition rule: leave the LEFT 42% clean, calm, negative-space dark obsidian atmosphere for crisp white headline typography. "
        "On the RIGHT 58%, showcase a dramatic sculptural centerpiece: a precision-layered twisted architectural vessel and miniature "
        "stepped plinths inspired by the attached studio references, rendered in matte limestone (#F4F1EA), deep basalt (#121612), "
        "and delicate luminous celadon (#D8F0A8) edge rim-lighting. Macro depth, volumetric studio haze, architectural shadows, zero text."
    )

    contents: list = [load_part(ref) for ref in refs if ref.exists()]
    contents.append(prompt)

    cfg = types.GenerateContentConfig(
        response_modalities=["TEXT", "IMAGE"],
        thinking_config=types.ThinkingConfig(thinking_level="HIGH"),
        image_config=types.ImageConfig(
            aspect_ratio="16:9",
            image_size="4K",
            output_mime_type="image/png",
            background="opaque",
        ),
    )
    for attempt in range(4):
        try:
            print(f"Generating {out_path.name} [4K, 16:9, bg=opaque, thinking=HIGH]...")
            resp = client.models.generate_content(model=MODEL, contents=contents, config=cfg)
            return save_image_response(resp, out_path)
        except genai_errors.ClientError as exc:
            if "429" in str(exc) and attempt < 3:
                wait = 20 * (attempt + 1)
                print(f"Rate limited (429) on {out_path.name}; waiting {wait}s before retry...")
                time.sleep(wait)
                continue
            raise
    raise RuntimeError(f"Exhausted retries for {out_path.name}")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--stage", choices=["concept"], default="concept")
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()
    client = make_client()
    run_concept(client, force=args.force)


if __name__ == "__main__":
    main()
