# Cooperative AI Research Agenda website

## What this project is
The Cooperative AI Foundation (CAIF) is publishing "Cooperative AI: A Research Agenda". This project consists of:
1. a set of Markdown notes that are now the **single source of truth** for the content and structure of the agenda;
2. an explorable static **website** built from those notes with Quartz;
3. an assembly for generating a linear **PDF/LaTeX** version of the agenda with Pandoc.

The site deploys to GitHub Pages at `joliver-cooai.github.io/Cooperative-AI-Research-Agenda/`.

### Structure of the agenda
Standard sections (Executive Summary, Introduction, Key Considerations, Conclusion) plus a three-level hierarchy: **Research priority** → **Area** → **Direction**.

Areas also have soft dependency ("helps with") relationships, currently shown only as a static image (`fig_area_links`, known as figure 2 in the current document version of the agenda).

## Repository layout
```
content/                    ← ground truth: notes, bibliography, images (Quartz content folder)
pdf/                        Tooling for building the linear pdf copy
website/                    Quartz config, styling and plugins
```

## Software stack and pipeline
| Piece | Role |
|---|---|
| Markdown + YAML frontmatter (Obsidian-flavoured) | Source content |
| BibTeX (`content/references.bib`) | Bibliography |
| **Quartz v5** (v5.5.0 at time of writing) | Static site generator; reads `content/` |
| `@quartz-community/citations` plugin (v1.0.1) | Renders `[@key]` citations on the site from the `.bib` (rehype-citation, APA default) |
| Python 3.12 + PyYAML (`pdf/assemble.py`) | Assembles notes into one linear Markdown file using the manifest |
| Pandoc (3.x) + Lua filter + preamble | Linear Markdown → LaTeX/PDF, `--citeproc` for citations |
| Tectonic | LaTeX engine (XeTeX-based; used locally and in CI) |
| GitHub Actions + GitHub Pages | Build and hosting (no server; generated site is never committed) |

```
content/*.md + references.bib
   ├─► pdf/assemble.py + pdf/manifest.yaml ─► pdf/out/agenda.md
   │        └─► pandoc (+ wikilinks.lua, preamble.tex, --citeproc) ─► agenda.tex, agenda.pdf
   └─► Quartz (website/quartz.config.yaml) ─► static site
                                   + agenda.pdf copied into site/downloads/ ─► GitHub Pages
```

## Content model
### File and naming rules
- Filenames, tags, attribute keys etc.: lowercase, underscores for spaces, punctuation dropped except hyphens (e.g. `understanding_agents_cooperation-relevant_capabilities.md`).
  - However, block-ids must contain only alphenumeric characters or hyphens (e.g. `^concrete-examples`), because of how Quartz handles block-ids.
- One folder per note type; folder name = type name (plural). Use of folders is for readability of the back-end only and changing their name or structure should not affect the assembly or the website.
- Note names (file stems) must be unique across `content/` (`assemble.py` errors on duplicates).
- Notes do **not** start with their own top-level heading. The title lives in YAML `title`; Quartz uses it as the page title and the manifest decides its PDF heading level. Headings inside a note are relative (`#` in a standard section becomes a subsection in the PDF).

### Note types and frontmatter
```yaml
# standard_section — body: full section text
type: standard_section
title: "Key Considerations"

# research_priority — body: the section overview paragraph
type: research_priority
title: "Monitoring and Controlling Networks of Agents"

# area — body: summary only
type: area
title: "Game Theory for AI Agents"
research_priority: "[[understanding_and_building_cooperative_agents]]"
importance: 4          # 1–5
tractability: 3        # 1–5
neglectedness: 4       # 1–5
justification: "..."   # justification for the ratings

# direction — body: the direction text
type: direction
title: "Inter-agent transparency"
area: "[[game_theory_for_ai_agents]]"
promising: false       # true → ★

# figure — body: image embed, then caption (caption must be in the body so Quartz renders it)
type: figure
label: fig_area_links
alt: "..."
width: 1               # fraction of text width
---
![[fig_area_links.png]]
Caption text, with [@citations] if needed.

# area_link — body: justification for the dependency
type: area_link
title: helper_area--helped_area
benefactor: "[[...area...]]"
beneficiary: "[[...area...]]"
```

