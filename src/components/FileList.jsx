import React, { useState } from "react";
import {
  LayoutGrid,
  List as ListIcon,
  ArrowUpDown,
  UploadCloud,
  FolderLock,
  Search,
  Filter,
  FileCheck,
  Zap,
} from "lucide-react";
import { FileCard } from "./FileCard";
import { FileRow } from "./FileRow";

export const FileList = ({
  files,
  viewMode,
  setViewMode,
  selectedCategory,
  setSelectedCategory,
  sortBy,
  setSortBy,
  onOpenUpload,
  onOpenPreview,
  onOpenDirectLink,
  onOpenSign,
  onToggleStar,
  onDelete,
}) => {
  const categories = [
    { id: "all", label: "All Files" },
    { id: "document", label: "📄 Documents & PDFs" },
    { id: "image", label: "🖼️ Images" },
    { id: "code", label: "💻 Code" },
    { id: "audio", label: "🎵 Audio" },
    { id: "archive", label: "📦 Archives" },
  ];

  return (
    <div className="space-y-4">
      {/* Control Bar: Categories Filter, Sort, View Toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-2 border-b border-slate-800/80">
        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition ${
                selectedCategory === cat.id
                  ? "bg-teal-500/20 text-teal-300 font-semibold border border-teal-500/40 shadow-sm"
                  : "bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800/60"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Sort & View Options */}
        <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300">
            <ArrowUpDown className="w-3.5 h-3.5 text-teal-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent text-xs text-slate-200 font-medium outline-none cursor-pointer"
            >
              <option value="newest" className="bg-slate-900">Newest Added</option>
              <option value="oldest" className="bg-slate-900">Oldest Added</option>
              <option value="name" className="bg-slate-900">Name (A-Z)</option>
              <option value="size" className="bg-slate-900">Size (Largest)</option>
              <option value="downloads" className="bg-slate-900">Most Downloaded</option>
            </select>
          </div>

          <div className="flex items-center p-0.5 rounded-xl bg-slate-900/80 border border-slate-800">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg transition ${
                viewMode === "grid"
                  ? "bg-teal-500/20 text-teal-300 shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded-lg transition ${
                viewMode === "list"
                  ? "bg-teal-500/20 text-teal-300 shadow"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              title="List Table View"
            >
              <ListIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Files Display */}
      {files.length === 0 ? (
        <div className="text-center py-16 px-4 glass-card rounded-3xl space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center mx-auto text-teal-400">
            <FolderLock className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white">No Files Found in this View</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Vault your documents, contracts, and media (up to 5 MB per file for free) with instant direct auto-download links.
            </p>
          </div>
          <button
            onClick={onOpenUpload}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-bold text-xs shadow-lg shadow-teal-500/20 hover:from-teal-400 hover:to-cyan-400 transition"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload Your First File</span>
          </button>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {files.map((file) => (
            <FileCard
              key={file.id}
              file={file}
              onOpenPreview={onOpenPreview}
              onOpenDirectLink={onOpenDirectLink}
              onOpenSign={onOpenSign}
              onToggleStar={onToggleStar}
              onDelete={onDelete}
            />
          ))}
        </div>
      ) : (
        <div className="glass-card rounded-2xl overflow-hidden overflow-x-auto border border-slate-800">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/80 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">DocuSign Seal</th>
                <th className="py-3 px-4">Size</th>
                <th className="py-3 px-4">Downloads</th>
                <th className="py-3 px-4">Date Vaulted</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {files.map((file) => (
                <FileRow
                  key={file.id}
                  file={file}
                  onOpenPreview={onOpenPreview}
                  onOpenDirectLink={onOpenDirectLink}
                  onOpenSign={onOpenSign}
                  onToggleStar={onToggleStar}
                  onDelete={onDelete}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
