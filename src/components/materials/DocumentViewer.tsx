"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  FileText, Download, ZoomIn, ZoomOut, Maximize2, ChevronLeft, ChevronRight,
  FileCode, Image as ImageIcon, Layers, Minimize2, Files, AlertTriangle,
  Eye, EyeOff, BookOpen,
} from "lucide-react";

interface BundleFileMeta {
  name: string;
  mime: string;
  size: number;
  r2_key: string;
  index: number;
  extracted_markdown?: string;
  extracted_text?: string;
}

interface DocumentViewerProps {
  materialId: string;
  filename: string;
  mimeType: string;
  extractedMarkdown?: string;
  extractedText?: string;
  bundleFilesMeta?: BundleFileMeta[] | null;
}

function humanSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Returns true if text is legible human content (not binary/garbage). */
function isLegibleText(text: string | undefined | null): boolean {
  if (!text || text.trim().length < 20) return false;
  const trimmed = text.trim();
  let printable = 0, nonPrintable = 0, alphaNum = 0;
  for (let i = 0; i < Math.min(trimmed.length, 2000); i++) {
    const code = trimmed.charCodeAt(i);
    if (code === 9 || code === 10 || code === 13) continue;
    if (code >= 32 && code <= 126) {
      printable++;
      if ((code >= 65 && code <= 90) || (code >= 97 && code <= 122) || (code >= 48 && code <= 57)) alphaNum++;
    } else {
      nonPrintable++;
    }
  }
  const total = printable + nonPrintable;
  if (total === 0) return false;
  if (nonPrintable / total > 0.08) return false;       // > 8% non-ASCII → garbage
  if (alphaNum / total < 0.30) return false;           // < 30% alphanumeric → garbage
  return true;
}

