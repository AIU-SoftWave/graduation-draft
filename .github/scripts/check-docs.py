#!/usr/bin/env python3
"""Repository documentation & UML diagram hygiene verifier.

Checks:
1. Zero broken relative Markdown links across all .md files (excluding fenced code blocks).
2. Top-level directories in docs/ must follow numbered kebab-case (NN-slug) with only README.md as top-level file.
3. Zero non-standard filenames under docs/ (strict lowercase kebab-case; README.md and TEMPLATE.md allowed).
4. 100% PlantUML parity under docs/02-architecture/ (every .puml has rendered/<stem>.png and .svg).
5. Valid Draw.io SVG diagrams under docs/02-architecture/ (every .drawio.svg is well-formed XML embedding mxfile).
"""

from __future__ import annotations

import re
import sys
import urllib.parse
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LINK_RE = re.compile(r"!?\[[^\]]*\]\(([^)]+)\)")
FENCE_RE = re.compile(r"```.*?```", re.DOTALL)
NUMBERED_DIR_RE = re.compile(r"^\d{2}-[a-z0-9-]+$")
ALLOWED_UPPERCASE_IN_DOCS = {"README.md", "TEMPLATE.md"}
SKIP_DIRS = {".git", ".obsidian", "node_modules", ".venv"}


def check_broken_links() -> list[str]:
    errors: list[str] = []
    md_files = sorted(
        p for p in ROOT.rglob("*.md") if not any(part in SKIP_DIRS for part in p.parts)
    )
    for md_file in md_files:
        text = md_file.read_text(encoding="utf-8", errors="replace")
        cleaned = FENCE_RE.sub("", text)
        for match in LINK_RE.finditer(cleaned):
            raw_target = match.group(1).strip()
            if raw_target.startswith(("http://", "https://", "mailto:", "#")):
                continue
            target_path = urllib.parse.unquote(raw_target.split("#")[0].split("?")[0])
            if not target_path:
                continue
            resolved = (md_file.parent / target_path).resolve()
            if not resolved.exists():
                rel = md_file.relative_to(ROOT)
                errors.append(f"Broken link in {rel}: {raw_target}")
    return errors


def check_numbered_docs_root() -> list[str]:
    errors: list[str] = []
    docs_dir = ROOT / "docs"
    if not docs_dir.exists():
        return ["Missing docs/ directory"]
    for entry in sorted(docs_dir.iterdir()):
        if entry.is_dir():
            if not NUMBERED_DIR_RE.match(entry.name):
                errors.append(
                    f"Unnumbered top-level folder in docs/: {entry.name} (expected NN-kebab-case)"
                )
        elif entry.name != "README.md":
            errors.append(
                f"Unexpected top-level file in docs/: {entry.name} (only README.md allowed)"
            )
    return errors


def check_docs_filenames() -> list[str]:
    errors: list[str] = []
    docs_dir = ROOT / "docs"
    if not docs_dir.exists():
        return errors
    for path in sorted(docs_dir.rglob("*")):
        name = path.name
        if name in ALLOWED_UPPERCASE_IN_DOCS:
            continue
        issues: list[str] = []
        if " " in name:
            issues.append("spaces")
        if "(" in name or ")" in name:
            issues.append("parentheses")
        if "&" in name:
            issues.append("ampersand")
        if any(ord(c) > 127 for c in name):
            issues.append("non-ascii")
        if any(c.isupper() for c in name):
            issues.append("uppercase")
        if issues:
            rel = path.relative_to(ROOT)
            errors.append(f"Non-standard filename {rel}: {', '.join(issues)}")
    return errors


def check_plantuml_parity() -> tuple[int, list[str]]:
    errors: list[str] = []
    arch_dir = ROOT / "docs" / "02-architecture"
    if not arch_dir.exists():
        return 0, errors
    pumls = sorted(arch_dir.rglob("*.puml"))
    for puml in pumls:
        for ext in (".png", ".svg"):
            rendered = puml.parent / "rendered" / f"{puml.stem}{ext}"
            if not rendered.exists():
                rel = rendered.relative_to(ROOT)
                errors.append(f"Missing rendered diagram: {rel}")
    return len(pumls), errors


def check_drawio_diagrams() -> tuple[int, list[str]]:
    errors: list[str] = []
    arch_dir = ROOT / "docs" / "02-architecture"
    if not arch_dir.exists():
        return 0, errors
    drawios = sorted(arch_dir.rglob("*.drawio.svg"))
    for svg_path in drawios:
        rel = svg_path.relative_to(ROOT)
        try:
            root = ET.parse(svg_path).getroot()  # noqa: S314 - local repo SVG checked in CI
        except ET.ParseError as exc:
            errors.append(f"Malformed Draw.io SVG XML in {rel}: {exc}")
            continue
        local_tag = root.tag.rsplit("}", 1)[-1]
        if local_tag != "svg":
            errors.append(f"Draw.io SVG root is not <svg> in {rel}")
            continue
        content_attr = root.attrib.get("content", "")
        if "<mxfile" not in content_attr:
            errors.append(f"Missing embedded Draw.io <mxfile> content attribute in {rel}")
            continue
        try:
            mx_root = ET.fromstring(content_attr)  # noqa: S314 - local repo XML checked in CI
        except ET.ParseError as exc:
            errors.append(f"Malformed embedded Draw.io <mxfile> XML in {rel}: {exc}")
            continue
        if mx_root.tag != "mxfile":
            errors.append(f"Embedded Draw.io XML root is not <mxfile> in {rel}")
    return len(drawios), errors


def main() -> int:
    link_errors = check_broken_links()
    root_errors = check_numbered_docs_root()
    name_errors = check_docs_filenames()
    puml_count, puml_errors = check_plantuml_parity()
    drawio_count, drawio_errors = check_drawio_diagrams()

    print(f"Broken relative links: {len(link_errors)}")
    for err in link_errors:
        print(f"  - {err}")

    print(f"Numbered docs/ root violations: {len(root_errors)}")
    for err in root_errors:
        print(f"  - {err}")

    print(f"Non-standard filenames in docs/: {len(name_errors)}")
    for err in name_errors:
        print(f"  - {err}")

    print(f"PlantUML parity: {puml_count} .puml files, {len(puml_errors)} missing renders")
    for err in puml_errors:
        print(f"  - {err}")

    print(f"Draw.io SVG hygiene: {drawio_count} .drawio.svg files, {len(drawio_errors)} error(s)")
    for err in drawio_errors:
        print(f"  - {err}")

    total_errors = (
        len(link_errors)
        + len(root_errors)
        + len(name_errors)
        + len(puml_errors)
        + len(drawio_errors)
    )
    if total_errors > 0:
        print(f"\nFAILED with {total_errors} hygiene issue(s).")
        return 1

    print("\nPASSED: repository docs & diagram hygiene is clean.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
