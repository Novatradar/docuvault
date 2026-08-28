import React, { useState } from "react";
import {
  X,
  Download,
  Zap,
  ShieldCheck,
  FileText,
  Calendar,
  HardDrive,
  Eye,
  Award,
  Share2,
} from "lucide-react";
import { api } from "../services/api";
import { useToast } from "./Toast";

export const FilePreviewModal = ({ file, isOpen, onClose, onOpenDirectLink, onOpenSign }) => {
  if (!isOpen || !file) return null;

  const { addToast } = useToast();
  const directUrl = file.direct_download_url || api.getDirectDownloadUrl(file.download_key);
  const previewUrl = file.preview_url || `/uploads/${file.saved_name}`;

  const formatSize = (bytes) => {
    if (!bytes) return "0 B";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  const isImage = file.mime_type?.startsWith("image/") || ["png", "jpg", "jpeg", "gif", "webp", "svg"].some(ext => file.original_name.toLowerCase().endsWith(ext));
  const isPdf = file.mime_type === "application/pdf" || file.original_name.toLowerCase().endsWith(".pdf");
  const isAudio = file.mime_type?.startsWith("audio/") || ["mp3", "wav", "ogg"].some(ext => file.original_name.toLowerCase().endsWith(ext));

  const handleDownload = () => {
    api.triggerDirectDownload(file.download_key, file.original_name);
    addToast({
      title: "Downloading File",
      message: `Direct stream started for ${file.original_name}`,
      type: "success",
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-3xl glass-panel border border-slate-700/80 rounded-3xl p-6 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-teal-500/10 border border-teal-500/30 text-teal-400">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white truncate max-w-md">{file.original_name}</h3>
              <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                <span>{formatSize(file.size)}</span>
                <span>&bull;</span>
                <span>{new Date(file.created_at).toLocaleDateString()}</span>
                <span>&bull;</span>
                <span>{file.downloads_count || 0} downloads</span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Viewer Area */}
        <div className="flex-1 min-h-[300px] my-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-center overflow-auto p-4">
          {isImage ? (
            <img
              src={previewUrl}
              alt={file.original_name}
              className="max-h-[50vh] max-w-full rounded-xl object-contain shadow-md"
            />
          ) : isPdf ? (
            <iframe
              src={`${previewUrl}#toolbar=0`}
              title={file.original_name}
              className="w-full h-[55vh] rounded-xl border border-slate-700/60"
            />
          ) : isAudio ? (
            <div className="p-6 text-center space-y-4">
              <audio controls className="w-full max-w-md">
                <source src={previewUrl} type={file.mime_type} />
                Your browser does not support audio playback.
              </audio>
            </div>
          ) : (
            <div className="text-center p-8 space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-center mx-auto text-teal-400">
                <FileText className="w-8 h-8" />
              </div>
              <h4 className="text-sm font-semibold text-slate-200">{file.original_name}</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Direct binary stream ready. Use direct download or copy link to share.
              </p>
            </div>
          )}
        </div>

        {/* DocuSign Digital Stamp Details if signed */}
        {file.signed_status === "signed" && file.signature_meta && (
          <div className="p-3 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 flex items-center justify-between text-xs mb-4">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <span className="font-semibold text-emerald-300">
                  {file.signature_meta.sealType || "DocuVault Verified & Sealed"}
                </span>
                <div className="text-[11px] text-slate-300">
                  Signed by: <b>{file.signature_meta.signerName}</b> &bull; Certificate ID: <span className="font-mono text-emerald-400">{file.signature_meta.certificateId}</span>
                </div>
              </div>
            </div>
            <span className="text-[10px] text-slate-400">
              {new Date(file.signature_meta.signedAt).toLocaleString()}
            </span>
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
          <div className="text-[11px] font-mono text-slate-400">
            SHA: {file.sha256 ? file.sha256.substring(0, 16) + "..." : "verified"}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onOpenSign(file);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-emerald-300 border border-emerald-500/30 transition"
            >
              <Award className="w-3.5 h-3.5" />
              <span>{file.signed_status === "signed" ? "View / Re-Sign" : "DocuSign Seal"}</span>
            </button>
            <button
              onClick={() => {
                onClose();
                onOpenDirectLink(file);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/40 text-xs font-bold transition"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Direct Link</span>
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs shadow-md shadow-teal-500/20 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