/** Renders markdown-like content with basic HTML conversion */
function MarkdownRenderer({ content }: { content: string }) {
  const html = useMemo(() => {
    let md = content;
    // Headers
    md = md.replace(/^#### (.+)$/gm, '<h4 class="text-sm font-bold text-yellow-300 mt-4 mb-1">$1</h4>');
    md = md.replace(/^### (.+)$/gm, '<h3 class="text-base font-bold text-green-400 mt-5 mb-2">$1</h3>');
    md = md.replace(/^## (.+)$/gm, '<h2 class="text-lg font-bold text-yellow-400 mt-6 mb-2 pb-1 border-b border-green-900/40">$1</h2>');
    md = md.replace(/^# (.+)$/gm, '<h1 class="text-xl font-extrabold text-green-100 mt-6 mb-3">$1</h1>');
    // HR
    md = md.replace(/^---+$/gm, '<hr class="border-0 h-px bg-gradient-to-r from-transparent via-green-800/40 to-transparent my-4" />');
    // Bold & italic
    md = md.replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold text-green-100">$1</strong>');
    md = md.replace(/\*(.+?)\*/g, '<em class="italic text-green-300/80">$1</em>');
    // Inline code
    md = md.replace(/`([^`]+)`/g, '<code class="bg-green-900/30 text-green-300 px-1.5 py-0.5 rounded text-[0.85em] font-mono">$1</code>');
    // Bullet lists
    md = md.replace(/^[•\-\*] (.+)$/gm, '<li class="flex items-start gap-2 my-0.5"><span class="text-yellow-500 shrink-0 mt-0.5 text-xs">▸</span><span class="text-green-100/90 leading-relaxed text-sm">$1</span></li>');
    // Numbered lists
    md = md.replace(/^(\d+)\. (.+)$/gm, '<li class="flex items-start gap-2 my-0.5"><span class="text-yellow-500 shrink-0 font-bold text-xs">$1.</span><span class="text-green-100/90 leading-relaxed text-sm">$2</span></li>');
    // Blockquotes
    md = md.replace(/^> (.+)$/gm, '<blockquote class="border-l-2 border-yellow-500/50 pl-3 py-0.5 text-green-200/70 italic text-sm my-2">$1</blockquote>');
    // Paragraphs (lines not matched above)
    md = md.replace(/^(?!<[hlbi]|<li|<blockquote|<hr)(.{2,})$/gm, '<p class="text-green-100/85 leading-relaxed text-sm my-1">$1</p>');
    // Wrap consecutive <li>s in <ul>
    md = md.replace(/(<li .+?<\/li>\n?)+/gs, (match) => `<ul class="space-y-0.5 my-2 pl-1">${match}</ul>`);
    return md;
  }, [content]);

  return (
    <div
      className="markdown-content max-w-none text-sm"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export default function DocumentViewer({
  materialId,
  filename,
  mimeType,
  extractedMarkdown,
  extractedText,
  bundleFilesMeta,
}: DocumentViewerProps) {
  const [zoom, setZoom] = useState(100);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [showRawText, setShowRawText] = useState(false);

  // Multi-file bundle state
  const hasBundle = bundleFilesMeta && bundleFilesMeta.length > 1;
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);

  // Determine active file
  const activeFile = hasBundle ? bundleFilesMeta[selectedFileIndex] : null;
  const activeName   = activeFile ? activeFile.name  : filename;
  const activeMime   = activeFile ? activeFile.mime  : mimeType;
  const activeMarkdown = activeFile?.extracted_markdown || extractedMarkdown;
  const activeText     = activeFile?.extracted_text   || extractedText;

  // Check legibility of extracted content
  const markdownLegible = isLegibleText(activeMarkdown);
  const textLegible     = isLegibleText(activeText);
  const hasAnyLegibleContent = markdownLegible || textLegible;
  const bestContent = markdownLegible ? activeMarkdown! : (textLegible ? activeText! : null);

  // File URLs
  const baseFileUrl  = `/api/materials/${materialId}/file`;
  const fileUrl      = hasBundle ? `${baseFileUrl}?bundle_index=${selectedFileIndex}` : baseFileUrl;
  const downloadUrl  = hasBundle ? `${baseFileUrl}?bundle_index=${selectedFileIndex}&download=1` : `${baseFileUrl}?download=1`;

  const lowerName = (activeName || "").toLowerCase();
  const isPdf     = activeMime.includes("pdf")                || lowerName.endsWith(".pdf");
  const isImage   = activeMime.startsWith("image/")          || /\.(jpe?g|png|webp|gif|bmp|svg)$/i.test(lowerName);
  const isDocx    = activeMime.includes("wordprocessingml")  || lowerName.endsWith(".docx");
  const isPptx    = activeMime.includes("presentationml")    || lowerName.endsWith(".pptx");
  const isTextOrMd= activeMime.includes("text/")             || /\.(txt|md)$/i.test(lowerName);
  const isVideo   = activeMime.startsWith("video/")          || /\.(mp4|webm|ogg|mov|avi)$/i.test(lowerName);

  useEffect(() => {
    setCurrentSlide(0);
    setZoom(100);
    setShowRawText(false);
  }, [selectedFileIndex]);

  // Parse PPTX slides from markdown
  const slides = useMemo(() => {
    if (!isPptx || !activeMarkdown) return [];
    const parts = activeMarkdown
      .split(/(?:\n|^)---\s*(?:\n|$)|(?=(?:\n|^)## Slide \d+)/i)
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !s.startsWith("# Presentation:"));

    return parts.map((slideContent) => {
      const lines = slideContent.split("\n").filter((l) => l.trim());
      const titleMatch = lines[0]?.match(/^##\s*Slide\s*\d+:?\s*(.*)/i);
      const title = titleMatch ? titleMatch[1].trim() : lines[0]?.replace(/^#+\s*/, "") || "Slide";
      const bodyLines = lines.slice(1);
      const bullets = bodyLines
        .map((l) => l.replace(/^[-*•]\s*/, "").replace(/^#+\s*/, "").trim())
        .filter((l) => l.length > 0);
      return { title, bullets, raw: slideContent };
    });
  }, [isPptx, activeMarkdown]);

  // Keyboard nav for slides
  useEffect(() => {
    if (!isPptx || slides.length === 0) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault(); setCurrentSlide((s) => Math.min(s + 1, slides.length - 1));
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault(); setCurrentSlide((s) => Math.max(s - 1, 0));
      } else if (e.key === "Escape" && isFullScreen) {
        setIsFullScreen(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isPptx, slides.length, isFullScreen]);

  return (
    <div className={`space-y-4 ${isFullScreen ? "fixed inset-0 z-50 p-4 md:p-6 overflow-y-auto" : ""}`}
      style={isFullScreen ? { background: "#060b0f" } : undefined}>

      {/* ── Multi-file Bundle Selector ── */}
      {hasBundle && (
        <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid rgba(34,197,94,0.18)", background: "rgba(14,26,10,0.5)" }}>
          <div className="flex items-center justify-between px-4 py-2.5" style={{ background: "rgba(34,197,94,0.08)", borderBottom: "1px solid rgba(34,197,94,0.10)" }}>
            <div className="flex items-center gap-2">
              <Files className="w-4 h-4 text-green-400" />
              <span className="text-xs font-bold text-green-300">Bundle — {bundleFilesMeta.length} files</span>
            </div>
            <span className="text-[11px] text-green-700">Viewing {selectedFileIndex + 1} of {bundleFilesMeta.length}</span>
          </div>
          <div className="flex gap-1.5 p-2 overflow-x-auto flex-wrap">
            {bundleFilesMeta.map((f, idx) => {
              const fLower = f.name.toLowerCase();
              const fIsPdf  = f.mime.includes("pdf")               || fLower.endsWith(".pdf");
              const fIsImg  = f.mime.startsWith("image/")          || /\.(jpe?g|png|webp|gif)$/i.test(fLower);
              const fIsPptx = f.mime.includes("presentationml")    || fLower.endsWith(".pptx");
              const fIsDocx = f.mime.includes("wordprocessingml")  || fLower.endsWith(".docx");
              return (
                <button
                  key={idx}
                  onClick={() => setSelectedFileIndex(idx)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all whitespace-nowrap ${
                    idx === selectedFileIndex
                      ? "text-yellow-200"
                      : "text-slate-400 hover:text-green-200"
                  }`}
                  style={{
                    background: idx === selectedFileIndex ? "rgba(250,204,21,0.12)" : "rgba(255,255,255,0.03)",
                    border: idx === selectedFileIndex ? "1px solid rgba(250,204,21,0.35)" : "1px solid rgba(255,255,255,0.05)",
                  }}
                >
                  {fIsPdf  && <FileText   className="w-3.5 h-3.5 text-red-400 shrink-0" />}
                  {fIsImg  && <ImageIcon  className="w-3.5 h-3.5 text-green-400 shrink-0" />}
                  {fIsPptx && <Layers     className="w-3.5 h-3.5 text-yellow-400 shrink-0" />}
                  {fIsDocx && <FileText   className="w-3.5 h-3.5 text-green-300 shrink-0" />}
                  {!fIsPdf && !fIsImg && !fIsPptx && !fIsDocx && <FileCode className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
                  <span className="max-w-[140px] truncate">{f.name}</span>
                  <span className="text-[10px] text-slate-600 shrink-0">{humanSize(f.size)}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Viewer Toolbar ── */}
      <div className="glass-card p-2.5 md:p-3 rounded-2xl flex flex-wrap items-center justify-between gap-2 text-xs"
        style={{ border: "1px solid rgba(34,197,94,0.12)" }}>
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-semibold text-green-100 flex items-center gap-1.5 truncate">
            {isPdf     && <FileText  className="w-4 h-4 text-red-400 shrink-0" />}
            {isImage   && <ImageIcon className="w-4 h-4 text-green-400 shrink-0" />}
            {isDocx    && <FileText  className="w-4 h-4 text-green-300 shrink-0" />}
            {isPptx    && <Layers    className="w-4 h-4 text-yellow-400 shrink-0" />}
            {isTextOrMd && <FileCode className="w-4 h-4 text-green-400 shrink-0" />}
            {isVideo && <span className="text-green-400 shrink-0">▶</span>}
            <span className="truncate">{activeName}</span>
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {(isImage || isPdf) && (
            <div className="flex items-center gap-0.5 rounded-xl px-2 py-1"
              style={{ background: "rgba(14,26,10,0.8)", border: "1px solid rgba(34,197,94,0.12)" }}>
              <button onClick={() => setZoom((z) => Math.max(z - 15, 50))} className="text-green-400 hover:text-yellow-300 p-1" title="Zoom Out">
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] text-green-300 w-8 text-center font-mono">{zoom}%</span>
              <button onClick={() => setZoom((z) => Math.min(z + 15, 200))} className="text-green-400 hover:text-yellow-300 p-1" title="Zoom In">
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          <button
            onClick={() => setIsFullScreen((f) => !f)}
            className="p-2 rounded-xl text-green-400 hover:text-yellow-300 transition-colors"
            style={{ background: "rgba(14,26,10,0.8)", border: "1px solid rgba(34,197,94,0.12)" }}
            title={isFullScreen ? "Exit Fullscreen" : "Fullscreen"}
          >
            {isFullScreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          <a
            href={downloadUrl}
            className="p-2 text-black rounded-xl transition-colors font-bold"
            style={{ background: "linear-gradient(135deg,#16a34a,#22c55e)", boxShadow: "0 2px 10px rgba(34,197,94,0.3)" }}
            title="Download"
          >
            <Download className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* ── 1. PDF Viewer ── */}
      {isPdf && (
        <div className="glass-card rounded-2xl overflow-hidden min-h-[500px] md:min-h-[700px] flex flex-col"
          style={{ border: "1px solid rgba(34,197,94,0.12)" }}>
          <iframe
            key={fileUrl}
            src={`${fileUrl}#zoom=${zoom}`}
            title={activeName}
            className="w-full flex-1 min-h-[500px] md:min-h-[700px] border-0"
          />
        </div>
      )}

      {/* ── 2. Image Viewer ── */}
      {isImage && (
        <div className="glass-card p-4 md:p-8 rounded-2xl flex items-center justify-center min-h-[400px] overflow-auto"
          style={{ border: "1px solid rgba(34,197,94,0.12)" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={fileUrl}
            src={fileUrl}
            alt={activeName}
            style={{ width: `${zoom}%`, maxWidth: zoom > 100 ? "none" : "100%", boxShadow: "0 8px 40px rgba(0,0,0,0.5)" }}
            className="rounded-xl transition-all duration-200 object-contain mx-auto"
          />
        </div>
      )}

      {/* ── 2b. Video Player ── */}
      {isVideo && (
        <div className="glass-card p-4 md:p-6 rounded-2xl flex items-center justify-center min-h-[300px]"
          style={{ border: "1px solid rgba(34,197,94,0.12)" }}>
          <video
            key={fileUrl}
            src={fileUrl}
            controls
            className="w-full max-h-[70vh] rounded-xl"
            style={{ boxShadow: "0 8px 40px rgba(0,0,0,0.5)" }}
          >
            Your browser does not support the video tag.
          </video>
        </div>
      )}

      {/* ── 3. DOCX – rendered markdown content ── */}
      {isDocx && (
        <div className="glass-card p-6 md:p-8 rounded-2xl space-y-4"
          style={{ border: "1px solid rgba(34,197,94,0.12)" }}>
          <div className="flex items-center justify-between pb-3"
            style={{ borderBottom: "1px solid rgba(34,197,94,0.10)" }}>
            <div className="flex items-center gap-2 text-xs">
              <BookOpen className="w-4 h-4 text-green-400" />
              <span className="text-green-300 font-semibold">Word Document</span>
            </div>
            {bestContent && (
              <button
                onClick={() => setShowRawText(!showRawText)}
                className="flex items-center gap-1 text-[11px] text-green-600 hover:text-yellow-400 transition-colors"
              >
                {showRawText ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                {showRawText ? "Formatted View" : "Raw Text"}
              </button>
            )}
          </div>
          {bestContent ? (
            showRawText ? (
              <pre className="text-xs text-green-100/80 whitespace-pre-wrap font-mono leading-relaxed">{bestContent}</pre>
            ) : (
              <MarkdownRenderer content={bestContent} />
            )
          ) : (
            <ExtractionFailedBanner downloadUrl={downloadUrl} />
          )}
        </div>
      )}

      {/* ── 4. PPTX Presentation ── */}
      {isPptx && (
        <div className="space-y-4 animate-fade-in">
          <div className="glass-card p-3 rounded-2xl flex flex-wrap items-center justify-between gap-2 text-xs"
            style={{ border: "1px solid rgba(34,197,94,0.12)" }}>
            <div className="flex items-center gap-2">
              <span className="font-bold px-3 py-1.5 rounded-lg text-yellow-300"
                style={{ background: "rgba(250,204,21,0.12)", border: "1px solid rgba(250,204,21,0.25)" }}>
                Slide {currentSlide + 1} / {Math.max(slides.length, 1)}
              </span>
              {slides.length > 1 && (
                <select
                  value={currentSlide}
                  onChange={(e) => setCurrentSlide(parseInt(e.target.value, 10))}
                  className="text-green-200 text-xs rounded-lg px-2 py-1.5 focus:outline-none"
                  style={{ background: "rgba(14,26,10,0.9)", border: "1px solid rgba(34,197,94,0.18)" }}
                >
                  {slides.map((s, idx) => (
                    <option key={idx} value={idx}>{idx + 1}. {s.title.substring(0, 40)}</option>
                  ))}
                </select>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                disabled={currentSlide === 0}
                onClick={() => setCurrentSlide((s) => Math.max(s - 1, 0))}
                className="px-3 py-1.5 rounded-xl text-green-200 flex items-center gap-1 font-medium transition-colors disabled:opacity-30"
                style={{ background: "rgba(14,26,10,0.9)", border: "1px solid rgba(34,197,94,0.15)" }}
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Prev
              </button>
              <button
                disabled={currentSlide >= slides.length - 1}
                onClick={() => setCurrentSlide((s) => Math.min(s + 1, slides.length - 1))}
                className="px-3 py-1.5 rounded-xl text-black flex items-center gap-1 font-bold transition-colors disabled:opacity-30"
                style={{ background: "linear-gradient(135deg,#16a34a,#22c55e)" }}
              >
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {slides.length > 0 && (
            <div className="slide-canvas aspect-[16/9] max-w-4xl mx-auto p-6 md:p-10 lg:p-14 flex flex-col justify-between">
              <div className="flex-1 flex flex-col justify-center animate-fade-in" key={currentSlide}>
                <div className="mb-6 md:mb-8">
                  <h2 className="text-lg md:text-2xl lg:text-3xl font-extrabold text-white leading-tight tracking-tight">
                    {slides[currentSlide].title}
                  </h2>
                  <div className="mt-3 w-16 md:w-24 h-1 rounded-full"
                    style={{ background: "linear-gradient(90deg,#22c55e,#facc15,#ef4444)" }} />
                </div>
                {slides[currentSlide].bullets.length > 0 && (
                  <ul className="space-y-2.5 md:space-y-3.5">
                    {slides[currentSlide].bullets.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-3 group">
                        <span className="mt-1.5 w-2 h-2 md:w-2.5 md:h-2.5 rounded-full shrink-0 group-hover:scale-125 transition-transform"
                          style={{ background: "linear-gradient(135deg,#22c55e,#facc15)" }} />
                        <span className="text-sm md:text-base lg:text-lg text-green-100 leading-relaxed font-light">{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {slides[currentSlide].bullets.length === 0 && (
                  <div className="flex items-center justify-center flex-1 text-green-700 text-sm italic">
                    Visual diagram or image slide
                  </div>
                )}
              </div>
              <div className="pt-4 flex items-center justify-between text-[10px] md:text-[11px] text-green-800 font-mono"
                style={{ borderTop: "1px solid rgba(34,197,94,0.12)" }}>
                <span className="truncate max-w-[50%]">{activeName}</span>
                <span>{currentSlide + 1} / {slides.length}</span>
              </div>
            </div>
          )}

          {slides.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2 px-1">
              {slides.map((slide, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  className={`slide-thumbnail shrink-0 w-28 md:w-36 p-2.5 rounded-xl text-left transition-all ${idx === currentSlide ? "active" : ""}`}
                  style={{ background: "rgba(14,26,10,0.8)" }}
                >
                  <div className="text-[9px] md:text-[10px] font-bold text-green-300 truncate">{idx + 1}. {slide.title}</div>
                  {slide.bullets.length > 0 && (
                    <div className="text-[8px] text-green-700 mt-1 line-clamp-2 leading-tight">{slide.bullets[0]}</div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── 5. TXT / Markdown Text Reader ── */}
      {isTextOrMd && (
        <div className="glass-card p-6 md:p-8 rounded-2xl"
          style={{ border: "1px solid rgba(34,197,94,0.12)" }}>
          {bestContent ? (
            <MarkdownRenderer content={bestContent} />
          ) : (
            <ExtractionFailedBanner downloadUrl={downloadUrl} />
          )}
        </div>
      )}

      {/* ── 6. Extracted Content Panel (for PDFs with legible text, DOCX, etc.) ── */}
      {!isImage && !isPptx && !isDocx && !isTextOrMd && !isVideo && hasAnyLegibleContent && bestContent && (
        <div className="glass-card rounded-2xl overflow-hidden"
          style={{ border: "1px solid rgba(34,197,94,0.12)" }}>
          <div className="flex items-center justify-between px-4 py-2.5"
            style={{ background: "rgba(34,197,94,0.06)", borderBottom: "1px solid rgba(34,197,94,0.10)" }}>
            <div className="flex items-center gap-2 text-xs text-green-400 font-semibold">
              <BookOpen className="w-4 h-4" />
              Extracted Content
            </div>
            <button
              onClick={() => setShowRawText(!showRawText)}
              className="flex items-center gap-1 text-[11px] text-green-600 hover:text-yellow-400 transition-colors"
            >
              {showRawText ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
              {showRawText ? "Formatted" : "Plain Text"}
            </button>
          </div>
          <div className="p-6 md:p-8">
            {showRawText ? (
              <pre className="text-xs text-green-100/80 whitespace-pre-wrap font-mono leading-relaxed">{bestContent}</pre>
            ) : (
              <MarkdownRenderer content={bestContent} />
            )}
          </div>
        </div>
      )}

      {/* ── 7. Binary / Unsupported Fallback ── */}
      {!isPdf && !isImage && !isDocx && !isPptx && !isTextOrMd && !isVideo && !hasAnyLegibleContent && (
        <div className="glass-card p-10 rounded-2xl text-center space-y-4"
          style={{ border: "1px solid rgba(34,197,94,0.12)" }}>
          <FileCode className="w-12 h-12 text-green-800 mx-auto" />
          <div>
            <h3 className="text-sm font-bold text-green-100">{activeName}</h3>
            <p className="text-xs text-green-700 mt-1">
              This file type ({activeMime}) cannot be previewed in the browser. Download to view locally.
            </p>
          </div>
          <a
            href={downloadUrl}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-black rounded-xl text-xs font-bold transition-all"
            style={{ background: "linear-gradient(135deg,#22c55e,#facc15)", boxShadow: "0 4px 14px rgba(34,197,94,0.3)" }}
          >
            <Download className="w-4 h-4" /> Download {activeName}
          </a>
        </div>
      )}
    </div>
  );
}

/** Shown when text extraction failed or produced garbage */
function ExtractionFailedBanner({ downloadUrl }: { downloadUrl: string }) {
  return (
    <div className="rounded-xl p-6 text-center space-y-3"
      style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)" }}>
      <AlertTriangle className="w-10 h-10 text-red-400 mx-auto" />
      <div>
        <p className="text-sm font-bold text-red-300">Content Preview Unavailable</p>
        <p className="text-xs text-red-400/70 mt-1 max-w-sm mx-auto">
          This document appears to be a scanned PDF or uses an embedded font format that cannot be extracted automatically.
          Download the file to view it in a compatible reader.
        </p>
      </div>
      <a
        href={downloadUrl}
        className="inline-flex items-center gap-2 px-5 py-2 text-white rounded-xl text-xs font-bold transition-all"
        style={{ background: "rgba(239,68,68,0.7)", border: "1px solid rgba(239,68,68,0.4)" }}
      >
        <Download className="w-3.5 h-3.5" /> Download Original
      </a>
    </div>
  );
}
