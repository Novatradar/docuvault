import React from "react";
import { Activity, X, ShieldCheck, Download, FilePlus, Trash2, Award } from "lucide-react";

export const AuditLogDrawer = ({ isOpen, onClose, stats }) => {
  if (!isOpen) return null;

  const logs = (stats && stats.recentAuditLogs) || [];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-md h-full glass-panel border-l border-slate-800 p-6 flex flex-col justify-between shadow-2xl">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Vault Audit Ledger</h3>
                <p className="text-xs text-slate-400">Tamper-evident transaction logs</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Logs List */}
          <div className="mt-4 space-y-2.5 max-h-[calc(100vh-140px)] overflow-y-auto pr-1">
            {logs.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                No recent transactions recorded in the ledger.
              </div>
            ) : (
              logs.map((log) => {
                let Icon = Activity;
                let badgeColor = "text-teal-400 bg-teal-500/10 border-teal-500/30";

                if (log.action === "DOCUMENT_SIGNED") {
                  Icon = Award;
                  badgeColor = "text-emerald-400 bg-emerald-500/10 border-emerald-500/30";
                } else if (log.action === "FILE_DOWNLOADED") {
                  Icon = Download;
                  badgeColor = "text-amber-400 bg-amber-500/10 border-amber-500/30";
                } else if (log.action === "FILE_DELETED") {
                  Icon = Trash2;
                  badgeColor = "text-rose-400 bg-rose-500/10 border-rose-500/30";
                } else if (log.action === "FILE_UPLOADED") {
                  Icon = FilePlus;
                  badgeColor = "text-cyan-400 bg-cyan-500/10 border-cyan-500/30";
                }

                return (
                  <div
                    key={log.id}
                    className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5 text-slate-400" />
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border ${badgeColor}`}>
                          {log.action}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="text-slate-200 font-medium truncate pt-1">
                      {log.filename}
                    </div>
                    {log.signer && (
                      <div className="text-[11px] text-emerald-300 font-medium">
                        Signer: {log.signer} (Cert: {log.certificateId})
                      </div>
                    )}
                    {log.sha256 && (
                      <div className="text-[9px] text-slate-400 font-mono truncate">
                        SHA: {log.sha256}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
