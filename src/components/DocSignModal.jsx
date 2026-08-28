import React, { useState, useRef, useEffect } from "react";
import {
  ShieldCheck,
  PenTool,
  Type,
  X,
  Eraser,
  CheckCircle,
  Sparkles,
  FileText,
  Lock,
  Award,
} from "lucide-react";
import confetti from "canvas-confetti";
import { api } from "../services/api";
import { useToast } from "./Toast";

export const DocSignModal = ({ file, isOpen, onClose, onSignedComplete }) => {
  if (!isOpen || !file) return null;

  const [signMode, setSignMode] = useState("draw");
  const [signerName, setSignerName] = useState("");
  const [sealType, setSealType] = useState("DocuVault Verified & Sealed");
  const [customNotes, setCustomNotes] = useState("");
  const [penColor, setPenColor] = useState("#0d9488");
  const [isSigning, setIsSigning] = useState(false);

  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    if (isOpen && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = penColor;
    }
  }, [isOpen, signMode, penColor]);

  const startDrawing = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.strokeStyle = penColor;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleSignDocument = async () => {
    const finalSigner = signerName.trim() || "Vault Certified Signer";
    let signatureImage = null;

    if (signMode === "draw" && canvasRef.current) {
      signatureImage = canvasRef.current.toDataURL("image/png");
    }

    setIsSigning(true);
    try {
      const res = await api.signDocument(file.id, {
        signerName: finalSigner,
        signatureImage,
        sealType,
        customNotes,
      });

      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.7 },
        colors: ["#14b8a6", "#06b6d4", "#6366f1", "#f59e0b"],
      });

      addToast({
        title: "Document Digitally Signed & Sealed!",
        message: `Certificate ${res.file?.signature_meta?.certificateId || ""} attached with SHA-256 timestamp seal.`,
        type: "signed",
        duration: 5000,
      });

      if (onSignedComplete) onSignedComplete(res.file);
      onClose();
    } catch (err) {
      addToast({
        title: "Signature Error",
        message: err.message || "Failed to digitally sign document",
        type: "error",
      });
    } finally {
      setIsSigning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-xl glass-panel border border-slate-700/80 rounded-3xl p-6 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white">DocuSign Digital Seal Suite</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Legal Audit
                </span>
              </div>
              <p className="text-xs text-slate-400 truncate max-w-xs">{file.original_name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 p-3 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 truncate pr-2">
            <FileText className="w-4 h-4 text-teal-400 shrink-0" />
            <span className="text-slate-200 font-medium truncate">{file.original_name}</span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono">
            SHA: {file.sha256 ? file.sha256.substring(0, 12) + "..." : "Auto-Generated"}
          </div>
        </div>

        <div className="mt-4 space-y-1.5">
          <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
            <span>Signer Full Name & Title</span>
            <span className="text-[10px] text-teal-400">Required</span>
          </label>
          <input
            type="text"
            value={signerName}
            onChange={(e) => setSignerName(e.target.value)}
            placeholder="e.g. Johnathan Doe, Chief Legal Counsel"
            className="w-full bg-slate-900/90 border border-slate-700/80 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 rounded-xl px-3.5 py-2 text-xs lg:text-sm text-slate-100 placeholder-slate-500 outline-none"
          />
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-300">Choose Signature Style</span>
            <div className="flex rounded-xl bg-slate-900 p-0.5 border border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => setSignMode("draw")}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition ${
                  signMode === "draw"
                    ? "bg-teal-500/20 text-teal-300 font-semibold border border-teal-500/40"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <PenTool className="w-3.5 h-3.5" />
                <span>Draw</span>
              </button>
              <button
                type="button"
                onClick={() => setSignMode("type")}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition ${
                  signMode === "type"
                    ? "bg-teal-500/20 text-teal-300 font-semibold border border-teal-500/40"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Type className="w-3.5 h-3.5" />
                <span>Type Script</span>
              </button>
            </div>
          </div>

          {signMode === "draw" && (
            <div className="space-y-2">
              <div className="relative border-2 border-dashed border-teal-500/40 rounded-2xl bg-slate-900/90 overflow-hidden">
                <canvas
                  ref={canvasRef}
                  width={500}
                  height={140}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  className="w-full h-36 cursor-crosshair touch-none"
                />
                <div className="absolute bottom-2 right-2 flex items-center gap-2">
                  <div className="flex items-center gap-1 bg-slate-950/80 px-2 py-1 rounded-lg border border-slate-800">
                    {["#0d9488", "#0284c7", "#4f46e5", "#ffffff"].map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setPenColor(color)}
                        className={`w-3.5 h-3.5 rounded-full border transition ${
                          penColor === color ? "scale-125 border-white ring-1 ring-white" : "border-transparent"
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={clearCanvas}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 font-medium transition"
                  >
                    <Eraser className="w-3 h-3" />
                    <span>Clear</span>
                  </button>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 text-center">
                Draw your official signature above using your mouse, trackpad, or stylus.
              </p>
            </div>
          )}

          {signMode === "type" && (
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-700/80 flex items-center justify-center min-h-[120px]">
                <div
                  className="text-2xl lg:text-3xl text-teal-300 tracking-wide"
                  style={{ fontFamily: "'Caveat', 'Dancing Script', cursive" }}
                >
                  {signerName.trim() || "Your Verified Signature"}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 space-y-1.5">
          <label className="text-xs font-semibold text-slate-400">
            Official Seal Type
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              "DocuVault Verified & Sealed",
              "Digitally Signed & Certified",
              "Executive Approval Stamp",
              "Notarized Vault Record",
            ].map((seal) => (
              <button
                key={seal}
                type="button"
                onClick={() => setSealType(seal)}
                className={`p-2 rounded-xl text-left text-xs border transition ${
                  sealType === seal
                    ? "bg-teal-500/15 border-teal-500/50 text-teal-300 font-semibold"
                    : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Award className="w-3 h-3 text-teal-400 shrink-0" />
                  <span className="truncate">{seal}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 p-3 rounded-2xl bg-emerald-950/20 border border-emerald-500/20 flex items-center gap-2.5">
          <Lock className="w-4 h-4 text-emerald-400 shrink-0" />
          <div className="text-[11px] text-emerald-200 leading-snug">
            Applies permanent SHA-256 timestamp certificate, audit log ledger entry, and tamper-evident digital seal.
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!signerName.trim() || isSigning}
            onClick={handleSignDocument}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold transition-all shadow-lg ${
              !signerName.trim() || isSigning
                ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                : "bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 hover:from-emerald-400 hover:to-teal-400 shadow-emerald-500/20 active:scale-95"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{isSigning ? "Sealing Document..." : "Apply Digital Seal & Sign"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
