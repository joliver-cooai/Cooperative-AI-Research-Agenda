// site-extras: small, content-agnostic additions to Quartz v5.
//
// Plain ES module, no build step (this file is the source). It knows nothing about the agenda:
// everything is configured in quartz.config.yaml by note type and field names.
//
// Options:
//   linkTitles: true
//       Links written as bare wikilinks ("[[note]]"), in frontmatter or text, are shown with the
//       linked note's title (properties panel, Bases views, page text), as in the PDF. The notes
//       themselves are not changed.
//   navNote: "contents"
//       A note whose content is shown in the left sidebar on every page (by the SiteNav component
//       in ./components.js; place it with the plugin's `layout`). It is transcluded by Quartz, so
//       it can contain embeds and bases. The link to the current page gets the class "active".
//   pageBases: { <type>: ["file.base" | "file.base#View", ...] }
//       Pages whose frontmatter `type` is <type> show these bases after their content, with
//       `this` = the page (so a base can filter on, e.g., `area.asFile().name == this.file.name`).
//   collateNotes: true
//       Each page gets one footnotes section and one references list at the end, however its
//       content was assembled (own text, transclusions, bases). Footnotes are renumbered in
//       reading order; the same footnote label or citation key appearing several times (e.g. a
//       note transcluded twice) becomes one entry. Relies on footnote labels and citation keys
//       being unique across the site.
//   transcludeDataFields: ["type", ...]
//       Transclusions get a data-<field> attribute with the transcluded note's frontmatter value,
//       for styling (e.g. `.transclude[data-type="figure"]`).
//
// It also registers a Bases view type, `body-cards`: the built-in cards view, with each note's
// title (linked) above its properties and its text below them. Leave `title` out of `order`.
//
// Relies on Quartz >= 5.2 render transforms and on bases-page internals (the embed placeholder
// attributes, `basesBlocks`, `basesData` and the shared view registry); recheck after upgrading
// either.

const REGISTRY_KEY = Symbol.for("@quartz-community/bases-page/viewRegistry")
const BODY_CARDS = "body-cards"

// The registry bases-page uses; created here with the same API if this plugin loads first.
function viewRegistry() {
  return (globalThis[REGISTRY_KEY] ??= {
    views: new Map(),
    register(reg) {
      this.views.set(reg.id, reg)
    },
    get(id) {
      return this.views.get(id)
    },
    getAll() {
      return [...this.views.values()]
    },
    has(id) {
      return this.views.has(id)
    },
    unregister(id) {
      return this.views.delete(id)
    },
  })
}

// ---------- hast helpers ----------

function classesOf(node) {
  const c = node.properties?.className ?? node.properties?.class
  if (Array.isArray(c)) return c.map(String)
  return typeof c === "string" ? c.split(/\s+/) : []
}

function hasClass(node, name) {
  return node.type === "element" && classesOf(node).includes(name)
}

function walk(node, fn) {
  if (fn(node) === false) return
  for (const child of node.children ?? []) walk(child, fn)
}

// A data attribute, whether stored as `dataSlug` (parsed HTML) or "data-slug" (Quartz-built nodes).
function dataAttr(node, name) {
  const p = node.properties ?? {}
  const camel = "data" + name.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase())
  return p[camel] ?? p[`data-${name}`]
}

function el(tagName, properties, children = []) {
  return { type: "element", tagName, properties, children }
}

// ---------- paths (copies of @quartz-community/utils, which local plugins can't import) ----------

function pathToRoot(slug) {
  const up = slug
    .split("/")
    .filter((s) => s !== "")
    .slice(0, -1)
    .map(() => "..")
    .join("/")
  return up === "" ? "." : up
}

function joinSegments(...args) {
  if (args.length === 0) return ""
  let joined = args
    .filter((s) => s !== "" && s !== "/")
    .map((s) => s.replace(/^\/+|\/+$/g, ""))
    .join("/")
  if (args[0].startsWith("/")) joined = "/" + joined
  if (args[args.length - 1].endsWith("/")) joined += "/"
  return joined
}

function isRelativeURL(s) {
  return /^\.{1,2}/.test(s) && !s.endsWith("index") && !/\.(md|html)$/.test(s)
}

