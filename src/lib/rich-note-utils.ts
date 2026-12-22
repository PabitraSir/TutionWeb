import katex from "katex";
import DOMPurify from "dompurify";

export type StemTab = "math" | "physics" | "chemistry";

export interface FormulaPreset {
  label: string;
  latex: string;
}

export const STEM_PRESETS: Record<
  StemTab,
  {
    title: string;
    symbols: { label: string; insert: string; title: string }[];
    equations: FormulaPreset[];
  }
> = {
  math: {
    title: "Mathematics",
    symbols: [
      { label: "±", insert: "±", title: "Plus-Minus" },
      { label: "×", insert: "×", title: "Multiply" },
      { label: "÷", insert: "÷", title: "Divide" },
      { label: "≠", insert: "≠", title: "Not Equal" },
      { label: "≈", insert: "≈", title: "Approximately" },
      { label: "≤", insert: "≤", title: "Less or Equal" },
      { label: "≥", insert: "≥", title: "Greater or Equal" },
      { label: "√", insert: "√", title: "Square Root" },
      { label: "∛", insert: "∛", title: "Cube Root" },
      { label: "π", insert: "π", title: "Pi" },
      { label: "θ", insert: "θ", title: "Theta" },
      { label: "α", insert: "α", title: "Alpha" },
      { label: "β", insert: "β", title: "Beta" },
      { label: "γ", insert: "γ", title: "Gamma" },
      { label: "Δ", insert: "Δ", title: "Delta" },
      { label: "Σ", insert: "Σ", title: "Summation" },
      { label: "∫", insert: "∫", title: "Integral" },
      { label: "∞", insert: "∞", title: "Infinity" },
      { label: "∠", insert: "∠", title: "Angle" },
      { label: "△", insert: "△", title: "Triangle" },
      { label: "⊥", insert: "⊥", title: "Perpendicular" },
      { label: "∥", insert: "∥", title: "Parallel" },
      { label: "°", insert: "°", title: "Degree" },
      { label: "∈", insert: "∈", title: "Belongs to" },
      { label: "∪", insert: "∪", title: "Union" },
      { label: "∩", insert: "∩", title: "Intersection" },
      { label: "∴", insert: "∴", title: "Therefore" },
      { label: "∵", insert: "∵", title: "Because" },
      { label: "⇒", insert: "⇒", title: "Implies" },
    ],
    equations: [
      { label: "Fraction (a/b)", latex: "\\frac{a}{b}" },
      {
        label: "Quadratic Formula",
        latex: "x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}",
      },
      { label: "Pythagoras Theorem", latex: "a^2 + b^2 = c^2" },
      { label: "(a + b)²", latex: "(a + b)^2 = a^2 + 2ab + b^2" },
      { label: "Square Root", latex: "\\sqrt{x^2 + y^2}" },
      { label: "Sin² + Cos²", latex: "\\sin^2\\theta + \\cos^2\\theta = 1" },
      { label: "Definite Integral", latex: "\\int_{a}^{b} f(x)\\,dx" },
      { label: "Summation", latex: "\\sum_{i=1}^{n} x_i" },
      { label: "Limit", latex: "\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1" },
    ],
  },
  physics: {
    title: "Physics",
    symbols: [
      { label: "Ω", insert: "Ω", title: "Ohm" },
      { label: "μ", insert: "μ", title: "Micro / Mu" },
      { label: "ε₀", insert: "ε₀", title: "Permittivity" },
      { label: "λ", insert: "λ", title: "Wavelength" },
      { label: "ν", insert: "ν", title: "Frequency" },
      { label: "ω", insert: "ω", title: "Angular Velocity" },
      { label: "ρ", insert: "ρ", title: "Density / Resistivity" },
      { label: "τ", insert: "τ", title: "Torque" },
      { label: "Φ", insert: "Φ", title: "Flux" },
      { label: "Δ", insert: "Δ", title: "Change (Delta)" },
      { label: "Å", insert: "Å", title: "Angstrom" },
      { label: "ℏ", insert: "ℏ", title: "Reduced Planck" },
      { label: "°C", insert: "°C", title: "Degree Celsius" },
      { label: "m/s²", insert: "m/s²", title: "Acceleration unit" },
      { label: "kg·m/s", insert: "kg·m/s", title: "Momentum unit" },
      { label: "×10⁻³", insert: "×10⁻³", title: "Scientific notation" },
      { label: "F⃗", insert: "F⃗", title: "Force Vector" },
      { label: "v⃗", insert: "v⃗", title: "Velocity Vector" },
      { label: "a⃗", insert: "a⃗", title: "Acceleration Vector" },
    ],
    equations: [
      { label: "Force (F = ma)", latex: "\\vec{F} = m\\vec{a}" },
      { label: "1st Eq. of Motion", latex: "v = u + at" },
      {
        label: "2nd Eq. of Motion",
        latex: "s = ut + \\frac{1}{2}at^2",
      },
      { label: "3rd Eq. of Motion", latex: "v^2 = u^2 + 2as" },
      { label: "Kinetic Energy", latex: "KE = \\frac{1}{2}mv^2" },
      { label: "Einstein (E = mc²)", latex: "E = mc^2" },
      { label: "Ohm's Law", latex: "V = I \\cdot R" },
      {
        label: "Mirror / Lens",
        latex: "\\frac{1}{f} = \\frac{1}{v} - \\frac{1}{u}",
      },
      {
        label: "Gravitation",
        latex: "F = G\\frac{m_1 m_2}{r^2}",
      },
    ],
  },
  chemistry: {
    title: "Chemistry",
    symbols: [
      { label: "→", insert: "→", title: "Yields / Forward reaction" },
      { label: "⇌", insert: "⇌", title: "Reversible equilibrium" },
      { label: "↑", insert: "↑", title: "Gas evolved" },
      { label: "↓", insert: "↓", title: "Precipitate formed" },
      { label: "Δ", insert: "Δ", title: "Heat" },
      { label: "(s)", insert: "(s)", title: "Solid state" },
      { label: "(l)", insert: "(l)", title: "Liquid state" },
      { label: "(g)", insert: "(g)", title: "Gas state" },
      { label: "(aq)", insert: "(aq)", title: "Aqueous solution" },
      { label: "H₂O", insert: "H₂O", title: "Water" },
      { label: "CO₂", insert: "CO₂", title: "Carbon Dioxide" },
      { label: "H₂SO₄", insert: "H₂SO₄", title: "Sulfuric Acid" },
      { label: "HNO₃", insert: "HNO₃", title: "Nitric Acid" },
      { label: "SO₄²⁻", insert: "SO₄²⁻", title: "Sulfate ion" },
      { label: "NO₃⁻", insert: "NO₃⁻", title: "Nitrate ion" },
      { label: "NH₄⁺", insert: "NH₄⁺", title: "Ammonium ion" },
      { label: "OH⁻", insert: "OH⁻", title: "Hydroxide ion" },
      { label: "H₃O⁺", insert: "H₃O⁺", title: "Hydronium ion" },
      { label: "e⁻", insert: "e⁻", title: "Electron" },
      { label: "°C", insert: "°C", title: "Celsius" },
    ],
    equations: [
      {
        label: "Water Formation",
        latex: "2\\text{H}_2(g) + \\text{O}_2(g) \\rightarrow 2\\text{H}_2\\text{O}(l)",
      },
      {
        label: "Heat Decomposition",
        latex:
          "\\text{CaCO}_3(s) \\xrightarrow{\\Delta} \\text{CaO}(s) + \\text{CO}_2(g)\\uparrow",
      },
      {
        label: "Haber Equilibrium",
        latex:
          "\\text{N}_2(g) + 3\\text{H}_2(g) \\rightleftharpoons 2\\text{NH}_3(g)",
      },
      {
        label: "Neutralization",
        latex: "\\text{HCl} + \\text{NaOH} \\rightarrow \\text{NaCl} + \\text{H}_2\\text{O}",
      },
      {
        label: "Ideal Gas Law",
        latex: "PV = nRT",
      },
      {
        label: "pH Formula",
        latex: "\\text{pH} = -\\log_{10}[\\text{H}^+]",
      },
      {
        label: "Molarity",
        latex: "M = \\frac{n}{V\\text{ (L)}}",
      },
    ],
  },
};

