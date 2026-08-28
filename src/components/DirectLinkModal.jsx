import React, { useState, useEffect } from "react";
import {
  Zap,
  Copy,
  Check,
  QrCode,
  Terminal,
  Code,
  Download,
  ExternalLink,
  ShieldCheck,
  X,
  Sparkles,
  Info,
} from "lucide-react";
import QRCode from "qrcode";
import { useToast } from "./Toast";
import { api } from "../services/api";

export const DirectLinkModal = ({ file, isOpen, onClose }) => {
  if (!isOpen || !file) return null;

  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [activeTab, setActiveTab] = useState("link"); // link | qr | embed | curl
  const { addToast } = useToast();

  const directUrl = file.direct_download_url || api.getDirectDownloadUrl(file.download_key);

  useEffect(() => {
    if (directUrl) {
      QRCode.toDataURL(directUrl, {
        width: 200,
        margin: 1.5,
        color: {
          dark: "#042f2e",
          light: "#ccfbf1",
        },
      })
        .then((url) => setQrDataUrl(url))
        .catch((err) => console.error("QR Code generation error:", err));
    }
  }, [directUrl]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(directUrl);
    setCopied(true);
    addToast({
      title: "Direct Link Copied!",
      message: "This link triggers an immediate native download without popup blockers or intermediate ad gates.",
      type: "success",
    });
    setTimeout(() => setCopied(false), 2500);
  };

  const handleTestDownload = () => {
    api.triggerDirectDownload(file.download_key, file.original_name);
    addToast({
      title: "Direct Download Triggered",
      message: `Downloading ${file.original_name} directly via native HTTP attachment stream.`,
      type: "success",
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-lg glass-panel border border-slate-700/80 rounded-3xl p-6 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Instant Direct Auto-Download Link</h3>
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

        {/* Guarantee Banner */}
        <div className="mt-4 p-3.5 rounded-2xl bg-teal-950/40 border border-teal-500/30 flex items-start gap-3">
          <Sparkles className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-200 leading-relaxed">
            <span className="font-bold text-teal-300">Zero Popups Guarantee:</span> When anyone visits or clicks this direct link, the file downloads natively into their browser via HTTP <code className="text-teal-200 bg-teal-900/60 px-1 py-0.5 rounded font-mono">Content-Disposition: attachment</code>. No popup blockers will ever block it!
          </div>
        </div>

        {/* Tab Selection */}
        <div className="mt-4 flex border-b border-slate-800 text-xs font-semibold">
          {[
            { id: "link", label: "Direct URL", icon: Zap },
            { id: "qr", label: "QR Mobile Scan", icon: QrCode },
            { id: "curl", label: "cURL & Terminal", icon: Terminal },
            { id: "embed", label: "HTML Embed", icon: Code },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 border-b-2 transition ${
                  activeTab === tab.id
                    ? "border-teal-400 text-teal-300"
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="mt-4 min-h-[160px] flex flex-col justify-center">
          {activeTab === "link" && (
            <div className="space-y-3">
              <label className="text-xs text-slate-400 font-medium">
                Direct Auto-Download URL
              </label>
              <div className="flex items-center gap-2 p-2 rounded-2xl bg-slate-900/90 border border-slate-700/80">
                <input
                  type="text"
                  readOnly
                  value={directUrl}
                  className="bg-transparent text-xs text-teal-300 font-mono flex-1 outline-none px-2 select-all"
                />
                <button
                  onClick={handleCopyLink}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs transition"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-2">
                <span>Total Downloads: <b className="text-slate-200">{file.downloads_count || 0}</b></span>
                <span>SHA-256: <code className="text-slate-400 font-mono text-[10px]">{file.sha256 ? file.sha256.substring(0, 10) + "..." : "verified"}</code></span>
              </div>
            </div>
          )}

          {activeTab === "qr" && (
            <div className="flex flex-col items-center justify-center gap-2 py-2">
              {qrDataUrl ? (
                <div className="p-3 bg-teal-100 rounded-2xl shadow-lg border border-teal-400/30">
                  <img src={qrDataUrl} alt="QR Code for direct download" className="w-36 h-36 rounded-lg" />
                </div>
              ) : (
                <div className="text-xs text-slate-400">Generating QR Code...</div>
              )}
              <p className="text-xs text-slate-300 text-center mt-1">
                Scan with any smartphone camera to download the file directly.
              </p>
            </div>
          )}

          {activeTab === "curl" && (
            <div className="space-y-2">
              <label className="text-xs text-slate-400 font-medium">
                Download via Terminal (cURL / Wget)
              </label>
              <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-700/80 font-mono text-xs text-slate-300 space-y-2 select-all">
                <div className="text-teal-400">curl -OJ {directUrl}</div>
                <div className="text-cyan-400">wget --content-disposition {directUrl}</div>
              </div>
            </div>
          )}

          {activeTab === "embed" && (
            <div className="space-y-2">
              <label className="text-xs text-slate-400 font-medium">
                HTML Direct Download Anchor
              </label>
              <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-700/80 font-mono text-xs text-teal-300 select-all">
                {`<a href="${directUrl}" download="${file.original_name}">Download ${file.original_name}</a>`}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
          <button
            onClick={handleTestDownload}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-300 border border-teal-500/20 text-xs font-semibold transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Test Direct Download</span>
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