// Copy `node` from page `fromSlug` into page `toSlug`: rebase relative links, and prefix ids
// (and the same-page links to them) so several copies can share a page.
function rebase(node, toSlug, fromSlug, idPrefix) {
  const copy = structuredClone(node)
  const targetDir = fromSlug.split("/").slice(0, -1).join("/")
  walk(copy, (n) => {
    if (n.type !== "element" || !n.properties) return
    for (const attr of ["href", "src"]) {
      const v = n.properties[attr]
      if (v == null) continue
      const s = String(v)
      if (s.startsWith("#")) n.properties[attr] = `#${idPrefix}-${s.slice(1)}`
      else if (isRelativeURL(s)) n.properties[attr] = joinSegments(pathToRoot(toSlug), targetDir, s)
    }
    if (n.properties.id != null) n.properties.id = `${idPrefix}-${n.properties.id}`
  })
  return copy
}

// ---------- lookups ----------

const lastSegment = (slug) => slug.slice(slug.lastIndexOf("/") + 1)

// Wikilink target / note name → page, resolved like Quartz's "shortest" links (unique names).
function pageIndex(allFiles) {
  const bySlug = new Map()
  const byName = new Map()
  for (const f of allFiles) {
    if (typeof f.slug !== "string") continue
    bySlug.set(f.slug, f)
    if (!byName.has(lastSegment(f.slug))) byName.set(lastSegment(f.slug), f)
  }
  return (target) => {
    const t = String(target).trim().replace(/\.md$/, "").replace(/ /g, "-")
    return bySlug.get(t) ?? byName.get(lastSegment(t))
  }
}

const indexes = new WeakMap()
function lookup(allFiles) {
  if (!indexes.has(allFiles)) indexes.set(allFiles, pageIndex(allFiles))
  return indexes.get(allFiles)
}

// ---------- link titles ----------