export const FORMULA_SNIPPETS: { label: string; insert: string }[] = [
  { label: "a/b", insert: "\\frac{a}{b}" },
  { label: "xⁿ", insert: "x^{n}" },
  { label: "xₙ", insert: "x_{n}" },
  { label: "√x", insert: "\\sqrt{x}" },
  { label: "ⁿ√x", insert: "\\sqrt[n]{x}" },
  { label: "∫", insert: "\\int_{a}^{b} " },
  { label: "Σ", insert: "\\sum_{i=1}^{n} " },
  { label: "lim", insert: "\\lim_{x \\to 0} " },
  { label: "vec", insert: "\\vec{F}" },
  { label: "→", insert: "\\rightarrow " },
  { label: "⇌", insert: "\\rightleftharpoons " },
  { label: "Δ→", insert: "\\xrightarrow{\\Delta} " },
  { label: "text", insert: "\\text{H}_2\\text{O}" },
];

export function renderLatexToHtml(latex: string, displayMode = false): string {
  try {
    return katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      strict: false,
      output: "htmlAndMathml",
    });
  } catch {
    return latex;
  }
}

const ALLOWED_TAGS = [
  "p",
  "br",
  "b",
  "strong",
  "i",
  "em",
  "u",
  "s",
  "strike",
  "del",
  "sub",
  "sup",
  "h1",
  "h2",
  "h3",
  "h4",
  "ul",
  "ol",
  "li",
  "blockquote",
  "pre",
  "code",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "span",
  "div",
  "hr",
];

