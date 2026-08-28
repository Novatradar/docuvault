import React, { useState, useRef } from "react";
import {
  UploadCloud,
  X,
  FileCheck,
  AlertTriangle,
  CloudOff,
  Sparkles,
  ShieldCheck,
  File,
  Flame,
  Zap,
  HardDriveDownload,
} from "lucide-react";
import { syncManager } from "../services/syncManager";
import { useToast } from "./Toast";
import { api } from "../services/api";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB in bytes

export const DropzoneModal = ({ isOpen, onClose, onUploadComplete }) => {
  if (!isOpen) return null;

  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [errorBanner, setErrorBanner] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [selectedTag, setSelectedTag] = useState("document");
  const [zeroStorageMode, setZeroStorageMode] = useState(true); // Default true to save server space!
  const fileInputRef = useRef(null);
  const { addToast } = useToast();

  const syncState = syncManager.getState();
  const isEffectivelyOnline = syncState.isOnline && !syncState.isSimulatedOffline;

  const handleFiles = (files) => {
    setErrorBanner(null);
    const valid = [];
    const oversized = [];

    Array.from(files).forEach((file) => {
      if (file.size > MAX_FILE_SIZE) {
        oversized.push(file);
      } else {
        valid.push(file);
      }
    });

    if (oversized.length > 0) {
      const names = oversized
        .map((f) => `${f.name} (${(f.size / (1024 * 1024)).toFixed(2)} MB)`)
        .join(", ");
      setErrorBanner(
        `The following file(s) exceed the 5 MB free hosting limit: ${names}. Free tier accepts up to 5 MB per file.`
      );
    }

    if (valid.length > 0) {
      setSelectedFiles((prev) => [...prev, ...valid]);
    }
  };

  const onDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const onDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const onDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const onDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  const handleProcessUpload = async () => {
    if (selectedFiles.length === 0) return;
    setUploading(true);
    setErrorBanner(null);

    try {
      if (!isEffectivelyOnline) {
        for (const file of selectedFiles) {
          await syncManager.queueUpload(file, {
            tags: [selectedTag],
            storageMode: zeroStorageMode ? "zero_storage" : "persistent",
          });
        }
        addToast({
          title: "Staged Locally in Offline Vault",
          message: `${selectedFiles.length} file(s) stored in your device IndexedDB. 0 bytes cloud space used!`,
          type: "offline",
          duration: 5000,
        });
        setSelectedFiles([]);
        onClose();
        if (onUploadComplete) onUploadComplete();
      } else {
        const result = await api.uploadFiles(selectedFiles, {
          tags: [selectedTag],
          storageMode: zeroStorageMode ? "zero_storage" : "persistent",
          burnAfterDownload: zeroStorageMode,
        });
        addToast({
          title: zeroStorageMode ? "Zero-Storage Link Created!" : "Files Vaulted Successfully",
          message: zeroStorageMode
            ? `${selectedFiles.length} file(s) ready with 0-second direct download. Server space automatically saved on download!`
            : `${selectedFiles.length} file(s) hosted in permanent vault.`,
          type: "success",
        });
        setSelectedFiles([]);
        onClose();
        if (onUploadComplete) onUploadComplete();
      }
    } catch (err) {
      setErrorBanner(err.message || "Failed to upload file(s)");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-xl glass-panel border border-slate-700/80 rounded-3xl p-6 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-teal-500/10 border border-teal-500/30 text-teal-400">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Vault File & Generate 0s Link</h3>
              <p className="text-xs text-slate-400">
                Free hosting up to 5 MB &bull; 0s direct streaming link &bull; Zero server bloat
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Zero-Storage Space Optimization Card */}
        <div className="mt-4 p-3.5 rounded-2xl bg-gradient-to-r from-teal-950/50 to-indigo-950/40 border border-teal-500/30 flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="p-1.5 rounded-lg bg-teal-500/20 text-teal-300 mt-0.5">
              <Zap className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-2">
                <span>Zero-Server-Storage Optimization</span>
                <span className="text-[10px] bg-teal-500/20 text-teal-300 px-2 py-0.5 rounded-full border border-teal-500/30 font-semibold">
                  Saves 100% Server Space
                </span>
              </div>
              <p className="text-[11px] text-slate-300 leading-snug mt-0.5">
                Recipient gets 0-second instant download. File auto-purges from server post-download to keep server disk at 0 MB!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setZeroStorageMode(!zeroStorageMode)}
            role="switch"
            aria-checked={zeroStorageMode}
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              zeroStorageMode ? "bg-teal-500" : "bg-slate-700"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                zeroStorageMode ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {/* Offline notice if disconnected */}
        {!isEffectivelyOnline && (
          <div className="mt-3 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
            <CloudOff className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-200">
              <span className="font-semibold">Offline Mode:</span> File is securely held locally in your browser IndexedDB (0 cloud bytes used).
            </div>
          </div>
        )}

        {/* Error message */}
        {errorBanner && (
          <div className="mt-3 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="text-xs text-rose-200 leading-relaxed">{errorBanner}</div>
          </div>
        )}

        {/* Drop Area */}
        <div
          onDragEnter={onDragEnter}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`mt-4 border-2 border-dashed rounded-2xl p-7 text-center cursor-pointer transition-all ${
            dragActive
              ? "border-teal-400 bg-teal-500/10 scale-[1.01]"
              : "border-slate-700/80 bg-slate-900/40 hover:border-teal-500/50 hover:bg-slate-900/80"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                handleFiles(e.target.files);
              }
            }}
          />
          <div className="flex flex-col items-center gap-2">
            <div className="p-3 rounded-2xl bg-slate-800/80 text-teal-400 border border-slate-700/60 shadow-inner">
              <UploadCloud className="w-7 h-7" />
            </div>
            <div className="text-sm font-semibold text-slate-200">
              Drag & drop files, or <span className="text-teal-400 underline underline-offset-2">browse device</span>
            </div>
            <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
              <span>Max 5 MB per file</span>
              <span>&bull;</span>
              <span>Direct 0s Auto-Download link generated</span>
            </div>
          </div>
        </div>

        {/* Selected Files List */}
        {selectedFiles.length > 0 && (
          <div className="mt-3 max-h-32 overflow-y-auto space-y-1.5 pr-1">
            <div className="text-xs font-semibold text-slate-400 flex justify-between px-1">
              <span>Selected ({selectedFiles.length})</span>
              <span>
                Total: {formatSize(selectedFiles.reduce((a, b) => a + b.size, 0))}
              </span>
            </div>
            {selectedFiles.map((file, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-2 rounded-xl bg-slate-900/80 border border-slate-800 text-xs"
              >
                <div className="flex items-center gap-2 truncate pr-2">
                  <File className="w-4 h-4 text-teal-400 shrink-0" />
                  <span className="text-slate-200 font-medium truncate">{file.name}</span>
                  <span className="text-[10px] text-slate-400 shrink-0">
                    ({formatSize(file.size)})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(i)}
                  className="text-slate-500 hover:text-rose-400 p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Footer Actions */}
        <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
            <span>SHA-256 Verified Stream</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={selectedFiles.length === 0 || uploading}
              onClick={handleProcessUpload}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-lg ${
                selectedFiles.length === 0 || uploading
                  ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 hover:from-teal-400 hover:to-cyan-400 shadow-teal-500/20"
              }`}
            >
              {uploading
                ? "Processing..."
                : `Create 0s Link for ${selectedFiles.length} File(s)`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
