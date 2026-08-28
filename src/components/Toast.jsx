import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, Info, X, Cloud, CloudOff, ShieldCheck } from "lucide-react";

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback(({ title, message, type = "info", duration = 4000 }) => {
    const id = Date.now() + "_" + Math.random().toString(36).substr(2, 5);
    setToasts((prev) => [...prev, { id, title, message, type, duration }]);

    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-md w-full pointer-events-none px-4">
        {toasts.map((toast) => {
          let Icon = Info;
          let borderClass = "border-teal-500/30";
          let bgClass = "bg-slate-900/95";
          let textClass = "text-teal-400";

          if (toast.type === "success") {
            Icon = CheckCircle2;
            borderClass = "border-emerald-500/40";
            textClass = "text-emerald-400";
          } else if (toast.type === "error") {
            Icon = AlertCircle;
            borderClass = "border-rose-500/40";
            textClass = "text-rose-400";
          } else if (toast.type === "offline") {
            Icon = CloudOff;
            borderClass = "border-amber-500/40";
            textClass = "text-amber-400";
          } else if (toast.type === "sync") {
            Icon = Cloud;
            borderClass = "border-cyan-500/40";
            textClass = "text-cyan-400";
          } else if (toast.type === "signed") {
            Icon = ShieldCheck;
            borderClass = "border-indigo-500/40";
            textClass = "text-indigo-400";
          }

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border ${borderClass} ${bgClass} backdrop-blur-xl shadow-2xl transition-all duration-300 transform translate-y-0 animate-in fade-in slide-in-from-bottom-5`}
            >
              <div className={`mt-0.5 shrink-0 ${textClass}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                {toast.title && (
                  <h4 className="text-sm font-semibold text-white tracking-wide">
                    {toast.title}
                  </h4>
                )}
                {toast.message && (
                  <p className="text-xs text-slate-300 mt-0.5 leading-relaxed break-words">
                    {toast.message}
                  </p>
                )}
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
};
