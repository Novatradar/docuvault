import React, { useState, useRef, useEffect } from "react";
import {
  Plus,
  X,
  Copy,
  Check,
  Calendar,
  CloudOff,
  File,
  Sparkles,
  Award,
  RotateCcw,
  ShieldCheck,
  Zap,
  Lock,
  ArrowRight,
  CheckCircle2,
  Building2,
  Users,
  FileText,
  Clock,
  ExternalLink,
  ChevronRight,
  Shield,
  Key,
  Mail,
  User,
  HeartHandshake,
  CheckCircle,
  Menu,
} from "lucide-react";
import { api } from "./services/api";
import { cryptoEngine } from "./services/crypto";
import { offlineDb } from "./services/offlineDb";

const STORAGE_KEY = "docuvault_active_transfer_v1";
const USER_KEY = "docuvault_registered_user_v1";

// Authentic App Icons for Direct Share
const GmailIcon = () => (
  <svg viewBox="0 0 48 48" className="w-8 h-8 sm:w-9 sm:h-9 drop-shadow-sm">
    <path fill="#4caf50" d="M45,16.2l-5,2.75l-5,4.75L35,40h7c1.657,0,3-1.343,3-3V16.2z"/>
    <path fill="#1e88e5" d="M3,16.2l5,2.75l5,4.75L13,40H6c-1.657,0-3-1.343-3-3V16.2z"/>
    <polygon fill="#e53935" points="35,11.2 24,19.45 13,11.2 12,17 13,23.7 24,31.95 35,23.7 36,17"/>
    <path fill="#c62828" d="M3,12.298V16.2l10,7.5V11.2L8.714,7.747C6.883,6.374,4.288,7.037,3.274,9.065C3.097,9.419,3,9.814,3,10.214"/>
    <path fill="#fbc02d" d="M45,12.298V16.2l-10,7.5V11.2l4.286-3.453c1.831-1.373,4.426-0.71,5.44,1.318C44.903,9.419,45,9.814,45,10.214"/>
  </svg>
);

const TelegramIcon = () => (
  <svg viewBox="0 0 48 48" className="w-8 h-8 sm:w-9 sm:h-9 drop-shadow-sm">
    <circle cx="24" cy="24" r="21" fill="#29b6f6"/>
    <path fill="#fff" d="M33.95 15l-3.73 17.65c-.28 1.25-1.02 1.56-2.07.97l-5.71-4.21-2.76 2.66c-.3.31-.57.57-1.16.57l.41-5.83 10.6-9.58c.46-.41-.1-.64-.71-.23l-13.1 8.25-5.65-1.77c-1.23-.38-1.25-1.23.26-1.82l22.1-8.52c1.02-.37 1.92.25 1.52 1.86z"/>
  </svg>
);

const WhatsAppIcon = () => (
  <svg viewBox="0 0 48 48" className="w-8 h-8 sm:w-9 sm:h-9 drop-shadow-sm">
    <circle cx="24" cy="24" r="21" fill="#4caf50"/>
    <path fill="#fff" d="M35.45 28.5c-.56-.28-3.32-1.64-3.83-1.83-.51-.19-.88-.28-1.25.28-.37.56-1.44 1.83-1.76 2.2-.32.37-.65.42-1.21.14-.56-.28-2.36-.87-4.49-2.78-1.66-1.48-2.78-3.31-3.11-3.87-.32-.56-.03-.86.25-1.14.25-.25.56-.65.84-.98.28-.32.37-.56.56-.93.19-.37.09-.7-.05-.98-.14-.28-1.25-3.02-1.71-4.14-.45-1.09-.91-.94-1.25-.96-.32-.02-.7-.02-1.07-.02-.37 0-.98.14-1.49.7-.51.56-1.96 1.91-1.96 4.67 0 2.75 2 5.41 2.28 5.78.28.37 3.94 6.02 9.55 8.44 1.33.58 2.37.92 3.18 1.18 1.34.43 2.56.37 3.52.22 1.07-.16 3.32-1.36 3.78-2.67.47-1.31.47-2.43.33-2.67-.14-.24-.51-.38-1.07-.66z"/>
  </svg>
);

const FacebookIcon = () => (
  <svg viewBox="0 0 48 48" className="w-8 h-8 sm:w-9 sm:h-9 drop-shadow-sm">
    <circle cx="24" cy="24" r="21" fill="#1877f2"/>
    <path fill="#fff" d="M26.5 37v-12h4l.6-4.7h-4.6v-3c0-1.4.4-2.3 2.4-2.3h2.5V10.8c-.4-.1-1.9-.2-3.6-.2-3.6 0-6 2.2-6 6.2v3.5h-4v4.7h4V37h4.7z"/>
  </svg>
);

const LinkedinIcon = () => (
  <svg viewBox="0 0 48 48" className="w-8 h-8 sm:w-9 sm:h-9 drop-shadow-sm">
    <rect width="42" height="42" x="3" y="3" rx="8" fill="#0077b5"/>
    <path fill="#fff" d="M12.5 19.5h5V35h-5zM15 12.5c-1.6 0-2.8 1.2-2.8 2.7 0 1.4 1.2 2.7 2.8 2.7s2.8-1.2 2.8-2.7c0-1.5-1.2-2.7-2.8-2.7zM20.5 19.5h4.8v2.1h.1c.7-1.3 2.4-2.6 4.9-2.6 5.2 0 6.2 3.4 6.2 7.9V35h-5v-7.3c0-1.7 0-4-2.4-4s-2.8 1.9-2.8 3.9V35h-5v-15.5z"/>
  </svg>
);

const XIcon = () => (
  <svg viewBox="0 0 48 48" className="w-8 h-8 sm:w-9 sm:h-9 drop-shadow-sm">
    <rect width="42" height="42" x="3" y="3" rx="8" fill="#000000"/>
    <path fill="#fff" d="M28.3 12h4.5l-9.8 11.2 11.5 15.3H25.4l-7.1-9.3-8.1 9.3H5.7l10.5-12L5.2 12h9.3l6.4 8.5L28.3 12zm-1.6 23.8h2.5L14.4 14.6h-2.7L26.7 35.8z"/>
  </svg>
);

