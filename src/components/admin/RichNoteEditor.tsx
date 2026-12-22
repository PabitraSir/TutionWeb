"use client";

import { useEffect, useRef, useState } from "react";
import "katex/dist/katex.min.css";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Superscript,
  Subscript,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Quote,
  Table as TableIcon,
  RemoveFormatting,
  Undo2,
  Redo2,
  Sigma,
  Atom,
  FlaskConical,
  Calculator,
  X,
  Plus,
  Highlighter,
  Palette,
} from "lucide-react";
import {
  STEM_PRESETS,
  FORMULA_SNIPPETS,
  cleanPastedHtml,
  convertPlainOrMarkdownToHtml,
  renderLatexToHtml,
  type StemTab,
} from "@/lib/rich-note-utils";

interface RichNoteEditorProps {
  value: string;
  onChange: (html: string) => void;
  selectedSubjects?: string[];
  placeholder?: string;
  minHeightClass?: string;
}

const TEXT_COLORS = [
  { label: "Default", value: "#1e293b" },
  { label: "Indigo", value: "#4338ca" },
  { label: "Red", value: "#dc2626" },
  { label: "Emerald", value: "#059669" },
  { label: "Amber", value: "#d97706" },
  { label: "Blue", value: "#2563eb" },
];

const HIGHLIGHT_COLORS = [
  { label: "None", value: "transparent" },
  { label: "Yellow", value: "#fef08a" },
  { label: "Green", value: "#bbf7d0" },
  { label: "Sky", value: "#bae6fd" },
  { label: "Rose", value: "#fecdd3" },
];