const ALLOWED_ATTR = ["style", "class", "data-latex", "data-display", "contenteditable"];

function normalizeWordAndDocSpans(root: HTMLElement) {
  // Remove Word XML / comment nodes
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_COMMENT);
  const comments: Comment[] = [];
  let c = walker.nextNode();
  while (c) {
    comments.push(c as Comment);
    c = walker.nextNode();
  }
  comments.forEach((node) => node.parentNode?.removeChild(node));

  // Normalize inline styles from MS Word / Google Docs into semantic tags & clean styles
  const elements = Array.from(root.querySelectorAll<HTMLElement>("*"));
  for (const el of elements) {
    const tag = el.tagName.toLowerCase();
    if (tag === "font") {
      const span = document.createElement("span");
      if (el.getAttribute("color")) {
        span.style.color = el.getAttribute("color") || "";
      }
      span.innerHTML = el.innerHTML;
      el.replaceWith(span);
      continue;
    }

    const st = el.style;
    const isBold =
      st.fontWeight === "bold" ||
      st.fontWeight === "700" ||
      Number(st.fontWeight) >= 600;
    const isItalic = st.fontStyle === "italic";
    const isUnderline = (st.textDecoration || st.textDecorationLine || "").includes(
      "underline"
    );
    const isSuper = st.verticalAlign === "super";
    const isSub = st.verticalAlign === "sub";

    const keptColor =
      st.color && st.color !== "windowtext" && st.color !== "inherit"
        ? st.color
        : "";
    const keptBg =
      st.backgroundColor &&
      st.backgroundColor !== "transparent" &&
      st.backgroundColor !== "rgba(0, 0, 0, 0)"
        ? st.backgroundColor
        : "";
    const keptAlign =
      st.textAlign && ["left", "center", "right", "justify"].includes(st.textAlign)
        ? st.textAlign
        : "";

    el.removeAttribute("style");
    el.removeAttribute("class");
    el.removeAttribute("id");

    if (keptColor) el.style.color = keptColor;
    if (keptBg) el.style.backgroundColor = keptBg;
    if (keptAlign) el.style.textAlign = keptAlign;

    // Wrap semantic formatting for inline spans copied from Docs/Word
    if (tag === "span" && (isBold || isItalic || isUnderline || isSuper || isSub)) {
      let inner = el.innerHTML;
      if (isSub) inner = `<sub>${inner}</sub>`;
      if (isSuper) inner = `<sup>${inner}</sup>`;
      if (isUnderline) inner = `<u>${inner}</u>`;
      if (isItalic) inner = `<i>${inner}</i>`;
      if (isBold) inner = `<b>${inner}</b>`;
      el.innerHTML = inner;
    }
  }
}

/**
 * Sanitizes pasted HTML from MS Word, Google Docs, ChatGPT, or websites,
 * keeping formatting (bold, italic, underline, lists, sub/sup, tables, colors)
 * while stripping unsafe scripts and Word junk styles.
 */
export function cleanPastedHtml(rawHtml: string): string {
  if (typeof window === "undefined") return rawHtml;

  const doc = new DOMParser().parseFromString(rawHtml, "text/html");
  normalizeWordAndDocSpans(doc.body);

  return DOMPurify.sanitize(doc.body.innerHTML, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
  });
}

