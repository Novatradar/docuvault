import React, { useState, useEffect } from "react";
import {
  Vault,
  Search,
  Cloud,
  CloudOff,
  RefreshCw,
  Sliders,
  Shield,
  UploadCloud,
  HardDrive,
  Info,
  CheckCircle,
  Zap,
  Sparkles,
} from "lucide-react";
import { syncManager } from "../services/syncManager";
import { useToast } from "./Toast";

export const Navbar = ({
  searchQuery,
  setSearchQuery,
  onOpenUpload,
  onOpenQueue,
  onOpenAudit,
  stats,
}) => {
  const [syncState, setSyncState] = useState(syncManager.getState());
  const { addToast } = useToast();

  useEffect(() => {
    const unsubscribe = syncManager.subscribe((state) => {
      setSyncState(state);
    });
    return unsubscribe;
  }, []);

  const toggleSimulatedOffline = () => {
    const nextVal = !syncState.isSimulatedOffline;
    syncManager.setSimulatedOffline(nextVal);
    if (nextVal) {
      addToast({
        title: "Offline Mode Simulation Active",
        message: "You can drop files to test offline staging in IndexedDB. Turn off to auto-sync!",
        type: "offline",
      });
    } else {
      addToast({
        title: "Back Online",
        message: "Reconnecting to DocuVault backend. Staged files will sync automatically.",
        type: "sync",
      });
    }
  };

  const handleManualSync = async () => {
    if (syncState.isSyncing) return;
    addToast({
      title: "Sync Started",
      message: "Syncing pending offline uploads to DocuVault...",
      type: "sync",
      duration: 2500,
    });
    await syncManager.syncAll();
  };

  return (
    <header className="sticky top-0 z-30 w-full glass-panel border-b border-slate-800/80 px-4 lg:px-8 py-3.5 flex items-center justify-between gap-4 transition-all">
      {/* Brand / Logo */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="relative group flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-cyan-500 shadow-lg shadow-teal-500/20 text-slate-950 font-black">
          <Vault className="w-5 h-5 text-slate-950 transition-transform group-hover:scale-110" />
          <div className="absolute -inset-0.5 bg-gradient-to-r from-teal-400 to-indigo-500 rounded-xl blur opacity-30 group-hover:opacity-60 transition duration-300"></div>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-extrabold text-base lg:text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-teal-200 bg-clip-text text-transparent">
              Drive DocuVault
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-300 border border-teal-500/30">
              <Sparkles className="w-2.5 h-2.5" /> 5MB Free
            </span>
          </div>
          <p className="hidden md:block text-[11px] text-slate-400 font-medium">
            Direct Auto-Download Links &bull; Offline Staging &bull; Digital Vault
          </p>
        </div>
      </div>

      {/* Global Search Bar */}
      <div className="flex-1 max-w-xl mx-2 lg:mx-6">
        <div className="relative flex items-center">
          <Search className="absolute left-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search vault files, signed contracts, tags, or hashes... (Press / to focus)"
            className="w-full bg-slate-900/90 border border-slate-700/60 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 rounded-xl pl-10 pr-9 py-2 text-xs lg:text-sm text-slate-100 placeholder-slate-500 transition-all outline-none"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 text-xs text-slate-400 hover:text-white"
            >
              &times;
            </button>
          )}
        </div>
      </div>

      {/* Action Controls & Network Status */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Offline Simulator Switch */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="flex flex-col">
            <span className="text-[10px] font-medium text-slate-400">Offline Tester</span>
            <span className="text-[11px] font-semibold text-slate-200">
              {syncState.isSimulatedOffline ? "Simulated Offline" : "Live Network"}
            </span>
          </div>
          <button
            onClick={toggleSimulatedOffline}
            role="switch"
            aria-checked={syncState.isSimulatedOffline}
            title={
              syncState.isSimulatedOffline
                ? "Click to reconnect and sync staged files"
                : "Click to simulate offline mode without disabling Wi-Fi"
            }
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              syncState.isSimulatedOffline ? "bg-amber-500" : "bg-slate-700"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                syncState.isSimulatedOffline ? "translate-x-4" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {/* Network Status Badge */}
        <div
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
            syncState.isOnline
              ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-300"
              : "bg-amber-950/40 border-amber-500/30 text-amber-300 animate-pulse"
          }`}
        >
          {syncState.isSyncing ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
              <span className="hidden sm:inline">Syncing...</span>
            </>
          ) : syncState.isOnline ? (
            <>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="hidden sm:inline">Online</span>
            </>
          ) : (
            <>
              <CloudOff className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Offline (Queue Ready)</span>
            </>
          )}
        </div>

        {/* Offline Queue Button */}
        {syncState.pendingCount > 0 && (
          <button
            onClick={onOpenQueue}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-md shadow-amber-500/20 transition-transform active:scale-95 animate-bounce"
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>{syncState.pendingCount} Pending</span>
          </button>
        )}

        {/* Upload Button */}
        <button
          onClick={onOpenUpload}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 shadow-md shadow-teal-500/20 transition-all active:scale-95"
        >
          <UploadCloud className="w-4 h-4" />
          <span className="hidden sm:inline">Quick Upload</span>
        </button>
      </div>
    </header>
  );
};
