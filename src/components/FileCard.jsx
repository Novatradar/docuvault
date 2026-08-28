import React from "react";
import {
  FileText,
  Image as ImageIcon,
  Code,
  FileArchive,
  Music,
  File,
  Zap,
  Download,
  ShieldCheck,
  Star,
  QrCode,
  Eye,
  Trash2,
  Copy,
  Check,
  Award,
  Flame,
  HardDriveDownload,
} from "lucide-react";
import { api } from "../services/api";
import { useToast } from "./Toast";

export const FileCard = ({
  file,
  onOpenPreview,
  onOpenDirectLink,
  onOpenSign,
  onToggleStar,
  onDelete,
}) => {
  const { addToast } = useToast();
  const [copied, setCopied] = React.useState(false);

  const formatSize = (bytes) => {
    if (!bytes) return "0 B";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  const getFileIcon = () => {
    const ext = file.original_name.split(".").pop().toLowerCase();
    const mime = file.mime_type || "";

    if (ext === "pdf") return { icon: FileText, color: "text-rose-400 bg-rose-500/10 border-rose-500/30" };
    if (mime.startsWith("image/") || ["png", "jpg", "jpeg", "gif", "webp", "svg"].includes(ext)) {
      return { icon: ImageIcon, color: "text-sky-400 bg-sky-500/10 border-sky-500/30" };
    }
    if (["js", "jsx", "ts", "tsx", "html", "css", "json", "py"].includes(ext)) {
      return { icon: Code, color: "text-amber-400 bg-amber-500/10 border-amber-500/30" };
    }
    if (mime.startsWith("audio/") || ["mp3", "wav", "ogg"].includes(ext)) {
      return { icon: Music, color: "text-purple-400 bg-purple-500/10 border-purple-500/30" };
    }
    if (["zip", "tar", "gz", "rar", "7z"].includes(ext)) {
      return { icon: FileArchive, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30" };
    }
    return { icon: File, color: "text-teal-400 bg-teal-500/10 border-teal-500/30" };
  };

  const { icon: FileIcon, color: iconStyle } = getFileIcon();

  const handleCopyDirectLink = (e) => {
    e.stopPropagation();
    const url = file.direct_download_url || api.getDirectDownloadUrl(file.download_key);
    navigator.clipboard.writeText(url);
    setCopied(true);
    addToast({
      title: "0s Auto-Download Link Copied!",
      message: "Receiver clicks link -> file streams in 0 seconds with zero popups and auto-purges from server to save space.",
      type: "success",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleInstantDownload = (e) => {
    e.stopPropagation();
    api.triggerDirectDownload(file.download_key, file.original_name);
    addToast({
      title: "0s Stream Triggered",
      message: `Directly streaming ${file.original_name} natively via attachment stream.`,
      type: "success",
    });
  };

  const isSigned = file.signed_status === "signed" || file.signed_status === "certified";

  return (
    <div
      onClick={() => onOpenPreview(file)}
      className="group relative glass-card rounded-2xl p-4 transition-all duration-300 hover:shadow-xl hover:shadow-teal-500/5 hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between"
    >
      <div>
        {/* Top bar: Icon, Tag, Star */}
        <div className="flex items-start justify-between gap-2">
          <div className={`p-2.5 rounded-xl border ${iconStyle} shadow-sm`}>
            <FileIcon className="w-5 h-5" />
          </div>

          <div className="flex items-center gap-1.5">
            {file.burn_after_download && (
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1" title="Zero-Storage: Auto-Purges post download to save server space">
                <Zap className="w-2.5 h-2.5" /> 0s SpaceSaver
              </span>
            )}

            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleStar(file.id);
              }}
              className={`p-1.5 rounded-lg transition ${
                file.starred
                  ? "text-yellow-400 bg-yellow-400/10"
                  : "text-slate-500 hover:text-yellow-400 hover:bg-slate-800"
              }`}
            >
              <Star className={`w-4 h-4 ${file.starred ? "fill-yellow-400" : ""}`} />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(file.id, file.original_name);
              }}
              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition opacity-0 group-hover:opacity-100"
              title="Delete File"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* File Name & Details */}
        <div className="mt-3 space-y-1">
          <h4 className="text-xs font-bold text-slate-100 group-hover:text-teal-300 transition-colors truncate" title={file.original_name}>
            {file.original_name}
          </h4>
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>{formatSize(file.size)}</span>
            <span>{new Date(file.created_at).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Status / DocuSign Seal Badge */}
        {isSigned ? (
          <div className="mt-2.5 p-1.5 px-2 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between text-[10px]">
            <div className="flex items-center gap-1.5 text-emerald-300 font-semibold truncate">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
              <span className="truncate">Sealed: {file.signature_meta?.signerName || "Verified"}</span>
            </div>
            <span className="font-mono text-[9px] text-emerald-400/80">CERT</span>
          </div>
        ) : file.is_purged_from_server ? (
          <div className="mt-2.5 p-1 px-2 rounded-xl bg-teal-950/40 border border-teal-500/30 text-[10px] text-teal-300 flex items-center justify-between">
            <span>Server Space Saved</span>
            <span className="font-bold">0 MB Disk</span>
          </div>
        ) : (
          <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-400">
            <span>Downloads: <b className="text-slate-200">{file.downloads_count || 0}</b></span>
            <span className="text-teal-400 font-medium">0s Direct Link</span>
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-1.5">
        <button
          onClick={handleCopyDirectLink}
          className={`flex-1 flex items-center justify-center gap-1 py-1.5 px-2 rounded-xl text-xs font-bold transition shadow-sm ${
            copied
              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
              : "bg-teal-500/15 hover:bg-teal-500/25 text-teal-300 border border-teal-500/30"
          }`}
          title="Copy 0-Second Direct Auto-Download Link (No Popups)"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Zap className="w-3.5 h-3.5 text-amber-400" />}
          <span className="truncate">{copied ? "Copied!" : "0s Link"}</span>
        </button>

        <button
          onClick={handleInstantDownload}
          className="p-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 transition"
          title="Instant 0s Download Stream"
        >
          <Download className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpenSign(file);
          }}
          className="p-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-emerald-300 border border-slate-700/60 transition"
          title="DocuSign Digital Seal"
        >
          <Award className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpenDirectLink(file);
          }}
          className="p-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-amber-300 border border-slate-700/60 transition"
          title="QR Code & Embed Link"
        >
          <QrCode className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
