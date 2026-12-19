"use client";

import { useCallback, useRef, useState } from "react";
import JSZip from "jszip";
import { PDFDocument } from "pdf-lib";
import { ArrowDownToLine, ArrowRight, Check, CheckCircle2, FileArchive, FileImage, Github, Image as ImageIcon, LockKeyhole, ShieldCheck, Sparkles, UploadCloud, X, Zap } from "lucide-react";

type Status = "idle" | "reading" | "converting" | "done" | "error";
const supported = [".jpg", ".jpeg", ".png"];
const formatBytes = (bytes: number) => bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
const naturalSort = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });

export default function Home() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState(0);
  const [pageCount, setPageCount] = useState(0);
  const [error, setError] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [outputName, setOutputName] = useState("");
  const [dragging, setDragging] = useState(false);

  const reset = () => {
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    setFile(null); setStatus("idle"); setProgress(0); setPageCount(0); setError(""); setDownloadUrl(""); setOutputName("");
    if (inputRef.current) inputRef.current.value = "";
  };
  const chooseFile = (selected?: File) => {
    if (!selected) return;
    if (!selected.name.toLowerCase().endsWith(".cbz")) { setError("Please choose a valid .cbz comic archive."); setStatus("error"); return; }
    if (selected.size > 500 * 1024 * 1024) { setError("This archive is larger than 500 MB. Please choose a smaller file."); setStatus("error"); return; }
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    setFile(selected); setStatus("idle"); setError(""); setProgress(0); setDownloadUrl(""); setPageCount(0);
  };
  const convert = async () => {
    if (!file) return;
    setStatus("reading"); setError(""); setProgress(5);
    try {
      const zip = await JSZip.loadAsync(file);
      const entries = Object.values(zip.files).filter(entry => {
        if (entry.dir) return false;
        const lower = entry.name.toLowerCase();
        return supported.some(ext => lower.endsWith(ext)) && !lower.split("/").some(part => part.startsWith("."));
      }).sort((a, b) => naturalSort(a.name, b.name));
      if (!entries.length) throw new Error("No JPG, JPEG, or PNG comic pages were found in this archive.");
      if (entries.length > 1000) throw new Error("This archive contains more than 1,000 images. Please split it into smaller files.");
      setPageCount(entries.length);
      const pdf = await PDFDocument.create();
      pdf.setTitle(file.name.replace(/\\.cbz$/i, "")); pdf.setProducer("JBE CBZ Converter"); pdf.setCreator("JBE CBZ Converter");
      for (let i = 0; i < entries.length; i++) {
        setStatus("converting");
        const bytes = await entries[i].async("uint8array");
        const lower = entries[i].name.toLowerCase();
        let image;
        try { image = lower.endsWith(".png") ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes); }
        catch { throw new Error(`Could not read image: ${entries[i].name}. The image may be damaged or unsupported.`); }
        const page = pdf.addPage([image.width, image.height]);
        page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
        setProgress(10 + Math.round(((i + 1) / entries.length) * 82));
      }
      const pdfBytes = await pdf.save();
      const url = URL.createObjectURL(new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" }));
      const name = `${file.name.replace(/\\.cbz$/i, "")}.pdf`;
      setDownloadUrl(url); setOutputName(name); setProgress(100); setStatus("done");
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong while converting this archive."); setStatus("error"); }
  };
  const onDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => { event.preventDefault(); setDragging(false); chooseFile(event.dataTransfer.files?.[0]); }, [downloadUrl]);
  const busy = status === "reading" || status === "converting";

  return <main>
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    <nav className="nav-wrap"><div className="nav-inner"><a className="brand" href="#"><span className="brand-mark"><FileArchive size={20}/></span>JBE<span className="brand-accent"> CBZ Converter</span></a><div className="nav-links"><a href="#how-it-works">How it works</a><a href="#privacy">Privacy</a><a href="https://github.com/joyboyerickinter/cbz-to-pdf-converter" target="_blank" rel="noreferrer"><Github size={16}/> GitHub</a></div><a className="nav-cta" href="#converter">Convert a file <ArrowRight size={15}/></a></div></nav>
    <section className="hero"><div className="eyebrow"><span className="pulse-dot"/> THE SIMPLE WAY TO READ YOUR COMICS <Sparkles size={13}/></div><h1>Your comics.<br/><span className="gradient-text">One beautiful PDF.</span></h1><p className="hero-copy">Turn CBZ comic archives into clean, perfectly ordered PDFs.<br className="desktop-break"/> No uploads. No waiting. Just drop, convert, and enjoy.</p><div className="hero-points"><span><Check size={14}/> Free to use</span><span><Check size={14}/> No sign-up</span><span><Check size={14}/> 100% private</span></div></section>
    <section className="converter-section" id="converter"><div className="converter-card"><div className="card-topline"><div className="card-label"><Zap size={15}/> QUICK CONVERTER</div><span className="secure-label"><LockKeyhole size={13}/> SECURE LOCAL PROCESSING</span></div>
      {!file ? <div className={`dropzone ${dragging ? "dropzone-active" : ""}`} onDragOver={e => {e.preventDefault();setDragging(true);}} onDragLeave={() => setDragging(false)} onDrop={onDrop} onClick={() => inputRef.current?.click()} role="button" tabIndex={0} onKeyDown={e => {if(e.key==="Enter"||e.key===" ")inputRef.current?.click();}}><input ref={inputRef} type="file" accept=".cbz,application/vnd.comicbook+zip" hidden onChange={e => chooseFile(e.target.files?.[0])}/><div className="upload-orbit"><div className="orbit-ring"/><div className="upload-icon"><UploadCloud size={30}/></div><span className="orbit-spark spark-a">✦</span><span className="orbit-spark spark-b">✧</span></div><h2>Drop your CBZ file here</h2><p>or <button className="browse-button" onClick={e => {e.stopPropagation();inputRef.current?.click();}}>browse files</button> from your device</p><div className="file-specs"><span><FileArchive size={14}/> .CBZ ARCHIVE</span><i/><span><FileImage size={14}/> JPG · PNG</span><i/><span>MAX 500 MB</span></div></div> : <div className="file-panel"><div className="selected-file"><div className="file-icon"><FileArchive size={25}/></div><div className="file-details"><strong>{file.name}</strong><span>{formatBytes(file.size)} · CBZ archive</span></div><button className="icon-button" onClick={reset} aria-label="Remove file" disabled={busy}><X size={18}/></button></div>
      {busy && <div className="progress-area"><div className="progress-copy"><span>{status === "reading" ? "Reading your archive…" : `Converting comic pages… ${progress}%`}</span><strong>{progress}%</strong></div><div className="progress-track"><div className="progress-fill" style={{width:`${progress}%`}}/></div><p>{status === "reading" ? "Finding and organizing your comic images." : `Processing page ${Math.max(1, Math.round(((progress-10)/82)*pageCount))} of ${pageCount}`}</p></div>}
      {status === "done" && <div className="success-panel"><CheckCircle2 size={21}/><div><strong>Your PDF is ready!</strong><span>{pageCount} pages converted successfully</span></div><span className="success-tag">COMPLETE</span></div>}{status === "error" && <div className="error-panel"><X size={17}/><span>{error}</span></div>}
      {status === "done" ? <div className="result-actions"><a className="download-button" href={downloadUrl} download={outputName}><ArrowDownToLine size={18}/> Download PDF</a><button className="secondary-button" onClick={reset}>Convert another</button></div> : <div className="convert-actions"><button className="convert-button" onClick={convert} disabled={busy}>{busy ? <><span className="spinner"/> {status === "reading" ? "Reading archive…" : "Converting…"}</> : <>Convert to PDF <ArrowRight size={17}/></>}</button><span className="local-note"><ShieldCheck size={14}/> Your file never leaves this device</span></div>}</div>}
      <div className="card-footer"><span><span className="status-dot"/> ALL SYSTEMS OPERATIONAL</span><span>MADE FOR COMIC LOVERS <span className="footer-heart">♥</span></span></div></div>
      <div className="trust-row"><div><ShieldCheck size={17}/><span><strong>Private by design</strong><small>Your files stay on your device</small></span></div><div><Zap size={17}/><span><strong>Fast conversion</strong><small>Powered by your browser</small></span></div><div><ImageIcon size={17}/><span><strong>Original dimensions</strong><small>Pages keep their proportions</small></span></div></div>
    </section>
    <section className="how-section" id="how-it-works"><div className="section-kicker">THREE SIMPLE STEPS</div><h2>From archive to adventure.</h2><p className="section-subtitle">Everything you need, nothing you don't.</p><div className="steps-grid"><div className="step-card"><div className="step-number">01</div><div className="step-icon"><UploadCloud size={22}/></div><h3>Choose your CBZ</h3><p>Drop your comic archive into the converter or browse for it on your device.</p></div><div className="step-card"><div className="step-number">02</div><div className="step-icon"><Sparkles size={22}/></div><h3>Let the magic happen</h3><p>We extract your images, sort them naturally, and assemble every page into a PDF.</p></div><div className="step-card"><div className="step-number">03</div><div className="step-icon"><ArrowDownToLine size={22}/></div><h3>Download & enjoy</h3><p>Your new PDF is ready to save, share, and read on any device.</p></div></div></section>
    <section className="privacy-banner" id="privacy"><div className="privacy-icon"><LockKeyhole size={23}/></div><div><h3>Your comics are yours. Always.</h3><p>JBE CBZ Converter processes everything locally in your browser. Your comic files are never uploaded to a server.</p></div><div className="privacy-badge"><ShieldCheck size={15}/> ZERO UPLOADS</div></section>
    <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><FileArchive size={17}/></span>JBE<span className="brand-accent"> CBZ Converter</span></a><span>Made for the love of comics. <span className="footer-heart">♥</span></span><span className="footer-right">© 2026 JBE DIGITAL</span></footer>
  </main>;
}