// DocuSign Styled Brand Logo
export const DocuSignStyleLogo = () => (
  <div className="flex items-center gap-2 select-none group cursor-pointer">
    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#130032] flex items-center justify-center text-white shadow-md relative overflow-hidden group-hover:scale-105 transition">
      <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#ffc72c] absolute top-1.5 right-1.5"></div>
      <span className="font-extrabold text-base sm:text-lg text-white font-sans tracking-tighter">d</span>
    </div>
    <div className="flex flex-col">
      <div className="flex items-center gap-1">
        <span className="font-extrabold text-lg sm:text-xl tracking-tight text-[#130032] leading-none">
          docuvault
        </span>
        <span className="text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#ffc72c] text-[#130032] uppercase tracking-wider">
          PRO
        </span>
      </div>
      <span className="text-[9px] sm:text-[10px] font-bold text-slate-500 tracking-wider">
        by LiteFlash &bull; Austin, Texas
      </span>
    </div>
  </div>
);

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export function App() {
  const [view, setView] = useState("upload");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [files, setFiles] = useState([]);
  const [senderName, setSenderName] = useState("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Mobile menu state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Result state
  const [resultLink, setResultLink] = useState("");
  const [resultSender, setResultSender] = useState("");
  const [resultTitle, setResultTitle] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [copied, setCopied] = useState(false);

  // Modals & Registration state
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [registeredUser, setRegisteredUser] = useState(null);
  const [regSuccess, setRegSuccess] = useState(false);
  const [regError, setRegError] = useState("");
  const [regLoading, setRegLoading] = useState(false);

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);
  const [newsletterError, setNewsletterError] = useState("");

  const [showTermsModal, setShowTermsModal] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const fileInputRef = useRef(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.link) {
          setResultLink(parsed.link);
          setResultSender(parsed.sender || "DocuVault User");
          setResultTitle(parsed.title || "File Transfer");
          setExpiresAt(parsed.expiresAt || "");
          offlineDb.clearDraft().catch(() => {});
      setView("success");
        }
      }

      const savedUser = localStorage.getItem(USER_KEY);
      if (savedUser) {
        setRegisteredUser(JSON.parse(savedUser));
      }

      // Check for temporary offline draft in IndexedDB
      offlineDb.getDraft().then((draft) => {
        if (draft && draft.fileBlob && !saved) {
          const restoredFile = new File([draft.fileBlob], draft.name, { type: draft.type });
          setFiles([restoredFile]);
          if (draft.senderName) setSenderName(draft.senderName);
          if (draft.title) setTitle(draft.title);
          if (draft.message) setMessage(draft.message);
        }
      }).catch((err) => console.warn("IndexedDB draft read:", err));
    } catch (e) {
      console.warn("Could not parse saved state:", e);
    }
  }, []);

  const formatSize = (bytes) => {
    if (!bytes) return "0 KB";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  const totalBytes = files.reduce((acc, f) => acc + (f.size || 0), 0);

  const handleAddFiles = (newFiles) => {
    setErrorMessage("");
    const valid = [];
    let oversized = false;

    Array.from(newFiles).forEach((f) => {
      if (f.size > MAX_FILE_SIZE) {
        oversized = true;
      } else {
        valid.push(f);
      }
    });

    if (oversized) {
      setErrorMessage("File exceeds the 5 MB limit. Please select files under 5 MB.");
    }

    if (valid.length > 0) {
      setFiles([valid[0]]);
      // Immediately store in browser's local IndexedDB
      offlineDb.saveDraft({
        file: valid[0],
        senderName,
        title,
        message
      }).catch((e) => console.warn("IndexedDB save draft error:", e));
    }
  };

  const handleRemoveFile = (index) => {
    setFiles([]);
    offlineDb.clearDraft().catch((e) => console.warn("IndexedDB clear draft:", e));
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleAddFiles(e.dataTransfer.files);
    }
  };

  const handleTransfer = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (files.length === 0) {
      setErrorMessage("Please select at least one file to transfer.");
      return;
    }
    if (!agreedTerms) {
      setErrorMessage("Please accept the Terms & Conditions to generate your link.");
      return;
    }

    setErrorMessage("");
    setIsUploading(true);
    setUploadProgress(15);

    const progressTimer = setInterval(() => {
      setUploadProgress((prev) => (prev >= 85 ? 85 : prev + 15));
    }, 80);

    try {
      const primaryFile = files[0];

      // Pure client isolation encryption
      const key = await cryptoEngine.generateKey();
      const exportedKeyBase64 = await cryptoEngine.exportKeyToBase64(key);
      const encryptedPackage = await cryptoEngine.encryptFile(primaryFile, key);

      // Store in offline vault
      await offlineDb.addPendingUpload(primaryFile, {
        tags: ["secured", "tamper-proof"],
        customNotes: title.trim(),
      });

      // Upload protected package
      const res = await api.uploadEncryptedPackage({
        encryptedBlob: encryptedPackage.encryptedBlob,
        ivHex: encryptedPackage.ivHex,
        originalName: encryptedPackage.originalName,
        originalSize: encryptedPackage.originalSize,
        mimeType: encryptedPackage.mimeType,
        checksumSha256: encryptedPackage.checksumSha256,
        senderName: senderName.trim(),
        title: title.trim(),
        message: message.trim(),
      });

      clearInterval(progressTimer);
      setUploadProgress(100);

      const baseDownloadUrl = res.direct_download_url.startsWith("http")
        ? res.direct_download_url
        : `${window.location.origin}/d/${res.download_key}`;
      const protectedLink = `${baseDownloadUrl}#key=${exportedKeyBase64}`;

      const sender = res.sender_name || senderName.trim() || "DocuVault User";
      const t = title.trim() || primaryFile.name;
      const exp = res.expires_at || new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();

      setResultLink(protectedLink);
      setResultSender(sender);
      setResultTitle(t);
      setExpiresAt(exp);

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ link: protectedLink, sender, title: t, expiresAt: exp })
      );

      setIsUploading(false);
      offlineDb.clearDraft().catch(() => {});
      setView("success");
    } catch (err) {
      clearInterval(progressTimer);
      setIsUploading(false);
      setErrorMessage(err.message || "Transfer preparation failed. Please try again.");
    }
  };

  const handleCopyLink = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!resultLink) return;
    navigator.clipboard.writeText(resultLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const formatExpiry = (iso) => {
    if (!iso) {
      const d = new Date();
      d.setDate(d.getDate() + 5);
      return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    }
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const handleReset = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    localStorage.removeItem(STORAGE_KEY);
    offlineDb.clearDraft().catch(() => {});
    setFiles([]);
    setTitle("");
    setMessage("");
    setSenderName("");
    setAgreedTerms(false);
    setErrorMessage("");
    setIsUploading(false);
    setUploadProgress(0);
    setResultLink("");
    setCopied(false);
    setView("upload");
  };

  const handleRegisterSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setRegError("");

    if (!regName.trim()) {
      setRegError("Please enter your name.");
      return;
    }
    if (!regEmail.trim() || !regEmail.includes("@")) {
      setRegError("Please enter a valid email address.");
      return;
    }

    setRegLoading(true);
    try {
      const res = await api.registerUser({ name: regName.trim(), email: regEmail.trim() });
      setRegisteredUser(res.user);
      localStorage.setItem(USER_KEY, JSON.stringify(res.user));
      setRegSuccess(true);
      setRegLoading(false);
    } catch (err) {
      setRegLoading(false);
      setRegError(err.message || "Registration failed. Please try again.");
    }
  };

  const handleNewsletterSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setNewsletterError("");

    if (!newsletterEmail.trim() || !newsletterEmail.includes("@")) {
      setNewsletterError("Please enter a valid email address.");
      return;
    }

    try {
      await api.subscribeNewsletter(newsletterEmail.trim());
      setNewsletterSuccess(true);
      setNewsletterEmail("");
    } catch (err) {
      setNewsletterError(err.message || "Could not subscribe. Please try again.");
    }
  };

  const shareText = encodeURIComponent(
    `${resultSender || "I"} sent you a document via DocuVault. Download directly here: ${resultLink}`
  );
  const shareUrl = encodeURIComponent(resultLink);

  const directApps = [
    {
      name: "Gmail",
      component: GmailIcon,
      href: `mailto:?subject=${encodeURIComponent(resultTitle || "Document from " + resultSender)}&body=${shareText}`,
    },
    {
      name: "Telegram",
      component: TelegramIcon,
      href: `https://t.me/share/url?url=${shareUrl}&text=${shareText}`,
    },
    {
      name: "WhatsApp",
      component: WhatsAppIcon,
      href: `https://api.whatsapp.com/send?text=${shareText}`,
    },
    {
      name: "Facebook",
      component: FacebookIcon,
      href: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`,
    },
    {
      name: "LinkedIn",
      component: LinkedinIcon,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`,
    },
    {
      name: "X",
      component: XIcon,
      href: `https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareText}`,
    },
  ];

  return (
    <div
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className="min-h-screen bg-[#f8fafc] text-[#0f172a] font-sans selection:bg-[#005cb9] selection:text-white"
    >
      {/* 1. TOP NAVBAR (MOBILE & DESKTOP OPTIMIZED) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-12 py-3.5 sm:py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div onClick={handleReset} className="cursor-pointer">
            <DocuSignStyleLogo />
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-slate-700">
            <a href="#how-it-works" className="hover:text-[#005cb9] transition">
              Products
            </a>
            <a href="#privacy" className="hover:text-[#005cb9] transition">
              Our Privacy Advantage
            </a>
            <a href="#testimonials" className="hover:text-[#005cb9] transition">
              Why DocuVault
            </a>
            <a href="#newsletter" className="hover:text-[#005cb9] transition">
              Newsletter
            </a>
            <a href="#about" className="hover:text-[#005cb9] transition">
              Company
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {registeredUser ? (
              <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 text-[11px] sm:text-xs font-bold border border-emerald-200 truncate max-w-[130px] sm:max-w-none">
                <User className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">{registeredUser.name}</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => { setShowRegisterModal(true); setRegSuccess(false); setRegError(""); }}
                className="hidden sm:inline-block px-3 py-1.5 text-xs font-bold text-[#130032] hover:text-[#005cb9] transition cursor-pointer"
              >
                Sign Up Free
              </button>
            )}

            <button
              type="button"
              onClick={() => { setView("upload"); setMobileMenuOpen(false); }}
              className="px-3.5 sm:px-4 py-2 rounded-full bg-[#130032] hover:bg-[#005cb9] text-white text-xs font-bold transition shadow-sm cursor-pointer"
            >
              Deposit File
            </button>

            {/* Mobile Menu Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-700 hover:text-slate-900 rounded-lg hover:bg-slate-100"
              aria-label="Toggle navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden pt-4 pb-3 border-t border-slate-100 mt-3 space-y-3">
            <a
              href="#privacy"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-semibold text-slate-700 py-1.5"
            >
              Our Privacy Advantage
            </a>
            <a
              href="#testimonials"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-semibold text-slate-700 py-1.5"
            >
              Why DocuVault
            </a>
            <a
              href="#newsletter"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-semibold text-slate-700 py-1.5"
            >
              Newsletter
            </a>
            <a
              href="#about"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-semibold text-slate-700 py-1.5"
            >
              Company
            </a>
            {!registeredUser && (
              <button
                type="button"
                onClick={() => { setShowRegisterModal(true); setMobileMenuOpen(false); }}
                className="w-full text-left text-sm font-bold text-[#005cb9] py-2"
              >
                Sign Up Free &bull; No Credit Card
              </button>
            )}
          </div>
        )}
      </header>

      {/* ========================================================================= */}
      {/* VIEW 1: DOCUSIGN HERO & FULL MAIN HOMEPAGE                                */}
      {/* ========================================================================= */}
      {view === "upload" && (
        <div className="space-y-14 sm:space-y-20 pb-20">
          {/* HERO SECTION */}
          <section className="relative px-4 sm:px-12 pt-6 sm:pt-12 lg:pt-16 max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-center">
              {/* LEFT: HEADLINE + DEPOSIT BOX */}
              <div className="lg:col-span-6 space-y-5 sm:space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
                  <Shield className="w-3.5 h-3.5 text-emerald-600" />
                  <span>100% Free to Use &bull; No Hidden Charges</span>
                </div>

                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-[#130032] tracking-tight leading-[1.15]">
                  The effortless way for teams to send files.
                </h1>

                <p className="text-sm sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                  Deliver contracts, design deliverables, and business proposals up to 5 MB for free. Files auto-purge in 5 days with instant direct downloads.
                </p>

                {/* DEPOSIT BOX (TOUCH & MOBILE OPTIMIZED) */}
                <div className="bg-white rounded-3xl p-5 sm:p-8 shadow-xl shadow-slate-900/5 border border-slate-200/80 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
                      <span className="font-bold text-xs uppercase tracking-wider text-slate-900">
                        Deposit Vault (Free Tier)
                      </span>
                    </div>
                    <span className="text-xs font-extrabold text-[#005cb9] bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
                      Free 5 MB Limit
                    </span>
                  </div>

                  {isUploading ? (
                    <div className="py-8 text-center space-y-4">
                      <div className="text-4xl font-extrabold text-[#005cb9]">
                        {uploadProgress}%
                      </div>
                      <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                        <div
                          className="bg-[#005cb9] h-full transition-all duration-200 rounded-full"
                          style={{ width: `${uploadProgress}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-slate-500 font-medium">
                        Securing your file and generating your 5-day transfer link...
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3.5 sm:space-y-4">
                      <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files.length > 0) {
                            handleAddFiles(e.target.files);
                          }
                        }}
                      />

                      {files.length === 0 ? (
                        <div
                          onClick={() => fileInputRef.current?.click()}
                          className="group border-2 border-dashed border-slate-200 hover:border-[#005cb9] p-6 sm:p-7 rounded-2xl text-center cursor-pointer bg-slate-50/50 hover:bg-blue-50/20 transition-all active:scale-[0.99]"
                        >
                          <div className="w-12 h-12 rounded-2xl bg-[#005cb9] text-white flex items-center justify-center mx-auto mb-3 shadow-md shadow-blue-500/20 group-hover:scale-110 transition">
                            <Plus className="w-6 h-6 stroke-[2.5]" />
                          </div>
                          <div className="font-bold text-sm text-[#130032]">
                            Tap or click to select files
                          </div>
                          <div className="text-xs text-slate-400 mt-1">
                            Contracts, presentations, archives or media (max 5 MB)
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="font-bold text-[#005cb9] hover:underline flex items-center gap-1 cursor-pointer min-h-[32px]"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Replace file</span>
                            </button>
                            <span className="text-slate-500 font-medium">
                              {formatSize(totalBytes)} / 5 MB
                            </span>
                          </div>

                          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                            <div className="flex flex-col gap-0.5 truncate pr-2">
                              <div className="flex items-center gap-2 truncate">
                                <File className="w-4 h-4 text-[#005cb9] shrink-0" />
                                <span className="truncate font-semibold text-slate-800">
                                  {files[0].name}
                                </span>
                                <span className="text-[10px] text-slate-400 shrink-0">
                                  ({formatSize(files[0].size)})
                                </span>
                              </div>
                              <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1 pl-6">
                                ⚡ Stored in local browser IndexedDB
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveFile(0)}
                              className="text-slate-400 hover:text-rose-600 p-1.5 cursor-pointer"
                              aria-label="Remove file"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}

                      {errorMessage && (
                        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl leading-relaxed">
                          {errorMessage}
                        </div>
                      )}

                      {/* Inputs with 16px font to prevent mobile auto-zoom */}
                      <div className="space-y-2.5">
                        <input
                          type="text"
                          value={senderName}
                          onChange={(e) => setSenderName(e.target.value)}
                          placeholder="Your name or business name"
                          className="w-full text-base sm:text-xs p-3.5 sm:p-3 bg-slate-50 rounded-xl outline-none focus:bg-white focus:ring-2 focus:ring-[#005cb9] transition"
                        />
                        <input
                          type="text"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="Document title (optional)"
                          className="w-full text-base sm:text-xs p-3.5 sm:p-3 bg-slate-50 rounded-xl outline-none focus:bg-white focus:ring-2 focus:ring-[#005cb9] transition"
                        />
                        <textarea
                          rows={2}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Message for recipient (optional)"
                          className="w-full text-base sm:text-xs p-3.5 sm:p-3 bg-slate-50 rounded-xl outline-none focus:bg-white focus:ring-2 focus:ring-[#005cb9] transition resize-none"
                        />
                      </div>

                      {/* Terms */}
                      <div className="pt-1">
                        <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-600 select-none">
                          <input
                            type="checkbox"
                            checked={agreedTerms}
                            onChange={(e) => setAgreedTerms(e.target.checked)}
                            className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#005cb9] focus:ring-[#005cb9] cursor-pointer shrink-0"
                          />
                          <span className="leading-snug">
                            I accept the{" "}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                setShowTermsModal(true);
                              }}
                              className="text-[#005cb9] underline font-bold cursor-pointer"
                            >
                              Terms of Service
                            </button>{" "}
                            & 5-day safe auto-purge policy.
                          </span>
                        </label>
                      </div>

                      {/* DOCUSIGN PRIMARY BUTTON (52px MIN HEIGHT FOR THUMB TAP) */}
                      <button
                        type="button"
                        disabled={files.length === 0 || !agreedTerms || isUploading}
                        onClick={handleTransfer}
                        className={`w-full min-h-[52px] py-3.5 sm:py-4 rounded-full font-extrabold text-sm uppercase tracking-wider text-[#130032] transition shadow-lg flex items-center justify-center gap-2 cursor-pointer ${
                          files.length === 0 || !agreedTerms || isUploading
                            ? "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
                            : "bg-[#ffc72c] hover:bg-[#ffb703] active:scale-[0.98] shadow-[#ffc72c]/25"
                        }`}
                      >
                        <span>Generate 5-Day Link</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <div className="text-center text-[11px] text-slate-400 font-medium">
                        100% Free &bull; 5-Day Expiration &bull; Direct recipient delivery
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT: COLLABORATIVE OFFICE HERO VISUAL */}
              <div className="lg:col-span-6 relative mt-4 lg:mt-0">
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200/80 bg-slate-900 group">
                  <img
                    src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80"
                    alt="Corporate Team Collaboration"
                    className="w-full h-[320px] sm:h-[480px] lg:h-[520px] object-cover object-center opacity-90 group-hover:scale-105 transition duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#130032]/85 via-transparent to-transparent"></div>

                  {/* FLOATING STATUS CARDS */}
                  <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 space-y-2.5 sm:space-y-3">
                    <div className="p-3 sm:p-4 rounded-2xl bg-white/95 backdrop-blur-md shadow-lg border border-white/40 ds-float-1 flex items-center justify-between">
                      <div className="flex items-center gap-2.5 sm:gap-3">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm sm:text-base">
                          🛡️
                        </div>
                        <div>
                          <h4 className="font-extrabold text-[11px] sm:text-xs text-[#130032]">Protected File Delivery</h4>
                          <p className="text-[10px] sm:text-[11px] text-slate-500">Pure client-side isolation</p>
                        </div>
                      </div>
                      <span className="text-[10px] sm:text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full">
                        Verified
                      </span>
                    </div>

                    <div className="p-3 sm:p-4 rounded-2xl bg-[#130032]/95 backdrop-blur-md shadow-lg border border-slate-700/60 text-white ds-float-2 flex items-center justify-between">
                      <div className="flex items-center gap-2.5 sm:gap-3">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#ffc72c] text-[#130032] flex items-center justify-center font-bold text-sm">
                          🔒
                        </div>
                        <div>
                          <h4 className="font-extrabold text-[11px] sm:text-xs text-white">5-Day Auto-Purge</h4>
                          <p className="text-[10px] sm:text-[11px] text-slate-300">Files erased after 5 days</p>
                        </div>
                      </div>
                      <span className="text-[10px] sm:text-[11px] font-bold text-[#ffc72c] bg-white/10 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full">
                        Automated
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 2. TRUST & PROOF METRICS BAR */}
          <section className="bg-white border-y border-slate-200/70 py-8 sm:py-12 px-4 sm:px-12">
            <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
              <p className="text-center text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest">
                100% Free Forever &bull; No Hidden Charges &bull; Works on iPhone, Android & Desktop
              </p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 text-center">
                <div className="space-y-1">
                  <div className="text-2xl sm:text-4xl font-extrabold text-[#130032]">$0.00</div>
                  <div className="text-[11px] sm:text-xs text-slate-500 font-semibold">Zero Hidden Charges</div>
                </div>
                <div className="space-y-1">
                  <div className="text-2xl sm:text-4xl font-extrabold text-[#005cb9]">5 Days</div>
                  <div className="text-[11px] sm:text-xs text-slate-500 font-semibold">Automated Expiration</div>
                </div>
                <div className="space-y-1">
                  <div className="text-2xl sm:text-4xl font-extrabold text-[#130032]">5 MB</div>
                  <div className="text-[11px] sm:text-xs text-slate-500 font-semibold">Free Transfer Limit</div>
                </div>
                <div className="space-y-1">
                  <div className="text-2xl sm:text-4xl font-extrabold text-emerald-600">100%</div>
                  <div className="text-[11px] sm:text-xs text-slate-500 font-semibold">Frictionless Delivery</div>
                </div>
              </div>
            </div>
          </section>

          {/* 3. PROPRIETARY PRIVACY & ANTI-TAMPER STORY */}
          <section id="privacy" className="px-4 sm:px-12 max-w-7xl mx-auto space-y-8 sm:space-y-12">
            <div className="text-center space-y-3 max-w-3xl mx-auto">
              <span className="text-xs font-bold text-[#005cb9] uppercase tracking-wider">
                The DocuVault Secret
              </span>
              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-[#130032] tracking-tight">
                Why DocuVault is Radically Different
              </h2>
              <p className="text-xs sm:text-base text-slate-600 leading-relaxed">
                Most cloud drives and transfer services store your documents in readable form on their servers where staff, automated bots, and hosts can inspect them. DocuVault was engineered around a proprietary client-first isolation architecture that guarantees unbreakable privacy.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm ds-card-hover space-y-3 sm:space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-extrabold text-lg">
                  <Key className="w-6 h-6" />
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-[#130032]">1. True Client Isolation</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Your files never exist in readable format on any cloud server or hosting environment. They are sealed directly inside your device memory before transmission, ensuring complete independence from third parties.
                </p>
              </div>

              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm ds-card-hover space-y-3 sm:space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#005cb9] flex items-center justify-center font-extrabold text-lg">
                  <Lock className="w-6 h-6" />
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-[#130032]">2. Unbreakable Anti-Tamper Seal</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Every deposit is protected by our cryptographic integrity seal. If a hosting server, proxy, or intermediary modifies even a single bit of your file, the system detects the alteration and instantly aborts delivery.
                </p>
              </div>

              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm ds-card-hover space-y-3 sm:space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-[#d97706] flex items-center justify-center font-extrabold text-lg">
                  <Clock className="w-6 h-6" />
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-[#130032]">3. Zero-Trace Ephemeral Vault</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  The safest file is the one that ceases to exist once delivered. All transfer packages and links automatically self-purge after exactly five (5) days, leaving zero persistent digital footprint.
                </p>
              </div>
            </div>
          </section>

          {/* 4. NEWSLETTER SIGNUP SECTION */}
          <section id="newsletter" className="px-4 sm:px-12 max-w-7xl mx-auto">
            <div className="bg-gradient-to-br from-[#130032] to-[#1e1040] text-white rounded-3xl p-6 sm:p-12 shadow-xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-8">
              <div className="space-y-2 max-w-xl text-center md:text-left">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#ffc72c] text-xs font-bold">
                  <Mail className="w-3.5 h-3.5" />
                  <span>DocuVault Newsletter</span>
                </div>
                <h3 className="text-xl sm:text-3xl font-extrabold tracking-tight">
                  Get security advisories & product updates.
                </h3>
                <p className="text-xs sm:text-sm text-slate-300">
                  Stay updated on new privacy features, platform improvements, and tips. No spam, ever.
                </p>
              </div>

              <div className="w-full md:w-auto min-w-[280px] sm:min-w-[320px]">
                {newsletterSuccess ? (
                  <div className="p-4 bg-emerald-500/20 border border-emerald-500/40 rounded-2xl flex items-center gap-3 text-emerald-200 text-xs font-semibold">
                    <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
                    <span>Thank you for subscribing! You're on the list.</span>
                  </div>
                ) : (
                  <form onSubmit={handleNewsletterSubmit} className="space-y-2">
                    <div className="flex items-center gap-1.5 sm:gap-2 bg-white/10 p-1.5 rounded-full border border-white/20">
                      <input
                        type="email"
                        value={newsletterEmail}
                        onChange={(e) => setNewsletterEmail(e.target.value)}
                        placeholder="Enter your email"
                        className="bg-transparent text-white placeholder-slate-400 text-sm sm:text-xs px-3 sm:px-4 py-2 outline-none flex-1 min-w-0"
                      />
                      <button
                        type="submit"
                        className="px-4 sm:px-5 py-2.5 bg-[#ffc72c] hover:bg-[#ffb703] text-[#130032] font-extrabold text-xs rounded-full transition shadow cursor-pointer shrink-0"
                      >
                        Subscribe Free
                      </button>
                    </div>
                    {newsletterError && (
                      <p className="text-[11px] text-rose-400 pl-4">{newsletterError}</p>
                    )}
                  </form>
                )}
              </div>
            </div>
          </section>

          {/* 5. REAL OFFICE PEOPLE & CUSTOMER STORIES */}
          <section id="testimonials" className="bg-[#f1f5f9]/70 py-12 sm:py-16 px-4 sm:px-12 border-y border-slate-200/70">
            <div className="max-w-7xl mx-auto space-y-8 sm:space-y-12">
              <div className="text-center space-y-3 max-w-2xl mx-auto">
                <span className="text-xs font-bold text-[#005cb9] uppercase tracking-wider">
                  Customer Stories
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-[#130032] tracking-tight">
                  Loved by Executives, Counsel & Creatives
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
                <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200 shadow-sm space-y-4 sm:space-y-5 flex flex-col justify-between">
                  <p className="text-xs sm:text-sm text-slate-700 italic leading-relaxed">
                    "The client-side privacy architecture is critical for our legal agreements. We know for a fact third parties cannot inspect our documents."
                  </p>
                  <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                    <img
                      src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80"
                      alt="Sarah Jenkins"
                      className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover shadow-sm"
                    />
                    <div>
                      <h4 className="font-extrabold text-xs text-[#130032]">Sarah Jenkins</h4>
                      <p className="text-[11px] text-slate-500">Managing Legal Counsel, Apex Law</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200 shadow-sm space-y-4 sm:space-y-5 flex flex-col justify-between">
                  <p className="text-xs sm:text-sm text-slate-700 italic leading-relaxed">
                    "5-day expiration, instant direct downloads, and 100% free with no surprise charges. Works like a charm on iPhone and Android."
                  </p>
                  <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
                      alt="David Chen"
                      className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover shadow-sm"
                    />
                    <div>
                      <h4 className="font-extrabold text-xs text-[#130032]">David Chen</h4>
                      <p className="text-[11px] text-slate-500">Design Director, Hyper Creative</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200 shadow-sm space-y-4 sm:space-y-5 flex flex-col justify-between">
                  <p className="text-xs sm:text-sm text-slate-700 italic leading-relaxed">
                    "LiteFlash engineered the gold standard for confidential transfers: fast, reliable, and completely tamper-proof."
                  </p>
                  <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                    <img
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
                      alt="Marcus Vance"
                      className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover shadow-sm"
                    />
                    <div>
                      <h4 className="font-extrabold text-xs text-[#130032]">Marcus Vance</h4>
                      <p className="text-[11px] text-slate-500">VP Operations, CloudScale</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 6. ABOUT LITEFLASH & TEXAS HEADQUARTERS */}
          <section id="about" className="px-4 sm:px-12 max-w-7xl mx-auto">
            <div className="bg-[#130032] text-white rounded-3xl p-6 sm:p-14 grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10 items-center">
              <div className="space-y-3 sm:space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#ffc72c] text-xs font-bold">
                  <span>LiteFlash Company</span>
                </div>
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                  Built in Austin, Texas for confidential collaboration.
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  We engineered DocuVault so that your confidential data remains completely shielded from cloud providers, local hosts, and third parties. Free to use forever with zero hidden fees.
                </p>
              </div>

              <div className="bg-white/10 rounded-2xl p-5 sm:p-6 space-y-3 text-xs border border-white/15">
                <div className="flex items-center gap-2 text-white font-bold">
                  <Building2 className="w-4 h-4 text-[#ffc72c]" />
                  <span>Headquarters: Austin, Texas, USA</span>
                </div>
                <p className="text-slate-300">
                  100 Congress Avenue, Suite 2000, Austin, TX 78701
                </p>
                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-slate-300">
                  <span>Inquiries: contact@liteflash.io</span>
                  <span className="font-bold text-[#ffc72c]">100% Free Forever</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 2: "YOUR FILE IS READY!" SUCCESS SCREEN                             */}
      {/* ========================================================================= */}
      {view === "success" && (
        <main className="max-w-4xl mx-auto px-4 sm:px-12 py-6 sm:py-10 space-y-6 sm:space-y-8 font-sans">
          {/* Top Trust Ribbon */}
          <div className="bg-[#130032] text-white p-3.5 sm:p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-3 text-xs shadow-md text-center sm:text-left">
            <div className="flex items-center gap-2 font-bold text-xs sm:text-sm">
              <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 shrink-0" />
              <span>Tamper-Proof Protected Transfer &bull; 100% Free</span>
            </div>
            <span className="text-[#ffc72c] font-semibold text-[11px] sm:text-xs">
              ★ Featured in Forbes Tech Review & Creative Digest
            </span>
          </div>

          {/* MAIN READY CONTAINER WITH OFFICE VISUAL */}
          <div className="bg-white rounded-3xl p-5 sm:p-12 shadow-xl border border-slate-200/80 space-y-6 sm:space-y-8">
            {/* Header with Photo & Checkmark */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center pb-5 sm:pb-6 border-b border-slate-100">
              <div className="md:col-span-8 space-y-2 text-center md:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Transfer Successfully Ready</span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-extrabold text-[#130032] tracking-tight">
                  Your File is Ready!
                </h1>
                <p className="text-xs sm:text-sm text-slate-600">
                  Anyone with this link can download your file directly in high speed with tamper-verified integrity on iPhone, Android, or PC.
                </p>
              </div>

              <div className="md:col-span-4 flex justify-center">
                <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden shadow-lg border-2 border-[#005cb9]">
                  <img
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80"
                    alt="Recipient in Office"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-[#005cb9]/20"></div>
                  <div className="absolute bottom-1 right-1 bg-emerald-500 text-white rounded-full p-1 shadow">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                </div>
              </div>
            </div>

            {/* DIRECT DOWNLOAD LINK BOX */}
            <div className="space-y-3 p-4 sm:p-8 bg-slate-50 rounded-2xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                <span className="font-extrabold text-[#005cb9] uppercase tracking-wider flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-emerald-600" />
                  <span>DIRECT DOWNLOAD LINK</span>
                </span>
                <span className="text-[10px] sm:text-[11px] font-bold bg-[#130032] text-white px-2.5 py-0.5 rounded-full w-fit">
                  Valid for 5 Days ({formatExpiry(expiresAt)})
                </span>
              </div>

              <div className="p-3 sm:p-4 bg-white rounded-xl text-xs sm:text-sm font-mono font-bold text-[#0f172a] break-all select-all shadow-inner border border-slate-200/60">
                {resultLink}
              </div>

              {/* SINGLE PROMINENT COPY BUTTON (52px MIN HEIGHT) */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className={`w-full min-h-[52px] py-3.5 sm:py-4 px-6 rounded-full font-extrabold text-xs sm:text-sm uppercase tracking-wider text-[#130032] transition shadow-lg flex items-center justify-center gap-2 cursor-pointer ${
                    copied
                      ? "bg-emerald-500 text-white shadow-emerald-500/25"
                      : "bg-[#ffc72c] hover:bg-[#ffb703] shadow-[#ffc72c]/25 active:scale-[0.98]"
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="w-5 h-5 stroke-[3]" />
                      <span>✓ LINK COPIED TO CLIPBOARD!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-5 h-5" />
                      <span>COPY YOUR LINK</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* DIRECT AUTHENTIC APP LOGOS */}
            <div className="space-y-3 sm:space-y-4 text-center pt-2">
              <span className="text-[11px] sm:text-xs font-extrabold text-slate-500 uppercase tracking-wider block">
                Share Directly to Applications:
              </span>
              <div className="flex items-center justify-center gap-4 sm:gap-8 flex-wrap">
                {directApps.map((app) => {
                  const Icon = app.component;
                  return (
                    <a
                      key={app.name}
                      href={app.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`Share via ${app.name}`}
                      className="p-2 transform hover:scale-120 active:scale-95 transition duration-200 cursor-pointer"
                    >
                      <Icon />
                    </a>
                  );
                })}
              </div>
            </div>

            {/* TESTIMONIALS (BORDERLESS) */}
            <div className="p-4 sm:p-6 bg-slate-50 rounded-2xl space-y-3">
              <h4 className="text-xs font-bold text-[#005cb9] uppercase tracking-wider">
                Recognized by Industry Leaders:
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-xs text-slate-700">
                <div className="p-3.5 sm:p-4 bg-white rounded-xl space-y-1 shadow-sm">
                  <p className="italic">
                    "DocuVault provides the cleanest file delivery workflow on the market—fast, direct, and private."
                  </p>
                  <div className="font-bold text-slate-900 text-[10px] sm:text-[11px]">&mdash; Forbes Tech Review Panel</div>
                </div>
                <div className="p-3.5 sm:p-4 bg-white rounded-xl space-y-1 shadow-sm">
                  <p className="italic">
                    "The 5-day auto-purge guarantees client confidentiality without messy server storage bills."
                  </p>
                  <div className="font-bold text-slate-900 text-[10px] sm:text-[11px]">&mdash; Creative Studios Alliance</div>
                </div>
              </div>
            </div>

            {/* ACTION CTA */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleReset}
                className="w-full min-h-[46px] py-3 bg-slate-100 hover:bg-slate-200 rounded-full text-xs font-bold text-slate-800 transition cursor-pointer flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Deposit Another File</span>
              </button>
            </div>
          </div>
        </main>
      )}

      {/* ========================================================================= */}
      {/* 3. FOOTER (MOBILE OPTIMIZED)                                              */}
      {/* ========================================================================= */}
      <footer className="bg-[#130032] text-slate-300 text-xs px-4 sm:px-12 py-10 sm:py-14 border-t border-slate-800 mt-14 sm:mt-20">
        <div className="max-w-7xl mx-auto space-y-8 sm:space-y-10">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 sm:pb-8 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-white text-[#130032] flex items-center justify-center font-extrabold text-sm shrink-0">
                d
              </div>
              <div>
                <div className="flex items-center gap-2 text-white font-bold text-base sm:text-lg">
                  <span>docuvault</span>
                  <span className="text-[10px] text-[#ffc72c] font-bold">by LiteFlash</span>
                </div>
                <p className="text-[10px] sm:text-[11px] text-slate-400">
                  100 Congress Ave, Suite 2000, Austin, TX 78701
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 sm:gap-6 text-slate-300 font-semibold text-xs">
              <button
                type="button"
                onClick={() => { setShowRegisterModal(true); setRegSuccess(false); setRegError(""); }}
                className="hover:text-[#ffc72c] transition cursor-pointer py-1"
              >
                Free Sign Up
              </button>
              <button
                type="button"
                onClick={() => setShowTermsModal(true)}
                className="hover:text-[#ffc72c] transition cursor-pointer py-1"
              >
                Terms of Service
              </button>
              <button
                type="button"
                onClick={() => setShowTermsModal(true)}
                className="hover:text-[#ffc72c] transition cursor-pointer py-1"
              >
                Privacy Policy
              </button>
              <a href="#newsletter" className="hover:text-[#ffc72c] transition py-1">
                Newsletter
              </a>
              <a href="mailto:contact@liteflash.io" className="hover:text-[#ffc72c] transition py-1">
                contact@liteflash.io
              </a>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] sm:text-[11px] text-slate-400 text-center sm:text-left">
            <div>
              &copy; 2026 LiteFlash Company. All rights reserved. Austin, Texas, United States.
            </div>
            <div className="flex items-center gap-2.5 font-semibold justify-center">
              <span>100% Free Forever</span>
              <span>&bull;</span>
              <span>iPhone & Android Ready</span>
              <span>&bull;</span>
              <span>Tamper-Proof Protected</span>
            </div>
          </div>
        </div>
      </footer>

      {/* ========================================================================= */}
      {/* 4. MODAL: FREE USER REGISTRATION (NAME + EMAIL ONLY, ZERO CHARGES)        */}
      {/* ========================================================================= */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-md bg-white p-6 sm:p-8 rounded-3xl shadow-2xl space-y-5 sm:space-y-6 font-sans my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <DocuSignStyleLogo />
              </div>
              <button
                type="button"
                onClick={() => setShowRegisterModal(false)}
                className="text-slate-400 hover:text-slate-700 p-2 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {regSuccess ? (
              <div className="py-4 sm:py-6 text-center space-y-4">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto text-2xl font-bold">
                  ✓
                </div>
                <h3 className="text-lg sm:text-xl font-extrabold text-[#130032]">
                  Welcome, {registeredUser?.name}!
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Your free DocuVault account is now active with <b>zero hidden charges</b>. You can now deposit and send files with full peace of mind.
                </p>
                <div className="p-3 bg-emerald-50 rounded-xl text-emerald-800 text-xs font-bold border border-emerald-200">
                  ✨ 100% Free Forever &bull; No Credit Card Required
                </div>
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(false)}
                  className="w-full min-h-[48px] py-3 bg-[#130032] hover:bg-[#005cb9] text-white font-bold text-xs rounded-full transition cursor-pointer"
                >
                  Start Using DocuVault
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    <span>100% Free &bull; No Hidden Charges</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#130032] tracking-tight">
                    Create Your Free Account
                  </h3>
                  <p className="text-xs text-slate-500">
                    Sign up with your name and email only. No credit card or billing details required.
                  </p>
                </div>

                {regError && (
                  <div className="p-3 bg-rose-50 text-rose-800 text-xs rounded-xl border border-rose-200">
                    {regError}
                  </div>
                )}

                <form onSubmit={handleRegisterSubmit} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="e.g. John Doe"
                      className="w-full text-base sm:text-xs p-3.5 sm:p-3 bg-slate-50 rounded-xl outline-none focus:bg-white focus:ring-2 focus:ring-[#005cb9] transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full text-base sm:text-xs p-3.5 sm:p-3 bg-slate-50 rounded-xl outline-none focus:bg-white focus:ring-2 focus:ring-[#005cb9] transition"
                    />
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl space-y-1.5 text-[11px] text-slate-600">
                    <div className="flex items-center gap-1.5 font-bold text-slate-800">
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Free 5 MB Transfers</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-bold text-slate-800">
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Protected Client Isolation</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-bold text-slate-800">
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Direct High-Speed Delivery</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={regLoading}
                    className="w-full min-h-[50px] py-3.5 bg-[#ffc72c] hover:bg-[#ffb703] text-[#130032] font-extrabold text-xs uppercase tracking-wider rounded-full transition shadow-lg shadow-[#ffc72c]/20 cursor-pointer"
                  >
                    {regLoading ? "Registering..." : "Create Free Account"}
                  </button>

                  <p className="text-[10px] text-center text-slate-400">
                    By signing up, you agree to DocuVault's 5-day safe auto-purge terms.
                  </p>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. TERMS MODAL */}
      {showTermsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm">
          <div className="relative w-full max-w-lg bg-white p-6 sm:p-8 rounded-3xl shadow-2xl max-h-[85vh] overflow-y-auto space-y-4 font-sans">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <DocuSignStyleLogo />
              </div>
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="text-slate-400 hover:text-slate-700 p-2 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-700 leading-relaxed">
              <h4 className="font-extrabold text-[#130032] text-sm">1. 100% Free Service & No Hidden Charges</h4>
              <p>
                DocuVault by LiteFlash is completely free to use for files up to 5 megabytes (5 MB). There are no trial periods, no hidden fees, and no credit card required.
              </p>

              <h4 className="font-extrabold text-[#130032] text-sm">2. Proprietary Privacy Isolation</h4>
              <p>
                Files uploaded to DocuVault are secured client-side inside your browser before transmission. LiteFlash servers and third-party hosting providers cannot inspect or tamper with your private files.
              </p>

              <h4 className="font-extrabold text-[#130032] text-sm">3. Anti-Tampering Guarantee</h4>
              <p>
                Every payload includes a tamper-verification signature. If a cloud hosting provider or server tampers with the file, client delivery is automatically aborted.
              </p>

              <h4 className="font-extrabold text-[#130032] text-sm">4. 5-Day Automatic Expiration</h4>
              <p>
                All generated download links are valid for exactly five (5) days from the time of transfer. After 5 days, files are automatically purged from our servers to maintain disk cleanliness and user privacy.
              </p>
            </div>

            <div className="pt-3 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setAgreedTerms(true);
                  setShowTermsModal(false);
                }}
                className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 bg-[#130032] hover:bg-[#005cb9] text-white font-bold text-xs rounded-full transition cursor-pointer"
              >
                I Understand & Accept
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