Other flags: 
- `site_only: true` excludes a note from the PDF and silences the "not in manifest" warning (used by `index.md`).
- `draft: true` excludes a note from being published.
- `unlisted: true` excludes a note from listings (explorer, search, graph, backlinks, RSS, sitemap, folder and tag pages).

### Authoring syntax
- **Citations:** `[@key]`, keys from `content/references.bib`.
- **Footnotes:** `[^label]` and `[^label]: text`. Labels are short, lowercase, underscored, descriptive and **globally unique**.
- **Block IDs:** `^block-id` at the end of a paragraph or list item, and must be separated from the text by a space; on its own line directly after a table, blockquote or callout. Cannot have a trailing space. **Only lowercase letters, digits and hyphens** (Quartz follows Obsidian; underscored IDs render as visible text). Globally unique. Overview / summary / context paragraphs use `^<section-slug>-overview|summary|context` (e.g. `^game-theory-for-ai-agents-summary`).
- **Internal links:** always bare note names, never folder paths (note names are unique). `[[note]]`, `[[note|display text]]`, `[[note#Heading Text]]` (heading as written, not slugged), `[[note#^block-id]]`.
- **Embeds/transclusion:** `![[note]]`, `![[note#Heading]]`, `![[note#^block-id]]`, `![[image.png]]`.
- **Figures:** embed with `![[fig_label]]`; reference with `[[fig_label]]`. Image files go in `content/images/`, filename = figure label.
- **Maths:** `$...$` inline, `$$...$$` display (KaTeX on site, native LaTeX in PDF).
- **Quotes:** straight quotes only (`'`, `"`), never smart quotes, including apostrophes.
- **Lists:** Pandoc needs a blank line before a list; `assemble.py` inserts it, so notes can be written ‘Obsidian-style’ with no leading new line.
- **No inline attributes** (`[key: value]`, `key:: value`): Quartz doesn't support them. Note-level metadata goes in frontmatter; if a block needs metadata, it probably wants to be its own note.
- **Tags** (`#tag` or `tags:` frontmatter) apply to the whole note in Quartz, not to the paragraph they sit in.
- Trailing whitespace in notes is stripped by `assemble.py` (two trailing spaces would otherwise be hard line breaks). Use a trailing `\` if a hard break is really needed.

## PDF pipeline
[Build commands](https://github.com/joliver-cooai/Cooperative-AI-Research-Agenda/blob/main/.github/workflows/build.yml)

### Manifest
Specifies how the content notes are merged into the linear markdown file to be converted into LaTeX.
[pdf/manifest.yaml](https://github.com/joliver-cooai/Cooperative-AI-Research-Agenda/blob/main/pdf/manifest.yaml)
There are four top-level keys: metadata, ignore_types templates and structure.

#### metadata
Keys: `title`, `author`, `abstract`, `reference-section-title` (title for reference section at the end of the pdf).

#### ignore_types
List of note types to ignore in the process of merging content notes into a linear markdown file.

#### templates
Keys: all note-types.
For each note-type, you can specify a markdown template.
Templates use `{field}` (any YAML field) syntax. The built-ins are `{heading}`, `{body}`, `{children}`, `{anchor}`, and filters `{x|rating}` → `\rating{n}`, `{x|star}` → `\promising`. 

#### structure:
Items can be:
- a bare note name (`- introduction`);
- `- note: x` with optional `title:` (PDF-only override), `heading: false`, `template:`, `children:`;
- a query: `- each: <type>`, optional `parent: <field>` (only notes whose parent-link field points at the note rendered one level up), optional `order:` (flat list, or mapping `parent_note: [children]`), optional `children:`. Listed notes come first, unlisted matches are appended alphabetically by title with a warning.

Nesting depth sets heading level.

### Assembly Script
[pdf/assemble.py](https://github.com/joliver-cooai/Cooperative-AI-Research-Agenda/blob/main/pdf/assemble.py)
Responsible for creating the linear markdown document.
It handles:
- ordering (based on manifest),
- heading levels,
- IDs (`{#note}` for notes, `{#note--heading-slug}` for internal headings),
- template filling,
- resolving `![[embeds]]` (whole note, `#Heading`, `#^block`),
- figures (first embed becomes a Pandoc figure with caption, label and width; later embeds become "(see [[fig]])"),
- footnote aggregation,
- list blank lines,
- stripping trailing spaces and U+200D (smart quotes).

It checks:
- unknown manifest entries,
- duplicate notes,
- notes used twice,
- orphaned notes of queried types (bad parent link),
- notes missing from the manifest (warning),
- conflicting footnotes.

Links resolve by **basename**, so folder prefixes in links don't matter for the PDF.

### wikilinks.lua
[pdf/pandoc/wikilinks.lua](https://github.com/joliver-cooai/Cooperative-AI-Research-Agenda/blob/main/pdf/pandoc/wikilinks.lua)
Responsible for translating:
- `[[note]]` → `\notelink{label}{title or alias}`;
- `[[note#Heading]]` and `[[note#^id]]` → `\notelink` to the right label;
- links to figures → `Figure~\ref{label}`;
- links to notes not in the PDF → plain text;
- trailing `^id` → `\phantomsection\label{id}`.

### preamble.tex
[pdf/pandoc/preamble.tex](https://github.com/joliver-cooai/Cooperative-AI-Research-Agenda/blob/main/pdf/pandoc/preamble.tex)
Preamble for the LaTeX file. Responsible for specifying the packages needed and macros.

Anything site-specific (Bases, canvases, Mermaid, custom components) must degrade gracefully or be ignored in the PDF. **Website changes must never require editing note content in a way that breaks the PDF build.**

## Website (Quartz v5)
### Architecture in three layers
1. **Content layer**: the notes (`content/`) where `site-only: false`. The ground truth of the agenda itself, for both the PDF and website.
2. **Site-only layer**: the notes (`content/`) where `site-only: true` e.g. `content/overviews/`. May assume metadata schema in content layer but never specific content.
3. **Frontend layer**: `website/`: config, `custom.scss`, and the `site-extras` plugin. No assumptions about the agenda's content, only it’s metadata schema.

Website features must not require site-only constructs (base embeds etc.) in content notes.

### Frontend Layer
#### quartz.config.yaml
[website/quartz.config.yaml](https://github.com/joliver-cooai/Cooperative-AI-Research-Agenda/blob/main/website/quartz.config.yaml)
The config `extends: default` with the following changes:
- graph and explorer off;
- footer `message` holds the "Download PDF" link (absolute URL, update with `baseUrl`);
- `note-properties` shows all frontmatter except `title`, `type`, `site_only`;
- includes the citations plugin;
- includes the custom `site-extras` plugin;

#### custom.scss
[website/quartz/styles/custom.scss](https://github.com/joliver-cooai/Cooperative-AI-Research-Agenda/blob/main/website/quartz/styles/custom.scss)
Custom css for the site.
- Hides the footer's Quartz credit and links (`links: {}` does not remove them under `extends` in `quartz.config.yaml`);
- Pins the PDF link to the viewport corner;
- Hides transclusion title bars (`.transclude > .embed-title`, which show the file name);
- Styles `body-cards`;

#### site-extras
[website/plugins/site-extras](https://github.com/joliver-cooai/Cooperative-AI-Research-Agenda/tree/main/website/plugins/site-extras)
Custom plugin for various features specific to our needs. It currently implements (see [website/plugins/site-extras/dist/index.js](https://github.com/joliver-cooai/Cooperative-AI-Research-Agenda/blob/main/website/plugins/site-extras/dist/index.js) for more details):
- `linkTitles`: bare wikilinks (`[[note]]`, no alias) are displayed with the target's `title`: in frontmatter (properties panel, Bases views; rewritten in memory) and in page text (as the PDF does).
- `navNote: contents`: the `SiteNav` component (plugin's `layout`: left sidebar) shows that note on every page; it is transcluded by Quartz in a `before` step and moved out of the article in `after` (via `tree.data.siteNav`), so it can hold embeds/bases. Current page link gets `.active`. Replaces the explorer (whose filter/map options need `quartz.ts`, ignored by the action).
- `pageBases: {<type>: ["x.base" | "x.base#View"]}`: appends those bases to every page of that type, with `this` = the page. A single view gets its name as an `h2`; views that match nothing are removed. This is how per-priority and per-area listings work without per-entity files.
- `body-cards` Bases view type: the built-in cards plus a linked title heading and the note's rendered text (copied from its `htmlAst`, links rebased, ids prefixed per card). Leave `title` out of `order`.
- `collateNotes`: on the finished page (own text + transclusions + bases), all footnote sections and `csl-bib-body` reference lists are merged into one footnotes section and one references list at the end; footnotes renumbered in reading order, duplicates (same label / citation key, e.g. a card shown in two views) merged, links repointed. Works by the id suffixes `user-content-fn-<label>` and `bib-<key>` (Quartz and the plugin prefix ids of copied content), so it depends on labels and keys being globally unique.
- `transcludeDataFields: [type]`: transclusions get `data-type="<type>"` for CSS (`.transclude[data-type="figure"]`).

### Site-only layer
These are the notes that are written for the website only and should not be treated as ground truth for the agenda itself. 
#### Overviews
Notes for merging the research priorities, areas and directions into single pages. Overview notes have `type: overview` (CSS hides "Link to original" when they're transcluded).
- `research_priorities.base`,
- `areas.base` (cards grouped by priority + sortable table),
- `directions.base` (grouped by "priority / area" via a formula + promising-only view),
- `research_priority_page.base` and `area_page.base` (attached by `pageBases`; filter with `<field>.asFile().name == this.file.name`), and `all_*_summary.md` pages embedding the first three;
- `contents.md` (the site navigation: sidebar via `navNote`, transcluded into `index.md`;
- research priorities listed by the `Contents` view of `research_priorities.base`).

#### Important things to note about Bases (last check 2026-12-14 on bases-page 1.5.6)
- `x.asFile().properties.y` works, also chained;
- `link == this.file` and `x.asFile() == this.file` do NOT match, compare `.name` instead;
- `file.hasLink(this.file)` matches links anywhere in a note;
- one `groupBy` level only, groups sort alphabetically (not manifest order) and have no `id`;
- no backlinks/reverse lookup (a parent card can't list its children);
- table headers are client-side sortable;
- embedding a single view hides its tab/name.

## TODOs
- [x] A basic layout that matches the desiderata (simple text-first site, cards per area/direction).
* [ ] Aggregate / overview pages.
  * [x] Bases + `site-extras`
  * [x] Footnotes and references are collated per page.
  * [ ] Child-title lists inside parent cards;
  * [ ] What should determine the order of pages?
* [x] Remove unwanted Quartz features (Graph, explorer, Quartz footer branding)
* [x] Fix the references section at the bottom of pages; ideally each page lists its external references in a footer, including ones from transcluded content.
* [ ] Specialised styling for figure notes, and hover previews of figure + caption.
* [ ] Create the `area_link` notes.
* [ ] Replace plain-text cross-references with wikilinks.
* [ ] Decide on display conventions for references to different note types (title + link, linked title, custom text).
* [ ] Replace the static area-dependency image with something generated from content (JSON Canvas or similar) once `area_link` notes exist.
* [ ] Possibly generate parts of the Conclusion (e.g. list of promising directions) dynamically.
* [ ] Change the URL / hosting (custom domain or elsewhere). (If the site moves, update `baseUrl` in `website/quartz.config.yaml`.)
- Small things:
  - [ ] Hide label, width, and modified in metadata.
  - [ ] References footer needs title and styling.
  - [ ] Check over the contents system (doesn’t seem right to me).