function escapeHtml(str: string): string {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

/**
 * Converts plain text (optionally with Markdown like **bold**, *italic*, ### heading,
 * bullet lists) into clean HTML while leaving $...$ / $$...$$ formulas intact.
 */
export function convertPlainOrMarkdownToHtml(plain: string): string {
  const lines = plain.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  let inUl = false;

  const closeList = () => {
    if (inUl) {
      out.push("</ul>");
      inUl = false;
    }
  };

  const inlineFormat = (line: string) => {
    let html = escapeHtml(line);
    html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    html = html.replace(/(^|[^*])\*([^*]+?)\*(?!\*)/g, "$1<em>$2</em>");
    html = html.replace(/`([^`]+?)`/g, "<code>$1</code>");
    return html;
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      closeList();
      out.push("<p><br></p>");
      continue;
    }
    if (trimmed.startsWith("### ")) {
      closeList();
      out.push(`<h3>${inlineFormat(trimmed.slice(4))}</h3>`);
      continue;
    }
    if (trimmed.startsWith("## ")) {
      closeList();
      out.push(`<h2>${inlineFormat(trimmed.slice(3))}</h2>`);
      continue;
    }
    if (trimmed.startsWith("# ")) {
      closeList();
      out.push(`<h1>${inlineFormat(trimmed.slice(2))}</h1>`);
      continue;
    }
    if (/^[-*•]\s+/.test(trimmed)) {
      if (!inUl) {
        out.push("<ul>");
        inUl = true;
      }
      out.push(`<li>${inlineFormat(trimmed.replace(/^[-*•]\s+/, ""))}</li>`);
      continue;
    }
    closeList();
    out.push(`<p>${inlineFormat(rawLine)}</p>`);
  }
  closeList();
  return out.join("");
}

/**
 * Replaces `$...$` and `$$...$$` math delimiters inside text nodes with
 * KaTeX-rendered HTML while avoiding plain currency values like `$50`.
 */
function replaceInlineLatexInElement(root: HTMLElement) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  let node = walker.nextNode();
  while (node) {
    const parentEl = node.parentElement;
    if (
      parentEl &&
      !parentEl.closest(".katex, [data-latex], code, pre")
    ) {
      textNodes.push(node as Text);
    }
    node = walker.nextNode();
  }

  const latexRegex = /\$\$([\s\S]+?)\$\$|\$([^\s$][^$\n]*?[^\s$]|[^\s$\d])\$/g;

  for (const textNode of textNodes) {
    const val = textNode.nodeValue || "";
    if (!val.includes("$")) continue;

    latexRegex.lastIndex = 0;
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    const frag = document.createDocumentFragment();
    let matched = false;

    while ((match = latexRegex.exec(val)) !== null) {
      const blockTex = match[1];
      const inlineTex = match[2];
      const tex = (blockTex ?? inlineTex ?? "").trim();

      // Skip plain numbers like $50
      if (!tex || /^\d+([.,]\d+)?$/.test(tex)) continue;

      matched = true;
      if (match.index > lastIndex) {
        frag.appendChild(
          document.createTextNode(val.slice(lastIndex, match.index))
        );
      }

      const wrapper = document.createElement(blockTex ? "div" : "span");
      wrapper.className = blockTex
        ? "katex-block-render my-2 overflow-x-auto text-center"
        : "katex-inline-render";
      wrapper.innerHTML = renderLatexToHtml(tex, Boolean(blockTex));
      frag.appendChild(wrapper);

      lastIndex = match.index + match[0].length;
    }

    if (matched) {
      if (lastIndex < val.length) {
        frag.appendChild(document.createTextNode(val.slice(lastIndex)));
      }
      textNode.parentNode?.replaceChild(frag, textNode);
    }
  }
}

/**
 * Formats stored note HTML (or legacy plain text) for safe display with KaTeX math.
 */
export function formatNoteHtmlForDisplay(content: string): string {
  if (!content) return "";
  if (typeof window === "undefined") return "";

  const looksLikeHtml = /<\/?[a-z][\s\S]*>/i.test(content);
  const initialHtml = looksLikeHtml
    ? content
    : convertPlainOrMarkdownToHtml(content);

  const sanitized = DOMPurify.sanitize(initialHtml, {
    ALLOWED_TAGS,
    ALLOWED_ATTR: ["style", "class", "data-latex", "data-display"],
  });

  const doc = new DOMParser().parseFromString(sanitized, "text/html");

  // Re-render saved formula chips with fresh KaTeX markup
  const chips = Array.from(
    doc.body.querySelectorAll<HTMLElement>("[data-latex]")
  );
  for (const chip of chips) {
    const tex = chip.getAttribute("data-latex") || "";
    const isDisplay = chip.getAttribute("data-display") === "true";
    chip.removeAttribute("contenteditable");
    chip.className = isDisplay
      ? "katex-block-render my-2 overflow-x-auto text-center"
      : "katex-inline-render mx-0.5 inline-block align-middle";
    chip.innerHTML = renderLatexToHtml(tex, isDisplay);
  }

  // Render any raw $...$ or $$...$$ LaTeX pasted/typed as text
  replaceInlineLatexInElement(doc.body);

  return doc.body.innerHTML;
}
