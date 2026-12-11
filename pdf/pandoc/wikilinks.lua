-- Wikilinks, block IDs and figure references -> LaTeX.
-- Lookup tables come from the metadata written by assemble.py.
local labels, titles, types = {}, {}, {}

local function slug(s)  -- must match slug() in assemble.py
  return (s:lower():gsub("[^%w%-_ ]", ""):gsub(" ", "-"))
end

local function basename(p)
  p = p:match("([^/]+)$") or p
  return (p:gsub("%.md$", ""))
end

local function load(map, dest)
  if map then
    for k, v in pairs(map) do dest[k] = pandoc.utils.stringify(v) end
  end
end

local function Meta(m)
  load(m.wikilink_labels, labels)
  load(m.wikilink_titles, titles)
  load(m.wikilink_types, types)
  m.wikilink_labels, m.wikilink_titles, m.wikilink_types = nil, nil, nil
  return m
end

local function Link(el)
  if not (el.title == "wikilink" or el.classes:includes("wikilink")) then return nil end
  local page, frag = el.target:match("^([^#]*)#?(.*)$")
  page = basename(page)
  if not labels[page] then return el.content end          -- not in the PDF: text only
  if types[page] == "figure" then
    return pandoc.RawInline("latex", "Figure~\\ref{" .. labels[page] .. "}")
  end
  local label, default
  if frag:sub(1, 1) == "^" then
    label, default = frag:sub(2), titles[page]
  elseif frag ~= "" then
    label, default = page .. "--" .. slug(frag), frag
  else
    label, default = labels[page], titles[page]
  end
  local content = el.content
  if pandoc.utils.stringify(content) == el.target then    -- no |alias given
    content = pandoc.Inlines(default)
  end
  local out = pandoc.Inlines{pandoc.RawInline("latex", "\\notelink{" .. label .. "}{")}
  out:extend(content)
  out:insert(pandoc.RawInline("latex", "}"))
  return out
end

local function block_id(el)
  local c = el.content
  local function trim()
    while #c > 0 and (c[#c].t == "Space" or c[#c].t == "SoftBreak"
                      or c[#c].t == "LineBreak") do
      c:remove(#c)
    end
  end
  trim()
  local last = c[#c]
  if not last or last.t ~= "Str" then return nil end
  local pre, id = last.text:match("^(.-)%^([%w_%-]+)$")
  if not id then return nil end
  if pre == "" then
    c:remove(#c)
    trim()
  else
    last.text = pre
  end
  c:insert(1, pandoc.RawInline("latex", "\\phantomsection\\label{" .. id .. "}"))
  return el
end

return {
  { Meta = Meta },
  { Link = Link, Para = block_id, Plain = block_id },
}