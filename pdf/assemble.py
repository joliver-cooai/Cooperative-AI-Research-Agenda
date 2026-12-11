#!/usr/bin/env python3
"""Assemble one linear Markdown file from the notes and manifest, ready for Pandoc.

Usage: python assemble.py manifest.yaml research_agenda/ -o build/agenda.md
Requires: pip install pyyaml
"""
import argparse, re, sys
from collections import Counter
from pathlib import Path
import yaml

FN_DEF = re.compile(r"^\[\^([^\]]+)\]:\s?(.*)$")
HEADING = re.compile(r"^(#+)\s+(.*?)\s*$")
EMBED = re.compile(r"!\[\[([^\]|#]+)(#[^\]|]*)?(?:\|[^\]]*)?\]\]")
PLACEHOLDER = re.compile(r"\{(\w+)(?:\|(\w+))?\}")
IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".gif", ".svg", ".pdf"}
FILTERS = {
    "rating": lambda v: f"`\\rating{{{int(v)}}}`{{=latex}}",
    "star": lambda v: "`\\promising`{=latex} " if v in (True, "true") else "",
}
LIST_ITEM = re.compile(r"^\s*(?:[*+-]|\d+[.)])\s+")

class BuildError(Exception):
    pass


def slug(text):
    """GitHub-style heading slug; must match slug() in wikilinks.lua."""
    return re.sub(r"[^\w\- ]", "", text.lower()).replace(" ", "-")


def link_target(value):
    if not isinstance(value, str):
        return None
    m = re.search(r"\[\[([^\]|#]+)", value)
    return Path(m.group(1) if m else value).name


def strip_block_ids(text):
    return re.sub(r"\s*\^[\w-]+\s*$", "", text, flags=re.M)


def extract_block(body, bid):
    marker = re.compile(rf"\s*\^{re.escape(bid)}\s*$")
    for para in re.split(r"\n\s*\n", body):
        for line in para.splitlines():
            if marker.search(line):
                if re.match(r"\s*[*-] ", line):          # a single list item
                    return re.sub(r"^\s*[*-] ", "", line)
                return para
    return None


def extract_section(body, heading):
    lines, target = body.splitlines(), slug(heading)
    for i, line in enumerate(lines):
        m = HEADING.match(line)
        if m and slug(re.sub(r"\{#.*\}$", "", m.group(2)).strip()) == target:
            level, out = len(m.group(1)), [line]
            for nxt in lines[i + 1:]:
                n = HEADING.match(nxt)
                if n and len(n.group(1)) <= level:
                    break
                out.append(nxt)
            return "\n".join(out)
    return None


def load_notes(root):
    notes = {}
    for p in sorted(Path(root).rglob("*.md")):
        text = p.read_text(encoding="utf-8")
        meta, body = {}, text
        if text.startswith("---"):
            _, fm, body = text.split("---", 2)
            meta = yaml.safe_load(fm) or {}
        if p.stem in notes:
            raise BuildError(f"duplicate note name '{p.stem}': {p} and {notes[p.stem]['path']}")
        notes[p.stem] = {"meta": meta, "body": body.strip("\n"), "path": p}
    return notes


