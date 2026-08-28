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
} from "lucide-react";
import { api } from "../services/api";
import { useToast } from "./Toast";

export const FileRow = ({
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

    if (ext === "pdf") return { icon: FileText, color: "text-rose-400" };
    if (mime.startsWith("image/")) return { icon: ImageIcon, color: "text-sky-400" };
    if (["js", "jsx", "ts", "tsx", "html", "css", "py"].includes(ext)) return { icon: Code, color: "text-amber-400" };
    if (mime.startsWith("audio/")) return { icon: Music, color: "text-purple-400" };
    return { icon: File, color: "text-teal-400" };
  };

  const { icon: FileIcon, color: iconColor } = getFileIcon();

  const handleCopyDirectLink = (e) => {
    e.stopPropagation();
    const url = file.direct_download_url || api.getDirectDownloadUrl(file.download_key);
    navigator.clipboard.writeText(url);
    setCopied(true);
    addToast({
      title: "Direct Auto-Download Link Copied!",
      message: "This link triggers an immediate native download without popup blockers.",
      type: "success",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleInstantDownload = (e) => {
    e.stopPropagation();
    api.triggerDirectDownload(file.download_key, file.original_name);
  };

  const isSigned = file.signed_status === "signed" || file.signed_status === "certified";

  return (
    <tr
      onClick={() => onOpenPreview(file)}
      className="group border-b border-slate-800/80 hover:bg-slate-900/60 transition cursor-pointer text-xs"
    >
      {/* Star & Name */}
      <td className="py-3 px-4 flex items-center gap-3 truncate max-w-xs">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleStar(file.id);
          }}
          className={`p-1 rounded transition ${
            file.starred ? "text-yellow-400" : "text-slate-600 hover:text-yellow-400"
          }`}
        >
          <Star className={`w-4 h-4 ${file.starred ? "fill-yellow-400" : ""}`} />
        </button>
        <FileIcon className={`w-4 h-4 ${iconColor} shrink-0`} />
        <span className="text-slate-200 font-medium truncate group-hover:text-teal-300">
          {file.original_name}
        </span>
      </td>

      {/* DocuSign Status */}
      <td className="py-3 px-4">
        {isSigned ? (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            <span>Sealed</span>
          </span>
        ) : (
          <span className="text-slate-500 text-[11px]">&mdash;</span>
        )}
      </td>

      {/* Size */}
      <td className="py-3 px-4 text-slate-400 font-mono">
        {formatSize(file.size)}
      </td>

      {/* Downloads */}
      <td className="py-3 px-4 text-slate-300 font-semibold">
        {file.downloads_count || 0}
      </td>

      {/* Date */}
      <td className="py-3 px-4 text-slate-400">
        {new Date(file.created_at).toLocaleDateString()}
      </td>

      {/* Direct Auto-Download Action */}
      <td className="py-3 px-4 text-right">
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={handleCopyDirectLink}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 text-teal-300 border border-teal-500/30 font-bold transition text-[11px]"
            title="Copy Direct Auto-Download Link (No Popups)"
          >
            {copied ? <Check className="w-3 h-3" /> : <Zap className="w-3 h-3 text-amber-400" />}
            <span>{copied ? "Copied" : "Direct Link"}</span>
          </button>

          <button
            onClick={handleInstantDownload}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            title="Direct Download"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenSign(file);
            }}
            className="p-1 rounded-lg text-slate-400 hover:text-emerald-300 hover:bg-slate-800 transition"
            title="DocuSign Seal"
          >
            <Award className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenDirectLink(file);
            }}
            className="p-1 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-slate-800 transition"
            title="QR Code"
          >
            <QrCode className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(file.id, file.original_name);
            }}
            className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition"
            title="Delete"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );
};
