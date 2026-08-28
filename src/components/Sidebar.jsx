import React from "react";
import {
  FolderLock,
  FileText,
  ShieldCheck,
  Zap,
  CloudUpload,
  Star,
  Activity,
  HardDrive,
  CheckCircle,
  ArrowDownToLine,
  HelpCircle,
  Flame,
  Layers,
} from "lucide-react";

export const Sidebar = ({
  activeTab,
  setActiveTab,
  stats,
  pendingCount,
  onOpenUpload,
  onOpenAudit,
}) => {
  const maxFreePerFile = 5 * 1024 * 1024;
  const totalFreeQuota = (stats && stats.totalFreeTierQuotaBytes) || 50 * 1024 * 1024;
  const usedBytes = (stats && stats.totalBytes) || 0;
  const savedBytes = (stats && stats.totalSavedSpaceBytes) || 0;
  const usedPercent = Math.min(100, Math.round((usedBytes / totalFreeQuota) * 100));

  const formatBytes = (bytes) => {
    if (!bytes || bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const navItems = [
    {
      id: "all",
      label: "My Vault",
      icon: FolderLock,
      badge: stats ? stats.totalFiles : null,
      color: "text-teal-400",
    },
    {
      id: "documents",
      label: "Documents & PDFs",
      icon: FileText,
      color: "text-blue-400",
    },
    {
      id: "signed",
      label: "Signed & Certified",
      icon: ShieldCheck,
      badge: stats ? stats.totalSigned : null,
      color: "text-emerald-400",
    },
    {
      id: "direct",
      label: "Direct 0s Links",
      icon: Zap,
      badge: stats ? stats.totalDownloads + " dl" : null,
      color: "text-amber-400",
    },
    {
      id: "offline",
      label: "Offline Staging Queue",
      icon: CloudUpload,
      badge: pendingCount > 0 ? pendingCount : null,
      badgeColor: "bg-amber-500 text-slate-950 font-bold",
      color: "text-cyan-400",
    },
    {
      id: "starred",
      label: "Starred Items",
      icon: Star,
      color: "text-yellow-400",
    },
  ];

  return (
    <aside className="w-64 lg:w-72 shrink-0 glass-panel border-r border-slate-800/80 p-4 flex flex-col justify-between hidden md:flex min-h-[calc(100vh-65px)]">
      <div className="space-y-6">
        {/* Quick Upload Primary CTA */}
        <button
          onClick={onOpenUpload}
          className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-2xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-bold text-sm shadow-xl shadow-teal-500/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
        >
          <CloudUpload className="w-5 h-5" />
          <span>New 0s Download Link</span>
        </button>

        {/* Navigation Categories */}
        <div className="space-y-1">
          <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Vault Explorer
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs lg:text-sm font-medium transition-all ${
                  isActive
                    ? "bg-teal-500/15 text-teal-300 font-semibold border border-teal-500/30 shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${item.color}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== null && item.badge !== undefined && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full ${
                      item.badgeColor ||
                      "bg-slate-800 text-slate-300 border border-slate-700/60"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Audit Log / Integrity Quick Link */}
        <div className="pt-1">
          <button
            onClick={onOpenAudit}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent hover:border-slate-700/40 transition"
          >
            <div className="flex items-center gap-2.5">
              <Activity className="w-3.5 h-3.5 text-indigo-400" />
              <span>Vault Audit Ledger</span>
            </div>
            <span className="text-[10px] text-indigo-400 font-mono">SHA-256</span>
          </button>
        </div>
      </div>

      {/* Storage & Space Optimization Card */}
      <div className="space-y-3 pt-4 border-t border-slate-800/80">
        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-slate-300 font-medium">
              <HardDrive className="w-3.5 h-3.5 text-teal-400" />
              <span>Server Storage</span>
            </div>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
              Zero-Bloat
            </span>
          </div>

          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-teal-500 to-cyan-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.max(4, usedPercent)}%` }}
            />
          </div>

          <div className="flex justify-between text-[11px] text-slate-400">
            <span>{formatBytes(usedBytes)} on disk</span>
            <span className="font-mono text-slate-400">5 MB/file max</span>
          </div>

          {savedBytes > 0 && (
            <div className="pt-1 text-[10px] text-emerald-400 flex items-center gap-1 font-semibold">
              <Zap className="w-3 h-3 text-amber-400" />
              <span>{formatBytes(savedBytes)} server space saved!</span>
            </div>
          )}
        </div>

        {/* 0-Second Guarantee Badge */}
        <div className="p-3 rounded-xl bg-teal-950/20 border border-teal-500/20 flex items-start gap-2.5">
          <Zap className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-[11px] text-slate-300 leading-snug">
            <span className="font-semibold text-teal-300">0s Direct Links</span> start downloading the exact millisecond receiver clicks, saving maximum server storage.
          </div>
        </div>
      </div>
    </aside>
  );
};