export function RichNoteEditor({
  value,
  onChange,
  selectedSubjects = [],
  placeholder = "Type or paste formatted notes here (Ctrl+B Bold, Ctrl+I Italic, Ctrl+U Underline, Ctrl+. Superscript, Ctrl+, Subscript)...",
  minHeightClass = "min-h-[220px]",
}: RichNoteEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const lastEmittedRef = useRef<string>(value);

  const [manualStemTab, setManualStemTab] = useState<StemTab | null>(null);
  const [showColorMenu, setShowColorMenu] = useState(false);
  const [showHighlightMenu, setShowHighlightMenu] = useState(false);
  const [showStemBar, setShowStemBar] = useState(true);

  const joinedSubjects = selectedSubjects.join(" ").toLowerCase();
  const inferredStemTab: StemTab = joinedSubjects.includes("chemistry")
    ? "chemistry"
    : joinedSubjects.includes("physics")
    ? "physics"
    : "math";
  const stemTab = manualStemTab ?? inferredStemTab;

  // Visual Formula / Equation Modal state
  const [eqModalOpen, setEqModalOpen] = useState(false);
  const [eqLatex, setEqLatex] = useState("\\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}");
  const [eqDisplayMode, setEqDisplayMode] = useState(false);
  const editingChipRef = useRef<HTMLElement | null>(null);

  // Sync external reset (e.g. after publishing a note)
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (value !== lastEmittedRef.current) {
      el.innerHTML = value || "";
      lastEmittedRef.current = value;
    }
  }, [value]);

  const emitChange = () => {
    const el = editorRef.current;
    if (!el) return;
    const plain = (el.textContent || "").trim();
    const hasFormula = Boolean(el.querySelector("[data-latex]"));
    const nextHtml = !plain && !hasFormula ? "" : el.innerHTML;
    lastEmittedRef.current = nextHtml;
    onChange(nextHtml);
  };

  const saveSelection = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !editorRef.current) return;
    const range = sel.getRangeAt(0);
    if (editorRef.current.contains(range.commonAncestorContainer)) {
      savedRangeRef.current = range.cloneRange();
    }
  };

  const restoreSelection = () => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    if (!sel) return;
    if (savedRangeRef.current && el.contains(savedRangeRef.current.commonAncestorContainer)) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
  };

  const execCmd = (command: string, arg?: string) => {
    restoreSelection();
    document.execCommand(command, false, arg);
    saveSelection();
    emitChange();
  };

  const insertHtmlAtCursor = (html: string) => {
    restoreSelection();
    document.execCommand("insertHTML", false, html);
    saveSelection();
    emitChange();
  };

  const insertPlainToken = (token: string) => {
    restoreSelection();
    document.execCommand("insertText", false, token);
    saveSelection();
    emitChange();
  };

  const insertFormulaChip = (latex: string, displayMode: boolean) => {
    const cleanTex = latex.trim();
    if (!cleanTex) return;

    const rendered = renderLatexToHtml(cleanTex, displayMode);
    if (editingChipRef.current && editorRef.current?.contains(editingChipRef.current)) {
      const chip = editingChipRef.current;
      chip.setAttribute("data-latex", cleanTex);
      chip.setAttribute("data-display", displayMode ? "true" : "false");
      chip.innerHTML = rendered;
      editingChipRef.current = null;
      emitChange();
      return;
    }

    const escapedAttr = cleanTex
      .replaceAll("&", "&amp;")
      .replaceAll('"', "&quot;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");

    const chipHtml = `<span contenteditable="false" data-latex="${escapedAttr}" data-display="${
      displayMode ? "true" : "false"
    }" title="Click to edit equation">${rendered}</span>&nbsp;`;

    insertHtmlAtCursor(chipHtml);
  };

  const handleOpenEquationModal = (presetLatex?: string) => {
    saveSelection();
    editingChipRef.current = null;
    setEqLatex(presetLatex || "x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}");
    setEqDisplayMode(false);
    setEqModalOpen(true);
  };

  const handleEditorClick = (e: React.MouseEvent<HTMLDivElement>) => {
    saveSelection();
    const target = e.target as HTMLElement | null;
    const chip = target?.closest("[data-latex]") as HTMLElement | null;
    if (chip && editorRef.current?.contains(chip)) {
      editingChipRef.current = chip;
      setEqLatex(chip.getAttribute("data-latex") || "");
      setEqDisplayMode(chip.getAttribute("data-display") === "true");
      setEqModalOpen(true);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const mod = e.ctrlKey || e.metaKey;
    if (!mod) return;

    const key = e.key.toLowerCase();
    if (key === "b") {
      e.preventDefault();
      execCmd("bold");
    } else if (key === "i") {
      e.preventDefault();
      execCmd("italic");
    } else if (key === "u") {
      e.preventDefault();
      execCmd("underline");
    } else if (e.key === "." || (e.shiftKey && e.key === "+")) {
      e.preventDefault();
      execCmd("superscript");
    } else if (e.key === "," || e.key === "=") {
      e.preventDefault();
      execCmd("subscript");
    } else if (e.shiftKey && key === "s") {
      e.preventDefault();
      execCmd("strikeThrough");
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    const html = e.clipboardData.getData("text/html");
    const text = e.clipboardData.getData("text/plain");

    if (html) {
      e.preventDefault();
      const cleaned = cleanPastedHtml(html);
      insertHtmlAtCursor(cleaned);
      return;
    }

    if (text) {
      e.preventDefault();
      const formatted = convertPlainOrMarkdownToHtml(text);
      insertHtmlAtCursor(formatted);
    }
  };

  const insertTable = () => {
    insertHtmlAtCursor(
      `<table><thead><tr><th>Term / Symbol</th><th>Formula / Meaning</th><th>Unit / Example</th></tr></thead><tbody><tr><td><br></td><td><br></td><td><br></td></tr><tr><td><br></td><td><br></td><td><br></td></tr></tbody></table><p><br></p>`
    );
  };

  const activeStem = STEM_PRESETS[stemTab];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
      {/* Row 1: MS Word Style Formatting Bar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 px-2.5 py-2">
        {/* Heading Selector */}
        <select
          aria-label="Text style"
          defaultValue="p"
          onMouseDown={saveSelection}
          onChange={(e) => {
            execCmd("formatBlock", e.target.value);
            e.target.value = "p";
          }}
          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-slate-700 outline-none hover:border-indigo-300"
        >
          <option value="p">Normal</option>
          <option value="h1">Heading 1</option>
          <option value="h2">Heading 2</option>
          <option value="h3">Heading 3</option>
        </select>

        <div className="mx-0.5 h-5 w-px bg-slate-200" />

        <ToolBtn title="Bold (Ctrl+B)" onClick={() => execCmd("bold")}>
          <Bold className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn title="Italic (Ctrl+I)" onClick={() => execCmd("italic")}>
          <Italic className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn title="Underline (Ctrl+U)" onClick={() => execCmd("underline")}>
          <Underline className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Strikethrough (Ctrl+Shift+S)"
          onClick={() => execCmd("strikeThrough")}
        >
          <Strikethrough className="h-4 w-4" />
        </ToolBtn>

        <div className="mx-0.5 h-5 w-px bg-slate-200" />

        <ToolBtn
          title="Superscript — Powers like x², m/s² (Ctrl+.)"
          onClick={() => execCmd("superscript")}
        >
          <Superscript className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Subscript — Chemistry like H₂O, CO₂ (Ctrl+,)"
          onClick={() => execCmd("subscript")}
        >
          <Subscript className="h-4 w-4" />
        </ToolBtn>

        <div className="mx-0.5 h-5 w-px bg-slate-200" />

        {/* Text Color */}
        <div className="relative">
          <ToolBtn
            title="Text Color"
            onClick={() => {
              saveSelection();
              setShowHighlightMenu(false);
              setShowColorMenu((v) => !v);
            }}
          >
            <Palette className="h-4 w-4" />
          </ToolBtn>
          {showColorMenu && (
            <div className="absolute left-0 top-full z-20 mt-1 flex gap-1.5 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
              {TEXT_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  title={c.label}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    execCmd("foreColor", c.value);
                    setShowColorMenu(false);
                  }}
                  className="h-5 w-5 rounded-full border border-slate-300"
                  style={{ backgroundColor: c.value }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Highlight Color */}
        <div className="relative">
          <ToolBtn
            title="Highlight Color"
            onClick={() => {
              saveSelection();
              setShowColorMenu(false);
              setShowHighlightMenu((v) => !v);
            }}
          >
            <Highlighter className="h-4 w-4" />
          </ToolBtn>
          {showHighlightMenu && (
            <div className="absolute left-0 top-full z-20 mt-1 flex gap-1.5 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
              {HIGHLIGHT_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  title={c.label}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    execCmd("hiliteColor", c.value);
                    setShowHighlightMenu(false);
                  }}
                  className="h-5 w-5 rounded-full border border-slate-300"
                  style={{
                    backgroundColor:
                      c.value === "transparent" ? "#ffffff" : c.value,
                  }}
                />
              ))}
            </div>
          )}
        </div>

        <div className="mx-0.5 h-5 w-px bg-slate-200" />

        <ToolBtn title="Align Left" onClick={() => execCmd("justifyLeft")}>
          <AlignLeft className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn title="Align Center" onClick={() => execCmd("justifyCenter")}>
          <AlignCenter className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn title="Align Right" onClick={() => execCmd("justifyRight")}>
          <AlignRight className="h-4 w-4" />
        </ToolBtn>

        <div className="mx-0.5 h-5 w-px bg-slate-200" />

        <ToolBtn
          title="Bullet List"
          onClick={() => execCmd("insertUnorderedList")}
        >
          <List className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Numbered List"
          onClick={() => execCmd("insertOrderedList")}
        >
          <ListOrdered className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Formula / Highlight Box"
          onClick={() => execCmd("formatBlock", "blockquote")}
        >
          <Quote className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn title="Insert Table (3×3)" onClick={insertTable}>
          <TableIcon className="h-4 w-4" />
        </ToolBtn>

        <div className="mx-0.5 h-5 w-px bg-slate-200" />

        <ToolBtn title="Undo (Ctrl+Z)" onClick={() => execCmd("undo")}>
          <Undo2 className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn title="Redo (Ctrl+Y)" onClick={() => execCmd("redo")}>
          <Redo2 className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          title="Clear Formatting"
          onClick={() => execCmd("removeFormat")}
        >
          <RemoveFormatting className="h-4 w-4" />
        </ToolBtn>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            setShowStemBar((v) => !v);
          }}
          className={`ml-auto inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold transition-colors ${
            showStemBar
              ? "bg-indigo-600 text-white"
              : "border border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50"
          }`}
        >
          <Sigma className="h-3.5 w-3.5" />
          Math / Physics / Chem
        </button>
      </div>

      {/* Row 2: Subject-wise Math / Physics / Chemistry Formula & Symbol Bar */}
      {showStemBar && (
        <div className="border-b border-indigo-100 bg-indigo-50/50 px-3 py-2 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 rounded-xl bg-white p-1 border border-indigo-100">
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setManualStemTab("math");
                }}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                  stemTab === "math"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Calculator className="h-3.5 w-3.5" />
                Math
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setManualStemTab("physics");
                }}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                  stemTab === "physics"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Atom className="h-3.5 w-3.5" />
                Physics
              </button>
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setManualStemTab("chemistry");
                }}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                  stemTab === "chemistry"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <FlaskConical className="h-3.5 w-3.5" />
                Chemistry
              </button>
            </div>

            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                handleOpenEquationModal();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-extrabold text-slate-900 shadow-xs hover:bg-amber-300 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              Insert Equation / Formula
            </button>
          </div>

          {/* Quick Symbols */}
          <div className="flex flex-wrap items-center gap-1">
            {activeStem.symbols.map((sym) => (
              <button
                key={sym.label}
                type="button"
                title={sym.title}
                onMouseDown={(e) => {
                  e.preventDefault();
                  insertPlainToken(sym.insert);
                }}
                className="rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-xs font-bold text-slate-800 hover:border-indigo-400 hover:bg-indigo-50 transition-colors"
              >
                {sym.label}
              </button>
            ))}
          </div>

          {/* One-Click Subject Formulas */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 mr-1">
              Quick Formulas:
            </span>
            {activeStem.equations.map((eq) => (
              <button
                key={eq.label}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  saveSelection();
                  insertFormulaChip(eq.latex, false);
                }}
                className="rounded-lg border border-indigo-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-indigo-800 hover:bg-indigo-600 hover:text-white transition-colors"
              >
                {eq.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MS Word Editable Canvas */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={emitChange}
        onBlur={saveSelection}
        onKeyUp={saveSelection}
        onKeyDown={handleKeyDown}
        onClick={handleEditorClick}
        onPaste={handlePaste}
        className={`rich-note-content rich-note-editor ${minHeightClass} max-h-[520px] overflow-y-auto p-4 text-sm sm:text-base outline-none`}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-3 py-1.5 text-[11px] text-slate-500">
        <span>
          Copy-paste from <strong>MS Word, Google Docs, or ChatGPT</strong>{" "}
          preserves formatting automatically.
        </span>
        <span>
          Shortcuts: <strong>Ctrl+B</strong> Bold • <strong>Ctrl+I</strong>{" "}
          Italic • <strong>Ctrl+U</strong> Underline • <strong>Ctrl+.</strong>{" "}
          x² • <strong>Ctrl+,</strong> H₂O
        </span>
      </div>

      {/* Visual Equation Builder Modal */}
      {eqModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Sigma className="h-5 w-5 text-indigo-600" />
                <h3 className="text-base font-extrabold text-slate-900">
                  Formula &amp; Equation Builder
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  editingChipRef.current = null;
                  setEqModalOpen(false);
                }}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Quick LaTeX Building Blocks */}
            <div className="flex flex-wrap gap-1.5">
              {FORMULA_SNIPPETS.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setEqLatex((prev) => `${prev}${s.insert}`)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-800 hover:border-indigo-400 hover:bg-indigo-50"
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Presets for active STEM tab */}
            <div className="flex flex-wrap gap-1.5">
              {activeStem.equations.slice(0, 6).map((eq) => (
                <button
                  key={eq.label}
                  type="button"
                  onClick={() => setEqLatex(eq.latex)}
                  className="rounded-lg border border-indigo-200 bg-indigo-50/70 px-2.5 py-1 text-[11px] font-bold text-indigo-800 hover:bg-indigo-100"
                >
                  {eq.label}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                Equation Expression (LaTeX)
              </label>
              <textarea
                rows={3}
                value={eqLatex}
                onChange={(e) => setEqLatex(e.target.value)}
                placeholder="e.g. \frac{a}{b} + \sqrt{c^2} or 2\text{H}_2 + \text{O}_2 \rightarrow 2\text{H}_2\text{O}"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs sm:text-sm outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={eqDisplayMode}
                onChange={(e) => setEqDisplayMode(e.target.checked)}
                className="h-4 w-4 accent-indigo-600"
              />
              Center as large standalone equation
            </label>

            {/* Live KaTeX Preview */}
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 text-center min-h-[64px] flex items-center justify-center overflow-x-auto">
              <div
                dangerouslySetInnerHTML={{
                  __html: renderLatexToHtml(eqLatex || "a^2 + b^2 = c^2", eqDisplayMode),
                }}
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  editingChipRef.current = null;
                  setEqModalOpen(false);
                }}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  insertFormulaChip(eqLatex, eqDisplayMode);
                  setEqModalOpen(false);
                }}
                className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-extrabold text-white hover:bg-indigo-700"
              >
                Insert into Note
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ToolBtn({
  title,
  onClick,
  children,
}: {
  title: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      onMouseDown={(e) => {
        e.preventDefault();
        onClick();
      }}
      className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-700 hover:bg-indigo-100 hover:text-indigo-800 transition-colors"
    >
      {children}
    </button>
  );
}