class Assembler:
    def __init__(self, notes, manifest, root):
        self.notes, self.root = notes, Path(root)
        self.templates = manifest.get("templates", {})
        self.ignore_types = set(manifest.get("ignore_types", []))
        self.used = Counter()
        self.queried_types = set()
        self.footnotes = {}
        self.figures = {}          # figure note -> LaTeX label, in order of first use
        self.assets = {}
        self.errors, self.warnings = [], []

    # ---- embeds -------------------------------------------------------
    def asset(self, name):
        if name not in self.assets:
            found = next(self.root.rglob(name), None)
            if found is None:
                raise BuildError(f"image '{name}' not found under {self.root}")
            self.assets[name] = found.relative_to(self.root).as_posix()
        return self.assets[name]

    def figure(self, stem):
        if stem in self.figures:
            return f"(see [[{stem}]])"
        meta, body = self.notes[stem]["meta"], self.notes[stem]["body"]
        img = re.search(r"!\[\[([^\]|]+)(?:\|[^\]]*)?\]\]", body)
        if not img:
            raise BuildError(f"figure note '{stem}' has no image embed")
        caption = " ".join((body[:img.start()] + body[img.end():]).split())
        label = meta.get("label", stem)
        width = f"{float(meta.get('width', 1)) * 100:g}%"
        self.figures[stem] = label
        return f"\n\n![{caption}]({self.asset(Path(img.group(1)).name)}){{#{label} width={width}}}\n\n"

    def resolve_embeds(self, text, host, depth=0):
        if depth > 5:
            raise BuildError(f"embeds nested too deeply in '{host}'")

        def repl(m):
            name = Path(m.group(1).strip()).name
            frag = (m.group(2) or "")[1:]
            if Path(name).suffix.lower() in IMAGE_EXTS:
                return f"![]({self.asset(name)})"
            stem = name[:-3] if name.endswith(".md") else name
            if stem not in self.notes:
                raise BuildError(f"embed '{m.group(0)}' in '{host}' matches no note")
            if self.notes[stem]["meta"].get("type") == "figure":
                return self.figure(stem)
            body = self.notes[stem]["body"]
            part = (extract_block(body, frag[1:]) if frag.startswith("^")
                    else extract_section(body, frag) if frag else body)
            if part is None:
                raise BuildError(f"embed '{m.group(0)}' in '{host}': target not found")
            return self.resolve_embeds(strip_block_ids(part), stem, depth + 1)

        return EMBED.sub(repl, text)

    # ---- bodies -------------------------------------------------------
    def prepare_body(self, stem, level):
        out, in_fence = [], False
        for line in self.resolve_embeds(self.notes[stem]["body"], stem).splitlines():
            line = line.rstrip().replace("\u200d", "")
            if line.lstrip().startswith(("```", "~~~")):
                in_fence = not in_fence
            if not in_fence:
                m = FN_DEF.match(line)
                if m:
                    label, text = m.group(1), m.group(2).strip()
                    if label in self.footnotes and self.footnotes[label] != text:
                        self.errors.append(f"footnote '{label}' defined differently in more than one note")
                    self.footnotes[label] = text
                    continue
                h = HEADING.match(line) if line.startswith("#") else None
                if h:
                    text = h.group(2)
                    if "{#" not in text:
                        text += f" {{#{stem}--{slug(text)}}}"
                    line = "#" * (len(h.group(1)) + level) + " " + text
            if (not in_fence and LIST_ITEM.match(line) and out and out[-1].strip()
                    and not LIST_ITEM.match(out[-1]) and not out[-1].startswith((" ", "\t"))):
                out.append("")
            out.append(line)
        return "\n".join(out).strip()

    def fill(self, template, values, stem):
        lines = []
        for line in template.splitlines():
            indent = "  " if re.match(r"\s*[*-] ", line) else ""

            def sub(m):
                key, filt = m.groups()
                if key not in values:
                    raise BuildError(f"template field '{key}' missing in note '{stem}'")
                v = FILTERS[filt](values[key]) if filt else values[key]
                v = "" if v is None else str(v)
                return v.replace("\n", "\n" + indent) if indent else v

            lines.append(PLACEHOLDER.sub(sub, line))
        return "\n".join(lines)

    # ---- rendering ----------------------------------------------------
    def render_note(self, stem, opts, level, children_spec):
        if stem not in self.notes:
            raise BuildError(f"manifest entry '{stem}' does not match any note "
                             f"({len(self.notes)} notes found under the content folder)")
        self.used[stem] += 1
        meta = self.notes[stem]["meta"]
        title = opts.get("title") or meta.get("title") or stem
        heading = "" if opts.get("heading") is False else f"{'#' * level} {title} {{#{stem}}}"
        body = self.prepare_body(stem, level)
        children = "\n\n".join(self.render_entries(children_spec, level + 1, stem))
        template = self.templates.get(opts.get("template", meta.get("type")))
        if template is None:
            return "\n\n".join(p for p in (heading, body, children) if p)
        out = self.fill(template, {**meta, "title": title, "heading": heading, "body": body,
                                   "children": children, "anchor": f"[]{{#{stem}}}"}, stem)
        if "{children}" not in template and children:
            out += "\n\n" + children
        return out.strip()

    def render_query(self, entry, level, parent):
        t = entry["each"]
        self.queried_types.add(t)
        cands = [s for s, n in self.notes.items()
                 if n["meta"].get("type") == t and not n["meta"].get("site_only")]
        if "parent" in entry:
            cands = [s for s in cands
                     if link_target(self.notes[s]["meta"].get(entry["parent"])) == parent]
        order = entry.get("order", [])
        if isinstance(order, dict):
            for p in order:
                if p not in self.notes:
                    raise BuildError(f"order key '{p}' is not a note")
            listed = [s for v in order.values() for s in v]
            order = order.get(parent, [])
        else:
            listed = order
        for s in listed:
            if s not in self.notes or self.notes[s]["meta"].get("type") != t:
                raise BuildError(f"'{s}' in an order list is not a note of type '{t}'")
        ordered = [s for s in order if s in cands]
        rest = sorted((s for s in cands if s not in order),
                      key=lambda s: str(self.notes[s]["meta"].get("title", s)))
        if listed and rest:
            self.warnings.append(f"not in order list for '{t}' under '{parent}', appended: {rest}")
        opts = {k: entry[k] for k in ("template", "heading") if k in entry}
        return [self.render_note(s, opts, level, entry.get("children", [])) for s in ordered + rest]

    def render_entries(self, entries, level, parent):
        out = []
        for e in entries or []:
            if isinstance(e, str):
                out.append(self.render_note(e, {}, level, []))
            elif "each" in e:
                out.extend(self.render_query(e, level, parent))
            elif "note" in e:
                out.append(self.render_note(e["note"], e, level, e.get("children", [])))
            else:
                raise BuildError(f"unrecognised manifest entry: {e}")
        return out

    # ---- checks -------------------------------------------------------
    def check(self):
        for s, c in self.used.items():
            if c > 1:
                self.errors.append(f"'{s}' appears {c} times in the document")
        for s, n in self.notes.items():
            t = n["meta"].get("type")
            if self.used[s] or n["meta"].get("site_only") or t in self.ignore_types:
                continue
            if t in self.queried_types:
                self.errors.append(f"'{s}' (type {t}) matched no parent; check its parent link field")
            else:
                self.warnings.append(f"'{s}' is not in the manifest and not marked site_only")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("manifest")
    ap.add_argument("content")
    ap.add_argument("-o", "--output", default="build/agenda.md")
    args = ap.parse_args()

    manifest = yaml.safe_load(Path(args.manifest).read_text(encoding="utf-8"))
    try:
        notes = load_notes(args.content)
        a = Assembler(notes, manifest, args.content)
        body = "\n\n".join(a.render_entries(manifest["structure"], 1, None))
        a.check()
    except BuildError as e:
        sys.exit(f"ERROR: {e}")

    for w in a.warnings:
        print(f"WARNING: {w}", file=sys.stderr)
    if a.errors:
        for e in a.errors:
            print(f"ERROR: {e}", file=sys.stderr)
        sys.exit(1)

    # Lookup tables for wikilinks.lua: only notes that are actually in the PDF.
    labels = {s: s for s in a.used}
    labels.update(a.figures)
    meta = dict(manifest.get("metadata", {}))
    meta["wikilink_labels"] = labels
    meta["wikilink_titles"] = {s: str(notes[s]["meta"].get("title", s)) for s in labels}
    meta["wikilink_types"] = {s: notes[s]["meta"].get("type", "note") for s in labels}

    fns = "\n\n".join(f"[^{k}]: {v}" for k, v in a.footnotes.items())
    out = Path(args.output)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(f"---\n{yaml.safe_dump(meta, allow_unicode=True, sort_keys=False)}---\n\n"
                   f"{body}\n\n{fns}\n", encoding="utf-8")
    print(f"Wrote {out} ({sum(a.used.values())} notes, {len(a.figures)} figures)")


if __name__ == "__main__":
    main()
