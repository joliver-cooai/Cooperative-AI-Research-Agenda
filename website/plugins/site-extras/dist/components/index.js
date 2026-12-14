// SiteNav: renders the navigation note that the site-extras transformer (option `navNote`)
// prepared for this page (see ../index.js). Content-agnostic: it only draws what the note says.
import { h } from "preact"
import { toHtml } from "hast-util-to-html"

export function SiteNav() {
  const Component = ({ tree, displayClass }) => {
    const nav = tree?.data?.siteNav
    if (!nav) return null
    return h("nav", {
      class: ["site-nav", displayClass].filter(Boolean).join(" "),
      dangerouslySetInnerHTML: { __html: toHtml(nav) },
    })
  }
  Component.css = `
.site-nav ul { list-style: none; padding-left: 0; margin: 0; }
.site-nav ul ul, .site-nav .bases-list { padding-left: 1rem; }
.site-nav li { margin: 0.35rem 0; }
.site-nav a { color: var(--dark); }
.site-nav a.active { color: var(--secondary); font-weight: 600; }
.site-nav .bases-view-meta, .site-nav .transclude-src { display: none; }
`
  return Component
}

export default SiteNav