const BARE_WIKILINK = /^\[\[([^\]|#]+)(#[^\]|]*)?\]\]$/

function withTitle(value, find) {
  if (typeof value !== "string") return value
  const m = value.match(BARE_WIKILINK)
  if (!m) return value
  const title = find(m[1])?.frontmatter?.title
  if (typeof title !== "string" || title === "" || /[\]|]/.test(title)) return value
  return `[[${m[1]}${m[2] ?? ""}|${title}]]`
}

function addTitles(record, find) {
  if (!record || typeof record !== "object") return
  for (const [key, value] of Object.entries(record)) {
    record[key] = Array.isArray(value) ? value.map((v) => withTitle(v, find)) : withTitle(value, find)
  }
}

const titled = new WeakSet()
function titleLinks(allFiles) {
  if (titled.has(allFiles)) return
  titled.add(allFiles)
  const find = lookup(allFiles)
  for (const f of allFiles) {
    addTitles(f.frontmatter, find) // what Bases reads
    addTitles(f.noteProperties?.properties, find) // what the properties panel reads
  }
}

// Bare wikilinks in page text show the target's file name: show its title instead.
function titleBodyLinks(root, componentData) {
  const find = lookup(componentData.allFiles ?? [])
  walk(root, (n) => {
    const slug = n.tagName === "a" && hasClass(n, "internal") ? dataAttr(n, "slug") : undefined
    if (!slug) return
    if (n.children.length !== 1 || n.children[0].type !== "text") return
    if (n.children[0].value !== lastSegment(slug)) return
    const title = find(slug)?.frontmatter?.title
    if (typeof title === "string" && title !== "") n.children[0].value = title
  })
}

// ---------- the navigation note, for the SiteNav component ----------

const NAV_MARK = "dataSiteNav"

// Before: add a (hidden) transclusion of the nav note, so Quartz fills it like any embed.
function insertNav(root, componentData, navNote) {
  const nav = lookup(componentData.allFiles ?? [])(navNote)
  if (!nav || nav.slug === componentData.fileData?.slug) return
  root.children.push(
    el("div", { [NAV_MARK]: "" }, [
      el("div", { className: ["transclude"] }, [el("a", { href: nav.slug, "data-slug": nav.slug }, [])]),
    ]),
  )
}

// After: take it out of the page and hand it to the component through `tree.data`.
function extractNav(root, slug, componentData, navNote) {
  const nav = lookup(componentData.allFiles ?? [])(navNote)
  if (!nav) return
  let content
  if (nav.slug === slug) {
    content = structuredClone(root.children) // the nav note's own page
  } else {
    const [mark] = extract(root, (n) => n.properties?.[NAV_MARK] !== undefined)
    if (!mark) return
    let inner = mark.children
    walk(mark, (n) => {
      if (hasClass(n, "markdown-embed-content")) {
        inner = n.children
        return false
      }
    })
    content = inner
  }
  const tree = { type: "root", children: content }
  walk(tree, (n) => {
    if (n.tagName === "a" && dataAttr(n, "slug") === slug) {
      n.properties.className = [...classesOf(n), "active"]
    }
  })
  root.data = { ...(root.data ?? {}), siteNav: tree }
}

// ---------- bases on pages of a type ----------

function attachBases(root, componentData, pageBases) {
  const fileData = componentData.fileData
  const refs = pageBases[fileData?.frontmatter?.type]
  if (!Array.isArray(refs) || refs.length === 0) return
  const allFiles = componentData.allFiles ?? []
  const placeholders = []
  for (const ref of refs) {
    const [file, view] = String(ref).split("#")
    const base = allFiles.find(
      (f) => f.basesData && (f.slug === file.replace(/\.base$/, "") + ".base" || f.slug?.endsWith("/" + file)),
    )
    if (!base) {
      console.warn(`[site-extras] pageBases: no base "${file}" (for ${fileData.slug})`)
      continue
    }
    const blocks = (fileData.basesBlocks ??= [])
    let index = blocks.indexOf(base.basesData)
    if (index === -1) index = blocks.push(base.basesData) - 1
    const props = { dataQzBasesCodeblock: String(index) }
    if (view) Object.assign(props, { dataQzBasesView: view, dataQzBasesViewExact: "" })
    // a single view is shown without its tab, so give it its name as a heading
    const heading = view ? [el("h2", {}, [{ type: "text", value: view }])] : []
    placeholders.push(el("section", { className: ["page-base"] }, [...heading, el("div", props)]))
  }
  if (placeholders.length > 0) {
    root.children.push(el("div", { className: ["page-bases"] }, placeholders))
  }
}

// Drop attached bases that matched nothing.
function removeEmptyPageBases(root) {
  walk(root, (node) => {
    if (!hasClass(node, "page-bases")) return
    node.children = node.children.filter((section) => {
      let empty = false
      walk(section, (n) => {
        if (hasClass(n, "bases-empty")) empty = true
      })
      return !empty
    })
    return false
  })
}

// ---------- body-cards view ----------

function fillBodyCards(root, slug, componentData) {
  const find = lookup(componentData.allFiles ?? [])
  let cardCount = 0 // a note can appear in several views of a page: number each copy
  walk(root, (view) => {
    if (!hasClass(view, "bases-view") || view.properties.dataViewType !== BODY_CARDS) return
    walk(view, (card) => {
      if (!hasClass(card, "bases-card") || !card.properties.dataSlug) return
      const target = find(String(card.properties.dataSlug))
      if (!target?.htmlAst) return false
      const prefix = `card${++cardCount}-${lastSegment(target.slug)}`
      const text = el(
        "div",
        { className: ["bases-card-text"] },
        target.htmlAst.children.map((c) => (c.type === "element" ? rebase(c, slug, target.slug, prefix) : c)),
      )
      const title = el("h3", { className: ["bases-card-title"] }, [
        el(
          "a",
          {
            href: joinSegments(pathToRoot(slug), target.slug),
            className: ["internal", "internal-link"],
            dataSlug: target.slug,
          },
          [{ type: "text", value: String(target.frontmatter?.title ?? lastSegment(target.slug)) }],
        ),
      ])
      const body = card.children.find((c) => hasClass(c, "bases-card-body")) ?? card
      // replace the built-in file-name link (shown when `order` is empty or has file.name),
      // which sits either in the card body or directly in the card
      for (const n of [card, body]) n.children = n.children.filter((c) => !hasClass(c, "bases-card-link"))
      body.children.unshift(title)
      body.children.push(text)
      return false
    })
    return false
  })
}

// ---------- one footnotes section and one references list per page ----------

const FN_ID = /user-content-fn-(.+)$/ // footnote definition id / ref target, after any scope prefix
const BIB_ID = /bib-(.+)$/ // bibliography entry id / citation target, after any scope prefix

const textOf = (node) =>
  node.type === "text" ? node.value : (node.children ?? []).map(textOf).join("")

// Remove (and return) every node matching `test`, without descending into matches.
function extract(root, test) {
  const found = []
  walk(root, (node) => {
    if (!node.children) return
    node.children = node.children.filter((child) => {
      if (child.type === "element" && test(child)) {
        found.push(child)
        return false
      }
      return true
    })
  })
  return found
}

function collateFootnotes(root) {
  // definitions, by label (first copy wins)
  const definitions = new Map()
  for (const section of extract(root, (n) => n.properties?.dataFootnotes !== undefined && n.tagName === "section")) {
    walk(section, (n) => {
      if (n.tagName !== "li") return
      const label = String(n.properties?.id ?? "").match(FN_ID)?.[1]
      if (label && !definitions.has(label)) definitions.set(label, n)
      return false
    })
  }

  // references, in reading order
  const numbers = new Map() // label → number
  const refCounts = new Map() // label → occurrences so far
  walk(root, (n) => {
    if (n.tagName !== "a" || n.properties?.dataFootnoteRef === undefined) return
    const label = String(n.properties.href ?? "").match(FN_ID)?.[1]
    if (!label || !definitions.has(label)) return
    if (!numbers.has(label)) numbers.set(label, numbers.size + 1)
    const count = (refCounts.get(label) ?? 0) + 1
    refCounts.set(label, count)
    n.properties.href = `#user-content-fn-${label}`
    n.properties.id = `user-content-fnref-${label}${count > 1 ? `-${count}` : ""}`
    n.properties.ariaDescribedBy = "footnote-label"
    n.children = [{ type: "text", value: `[${numbers.get(label)}]` }]
  })
  if (numbers.size === 0) return

  const items = [...numbers.keys()].map((label) => {
    const li = structuredClone(definitions.get(label))
    li.properties.id = `user-content-fn-${label}`
    li.properties.dataFootnoteId = `user-content-fn-${label}`
    walk(li, (n) => {
      if (n.tagName === "a" && n.properties?.dataFootnoteBackref !== undefined) {
        n.properties.href = `#user-content-fnref-${label}`
        n.properties.ariaLabel = `Back to reference ${numbers.get(label)}`
      }
    })
    return li
  })
  root.children.push(
    el("section", { dataFootnotes: true, className: ["footnotes"] }, [
      el("h2", { className: ["sr-only"], id: "footnote-label" }, [{ type: "text", value: "Footnotes" }]),
      el("ol", {}, items),
    ]),
  )
}

function collateReferences(root) {
  const entries = new Map() // citation key → entry
  for (const list of extract(root, (n) => hasClass(n, "csl-bib-body"))) {
    walk(list, (n) => {
      if (!hasClass(n, "csl-entry")) return
      const key = String(n.properties?.id ?? "").match(BIB_ID)?.[1]
      if (key && !entries.has(key)) entries.set(key, n)
      return false
    })
  }
  if (entries.size === 0) return
  walk(root, (n) => {
    if (n.tagName !== "a") return
    const key = String(n.properties?.href ?? "").match(/^#.*?bib-(.+)$/)?.[1]
    if (key && entries.has(key)) n.properties.href = `#bib-${key}`
  })
  const sorted = [...entries.entries()]
    .map(([key, entry]) => {
      const copy = structuredClone(entry)
      copy.properties.id = `bib-${key}`
      return copy
    })
    .sort((a, b) => textOf(a).localeCompare(textOf(b)))
  root.children.push(el("div", { id: "refs", className: ["references", "csl-bib-body"] }, sorted))
}

// ---------- data attributes on transclusions ----------

function markTranscludes(root, componentData, fields) {
  if (fields.length === 0) return
  const find = lookup(componentData.allFiles ?? [])
  walk(root, (node) => {
    if (!hasClass(node, "transclude")) return
    const url = node.properties.dataUrl
    const target = url ? find(String(url).split("#")[0]) : undefined
    for (const field of fields) {
      const value = target?.frontmatter?.[field]
      if (value != null && typeof value !== "object") node.properties[`data-${field}`] = String(value)
    }
  })
}

// ---------- plugin ----------

export default function SiteExtras(userOpts = {}) {
  const opts = {
    linkTitles: true,
    pageBases: {},
    navNote: undefined,
    collateNotes: true,
    transcludeDataFields: ["type"],
    ...userOpts,
  }

  viewRegistry().register({
    id: BODY_CARDS,
    name: "Cards with text",
    icon: "layout-grid",
    // Render as the built-in cards view; fillBodyCards adds the text afterwards.
    render: (props) => viewRegistry().get("cards").render(props),
    get css() {
      return viewRegistry().get("cards")?.css
    },
  })

  return {
    name: "SiteExtras",
    renderTransforms() {
      return {
        before: [
          (root, _slug, componentData) => {
            if (opts.linkTitles) titleLinks(componentData.allFiles ?? [])
            attachBases(root, componentData, opts.pageBases ?? {})
            if (opts.navNote) insertNav(root, componentData, opts.navNote)
          },
        ],
        after: [
          (root, slug, componentData) => {
            if (opts.linkTitles) titleBodyLinks(root, componentData)
            if (opts.navNote) extractNav(root, slug, componentData, opts.navNote)
            removeEmptyPageBases(root)
            fillBodyCards(root, slug, componentData)
            markTranscludes(root, componentData, opts.transcludeDataFields ?? [])
            if (opts.collateNotes) {
              collateFootnotes(root)
              collateReferences(root)
            }
          },
        ],
      }
    },
  }
}

export { SiteExtras }

export { SiteNav } from "./components/index.js"
