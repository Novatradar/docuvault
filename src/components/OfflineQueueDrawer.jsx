import React, { useState, useEffect } from "react";
import {
  CloudUpload,
  Cloud,
  CloudOff,
  RefreshCw,
  X,
  Trash2,
  CheckCircle2,
  AlertCircle,
  File,
  HardDrive,
} from "lucide-react";
import { syncManager } from "../services/syncManager";
import { useToast } from "./Toast";

export const OfflineQueueDrawer = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const [syncState, setSyncState] = useState(syncManager.getState());
  const { addToast } = useToast();

  useEffect(() => {
    const unsub = syncManager.subscribe((state) => {
      setSyncState(state);
    });
    return unsub;
  }, []);

  const formatSize = (bytes) => {
    if (!bytes) return "0 B";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  const handleSyncAll = async () => {
    if (syncState.isSyncing) return;
    addToast({
      title: "Syncing Queue",
      message: `Uploading ${syncState.pendingCount} offline staged files...`,
      type: "sync",
    });
    await syncManager.syncAll();
  };

  const handleCancelItem = async (id, name) => {
    await syncManager.cancelPending(id);
    addToast({
      title: "Removed from Offline Queue",
      message: `${name} has been discarded.`,
      type: "info",
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-md h-full glass-panel border-l border-slate-800 p-6 flex flex-col justify-between shadow-2xl">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                <Cloud className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Offline Staging Queue</h3>
                <p className="text-xs text-slate-400">
                  {syncState.pendingCount} file(s) waiting in IndexedDB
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

          {/* Network Banner */}
          <div
            className={`mt-4 p-3 rounded-2xl border text-xs flex items-center justify-between ${
              syncState.isOnline
                ? "bg-emerald-950/30 border-emerald-500/30 text-emerald-300"
                : "bg-amber-950/30 border-amber-500/30 text-amber-300"
            }`}
          >
            <div className="flex items-center gap-2">
              {syncState.isOnline ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <CloudOff className="w-4 h-4 text-amber-400" />
              )}
              <span>{syncState.isOnline ? "Network Connected & Ready" : "Currently Offline / Staged Locally"}</span>
            </div>
          </div>

          {/* Queue Items */}
          <div className="mt-4 space-y-2 max-h-[calc(100vh-280px)] overflow-y-auto pr-1">
            {syncState.pendingQueue.length === 0 ? (
              <div className="text-center py-12 space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-500">
                  <CheckCircle2 className="w-6 h-6 text-teal-400" />
                </div>
                <p className="text-xs font-semibold text-slate-300">All Files Synced</p>
                <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                  Files uploaded while offline will appear here and sync automatically when internet resumes.
                </p>
              </div>
            ) : (
              syncState.pendingQueue.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between text-xs space-x-2"
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <File className="w-4 h-4 text-teal-400 shrink-0" />
                    <div className="truncate">
                      <div className="text-slate-200 font-medium truncate">{item.name}</div>
                      <div className="text-[10px] text-slate-400">
                        {formatSize(item.size)} &bull; {new Date(item.queuedAt).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider ${
                        item.status === "syncing"
                          ? "bg-cyan-500/20 text-cyan-300 animate-pulse"
                          : item.status === "failed"
                          ? "bg-rose-500/20 text-rose-300"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {item.status}
                    </span>
                    <button
                      onClick={() => handleCancelItem(item.id, item.name)}
                      className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800"
                      title="Discard file"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-800 space-y-2">
          <button
            disabled={syncState.pendingQueue.length === 0 || syncState.isSyncing || !syncState.isOnline}
            onClick={handleSyncAll}
            className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition ${
              syncState.pendingQueue.length === 0 || syncState.isSyncing || !syncState.isOnline
                ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                : "bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 hover:from-teal-400 hover:to-cyan-400 shadow-teal-500/20"
            }`}
          >
            {syncState.isSyncing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Syncing In Progress...</span>
              </>
            ) : (
              <>
                <CloudUpload className="w-4 h-4" />
                <span>Sync All Pending Files</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
