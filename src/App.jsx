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
  HardHat,
  Compass,
  Ruler,
  Truck,
  Layers,
  Star,
  Home,
  ArrowLeft,
} from "lucide-react";
import { api } from "./services/api";
import { cryptoEngine } from "./services/crypto";
import { offlineDb } from "./services/offlineDb";

const STORAGE_KEY = "docuvault_active_transfer_v1";
const USER_KEY = "docuvault_registered_user_v1";

// 1. Authentic Brand Icons
const GoogleDriveLogo = () => (
  <svg viewBox="0 0 87.3 78" className="w-6 h-6 sm:w-7 sm:h-7">
    <path d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8h-27.5c0 1.55.4 3.1 1.2 4.5z" fill="#0066da"/>
    <path d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44a9.06 9.06 0 0 0 -1.2 4.5h27.5z" fill="#00ac47"/>
    <path d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5h-27.502l5.852 11.5z" fill="#ea4335"/>
    <path d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2h-18.5c-1.6 0-3.15.45-4.5 1.2z" fill="#00832d"/>
    <path d="m59.8 53h-32.3l-13.75 23.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z" fill="#2684fc"/>
    <path d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3l-13.75 23.8 16.15 28h27.45c0-1.55-.4-3.1-1.2-4.5z" fill="#ffba00"/>
  </svg>
);

const SharePointLogo = () => (
  <svg viewBox="0 0 2048 2048" className="w-6 h-6 sm:w-7 sm:h-7">
    <path fill="#038387" d="M1280 256v640H640V256h640z"/>
    <path fill="#004e52" d="M1408 896v640H768V896h640z"/>
    <path fill="#0078d4" d="M2048 512v1024H1024V512h1024z"/>
    <path fill="#232733" opacity=".2" d="M1024 896v640H768V896h256z"/>
    <path fill="#107c41" d="M1024 1024v768H256v-768h768z"/>
  </svg>
);

const OneDriveLogo = () => (
  <svg viewBox="0 0 2048 2048" className="w-6 h-6 sm:w-7 sm:h-7">
    <path fill="#0078d4" d="M1426 738q69 0 131 23t112 65 83 100 44 126q60 13 110 46t86 80 52 108 19 126q0 80-30 149t-82 122-123 83-150 31H448q-93 0-174-35t-142-96-96-143T0 1424q0-85 30-161t84-135 127-95 157-45q25-83 75-151t119-117 151-73 171-26q69 0 134 18t123 52 104 81 77 104q31-18 67-27t74-10z"/>
  </svg>
);

const DropboxLogo = () => (
  <svg viewBox="0 0 40 40" className="w-6 h-6 sm:w-7 sm:h-7">
    <path fill="#0061ff" d="M10.1 6.5L0 13.1l8.1 6.5 10.1-6.6-8.1-6.5zm19.8 0l-8.1 6.5 10.1 6.6 8.1-6.5-10.1-6.6zM0 26.2l10.1 6.6 8.1-6.6-10.1-6.5L0 26.2zm29.9-6.5l-10.1 6.5 8.1 6.6 10.1-6.6-8.1-6.5zM20 27.8l-8.1 6.6 8.1 6.6 8.1-6.6-8.1-6.6z"/>
  </svg>
);

// TrustScore 4.9 Star Rating Component
const TrustpilotBadge = () => (
  <div className="inline-flex items-center gap-2.5 bg-white/90 backdrop-blur-sm border border-slate-200/80 px-4 py-2 rounded-full shadow-sm">
    <div className="flex items-center gap-1 text-emerald-500">
      <div className="bg-[#00b67a] text-white p-1 rounded font-bold text-[10px] flex items-center gap-1 px-1.5">
        ★ Trustpilot
      </div>
      <div className="flex text-[#00b67a]">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className="w-3.5 h-3.5 fill-current text-[#00b67a]" />
        ))}
      </div>
    </div>
    <div className="text-xs font-bold text-slate-800">
      TrustScore <span className="text-emerald-600 font-extrabold">4.9 / 5</span>
      <span className="text-slate-400 font-normal ml-1">(2,400+ Job Site Reviews)</span>
    </div>
  </div>
);

// App Icons for Direct Share
const GmailIcon = () => (
  <svg viewBox="0 0 48 48" className="w-8 h-8 sm:w-9 sm:h-9 drop-shadow-sm">
    <path fill="#4caf50" d="M45,16.2l-5,2.75l-5,4.75L35,40h7c1.657,0,3-1.343,3-3V16.2z"/>
    <path fill="#1e88e5" d="M3,16.2l5,2.75l5,4.75L13,40H6c-1.657,0-3-1.343-3-3V16.2z"/>
    <polygon fill="#e53935" points="35,11.2 24,19.45 13,11.2 12,17 13,23.7 24,31.95 35,23.7 36,17"/>
    <path fill="#c62828" d="M3,12.298V16.2l10,7.5V11.2L8.714,7.747C6.883,6.374,4.288,7.037,3.274,9.065C3.097,9.419,3,9.814,3,10.214"/>
    <path fill="#fbc02d" d="M45,12.298V16.2l-10,7.5V11.2l4.286-3.453c1.831-1.373,4.426-0.71,5.44,1.318C44.903,9.419,45,9.814,45,10.214"/>
  </svg>
);

const WhatsAppIcon = () => (
  <svg viewBox="0 0 48 48" className="w-8 h-8 sm:w-9 sm:h-9 drop-shadow-sm">
    <circle cx="24" cy="24" r="21" fill="#4caf50"/>
    <path fill="#fff" d="M35.45 28.5c-.56-.28-3.32-1.64-3.83-1.83-.51-.19-.88-.28-1.25.28-.37.56-1.44 1.83-1.76 2.2-.32.37-.65.42-1.21.14-.56-.28-2.36-.87-4.49-2.78-1.66-1.48-2.78-3.31-3.11-3.87-.32-.56-.03-.86.25-1.14.25-.25.56-.65.84-.98.28-.32.37-.56.56-.93.19-.37.09-.7-.05-.98-.14-.28-1.25-3.02-1.71-4.14-.45-1.09-.91-.94-1.25-.96-.32-.02-.7-.02-1.07-.02-.37 0-.98.14-1.49.7-.51.56-1.96 1.91-1.96 4.67 0 2.75 2 5.41 2.28 5.78.28.37 3.94 6.02 9.55 8.44 1.33.58 2.37.92 3.18 1.18 1.34.43 2.56.37 3.52.22 1.07-.16 3.32-1.36 3.78-2.67.47-1.31.47-2.43.33-2.67-.14-.24-.51-.38-1.07-.66z"/>
  </svg>
);

const TelegramIcon = () => (
  <svg viewBox="0 0 48 48" className="w-8 h-8 sm:w-9 sm:h-9 drop-shadow-sm">
    <circle cx="24" cy="24" r="21" fill="#29b6f6"/>
    <path fill="#fff" d="M33.95 15l-3.73 17.65c-.28 1.25-1.02 1.56-2.07.97l-5.71-4.21-2.76 2.66c-.3.31-.57.57-1.16.57l.41-5.83 10.6-9.58c.46-.41-.1-.64-.71-.23l-13.1 8.25-5.65-1.77c-1.23-.38-1.25-1.23.26-1.82l22.1-8.52c1.02-.37 1.92.25 1.52 1.86z"/>
  </svg>
);

const LinkedinIcon = () => (
  <svg viewBox="0 0 48 48" className="w-8 h-8 sm:w-9 sm:h-9 drop-shadow-sm">
    <rect width="42" height="42" x="3" y="3" rx="8" fill="#0077b5"/>
    <path fill="#fff" d="M12.5 19.5h5V35h-5zM15 12.5c-1.6 0-2.8 1.2-2.8 2.7 0 1.4 1.2 2.7 2.8 2.7s2.8-1.2 2.8-2.7c0-1.5-1.2-2.7-2.8-2.7zM20.5 19.5h4.8v2.1h.1c.7-1.3 2.4-2.6 4.9-2.6 5.2 0 6.2 3.4 6.2 7.9V35h-5v-7.3c0-1.7 0-4-2.4-4s-2.8 1.9-2.8 3.9V35h-5v-15.5z"/>
  </svg>
);

// Construction & Engineering Brand Logo
export const DocuVaultLogo = () => (
  <div className="flex items-center gap-2 select-none group cursor-pointer">
    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#130032] flex items-center justify-center text-white shadow-md relative overflow-hidden group-hover:scale-105 transition border border-amber-400/30">
      <div className="w-2.5 h-2.5 rounded-full bg-[#ffc72c] absolute top-1.5 right-1.5"></div>
      <span className="font-extrabold text-lg sm:text-xl text-white font-sans tracking-tighter">d</span>
    </div>
    <div className="flex flex-col">
      <div className="flex items-center gap-1.5">
        <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-[#130032] leading-none">
          docuvault
        </span>
        <span className="text-[9px] sm:text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#ffc72c] text-[#130032] uppercase tracking-wider">
          BUILD PRO
        </span>
      </div>
      <span className="text-[9px] sm:text-[10px] font-bold text-slate-500 tracking-wider flex items-center gap-1">
        <span>Construction & Engineering Vault</span> &bull; <span>Austin, TX</span>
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

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Result state
  const [resultLink, setResultLink] = useState("");
  const [resultSender, setResultSender] = useState("");
  const [resultTitle, setResultTitle] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [copied, setCopied] = useState(false);

  // Modals & Registration
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [registeredUser, setRegisteredUser] = useState(null);
  const [regSuccess, setRegSuccess] = useState(false);
  const [regError, setRegError] = useState("");
  const [regLoading, setRegLoading] = useState(false);

  // Newsletter
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);
  const [newsletterError, setNewsletterError] = useState("");

  const [showTermsModal, setShowTermsModal] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.link) {
          setResultLink(parsed.link);
          setResultSender(parsed.sender || "Contractor");
          setResultTitle(parsed.title || "Project Drawings");
          setExpiresAt(parsed.expiresAt || "");
          setView("success");
        }
      }

      const savedUser = localStorage.getItem(USER_KEY);
      if (savedUser) {
        setRegisteredUser(JSON.parse(savedUser));
      }

      // Restore temporary draft from IndexedDB
      offlineDb.getDraft().then((draft) => {
        if (draft && draft.fileBlob && !saved) {
          const restoredFile = new File([draft.fileBlob], draft.name, { type: draft.type });
          setFiles([restoredFile]);
          if (draft.senderName) setSenderName(draft.senderName);
          if (draft.title) setTitle(draft.title);
          if (draft.message) setMessage(draft.message);
        }
      }).catch((err) => console.warn("IndexedDB read:", err));
    } catch (e) {
      console.warn("Could not parse state:", e);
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
      setErrorMessage("File exceeds 5 MB job site limit. Please select blueprint or CAD specs under 5 MB.");
    }

    if (valid.length > 0) {
      setFiles([valid[0]]);
      offlineDb.saveDraft({
        file: valid[0],
        senderName,
        title,
        message,
      }).catch(() => {});
    }
  };

  const handleRemoveFile = () => {
    setFiles([]);
    offlineDb.clearDraft().catch(() => {});
  };

  const handleTransfer = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (files.length === 0) {
      setErrorMessage("Please select an architectural drawing, contract, or BIM file.");
      return;
    }
    if (!agreedTerms) {
      setErrorMessage("Please accept the Terms & 5-Day Auto-Purge Policy.");
      return;
    }

    setErrorMessage("");
    setIsUploading(true);
    setUploadProgress(20);

    const timer = setInterval(() => {
      setUploadProgress((p) => (p >= 85 ? 85 : p + 15));
    }, 90);

    try {
      const primaryFile = files[0];

      const key = await cryptoEngine.generateKey();
      const exportedKey = await cryptoEngine.exportKeyToBase64(key);
      const encryptedPackage = await cryptoEngine.encryptFile(primaryFile, key);

      const res = await api.uploadEncryptedPackage({
        encryptedBlob: encryptedPackage.encryptedBlob,
        ivHex: encryptedPackage.ivHex,
        originalName: encryptedPackage.originalName,
        originalSize: encryptedPackage.originalSize,
        mimeType: encryptedPackage.mimeType,
        checksumSha256: encryptedPackage.checksumSha256,
        senderName: senderName.trim() || "Project Manager",
        title: title.trim() || "Submittal Package",
        message: message.trim(),
      });

      clearInterval(timer);
      setUploadProgress(100);

      const baseDownloadUrl = res.direct_download_url.startsWith("http")
        ? res.direct_download_url
        : `${window.location.origin}/d/${res.download_key}`;
      const protectedLink = `${baseDownloadUrl}#key=${exportedKey}`;

      const sender = res.sender_name || senderName.trim() || "Project Superintendent";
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

      offlineDb.clearDraft().catch(() => {});
      setIsUploading(false);
      setView("success");
    } catch (err) {
      clearInterval(timer);
      setIsUploading(false);
      setErrorMessage(err.message || "Submittal transfer failed. Please try again.");
    }
  };

  const handleCopyLink = () => {
    if (!resultLink) return;
    navigator.clipboard.writeText(resultLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleResetToMain = () => {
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
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRegisterSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setRegError("");
    if (!regName.trim() || !regEmail.trim() || !regEmail.includes("@")) {
      setRegError("Please enter your full name and valid email address.");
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
      setRegError(err.message || "Registration failed.");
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
      setNewsletterError(err.message || "Could not subscribe.");
    }
  };

  const formatExpiry = (iso) => {
    if (!iso) {
      const d = new Date();
      d.setDate(d.getDate() + 5);
      return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    }
    return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const shareText = encodeURIComponent(
    `Project submittal from ${resultSender || "Contractor"}: ${resultTitle}. Download securely on your phone or tablet: ${resultLink}`
  );
  const shareUrl = encodeURIComponent(resultLink);

  return (
    <div className="min-h-screen bg-[#0d041e] text-slate-100 font-sans selection:bg-[#ffc72c] selection:text-[#130032]">
      
      {/* 1. TOP SUBLIME NAVBAR */}
      <header className="sticky top-0 z-40 bg-[#130032]/90 backdrop-blur-md border-b border-amber-400/20 px-4 sm:px-12 py-3.5 sm:py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div onClick={handleResetToMain} className="cursor-pointer">
            <DocuVaultLogo />
          </div>

          <nav className="hidden lg:flex items-center gap-7 text-xs sm:text-sm font-bold text-slate-300">
            <a href="#construction" className="hover:text-[#ffc72c] transition flex items-center gap-1">
              <HardHat className="w-3.5 h-3.5 text-[#ffc72c]" />
              <span>Construction Blueprints</span>
            </a>
            <a href="#integrations" className="hover:text-[#ffc72c] transition">
              Integrations
            </a>
            <a href="#privacy" className="hover:text-[#ffc72c] transition">
              Job Site Security
            </a>
            <a href="#testimonials" className="hover:text-[#ffc72c] transition">
              General Contractors
            </a>
            <a href="#newsletter" className="hover:text-[#ffc72c] transition">
              Updates
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {registeredUser ? (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-400/15 text-amber-300 text-xs font-bold border border-amber-400/30">
                <User className="w-3.5 h-3.5 text-amber-400" />
                <span className="truncate max-w-[120px]">{registeredUser.name}</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => { setShowRegisterModal(true); setRegSuccess(false); setRegError(""); }}
                className="hidden sm:inline-block px-3.5 py-1.5 text-xs font-bold text-slate-200 hover:text-[#ffc72c] transition cursor-pointer"
              >
                Contractor Sign Up
              </button>
            )}

            <button
              type="button"
              onClick={handleResetToMain}
              className="px-4 py-2 rounded-full bg-[#ffc72c] hover:bg-[#ffb703] text-[#130032] text-xs font-extrabold transition shadow-md shadow-amber-400/20 cursor-pointer flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>Send Submittal</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-slate-300 hover:text-white rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden pt-4 pb-3 border-t border-slate-800 mt-3 space-y-3 text-xs font-bold text-slate-300">
            <a href="#construction" onClick={() => setMobileMenuOpen(false)} className="block py-1">
              Construction & Blueprints
            </a>
            <a href="#integrations" onClick={() => setMobileMenuOpen(false)} className="block py-1">
              Cloud Integrations
            </a>
            <a href="#privacy" onClick={() => setMobileMenuOpen(false)} className="block py-1">
              Job Site Security
            </a>
            <a href="#testimonials" onClick={() => setMobileMenuOpen(false)} className="block py-1">
              Contractor Reviews
            </a>
            {!registeredUser && (
              <button
                type="button"
                onClick={() => { setShowRegisterModal(true); setMobileMenuOpen(false); }}
                className="w-full text-left text-amber-400 font-bold py-2"
              >
                Free Contractor Sign Up (No Card)
              </button>
            )}
          </div>
        )}
      </header>

      {/* ========================================================================= */}
      {/* VIEW 1: SUBLIME CONSTRUCTION & ENGINEERING HOMEPAGE                       */}
      {/* ========================================================================= */}
      {view === "upload" && (
        <div className="space-y-20 pb-20">
          
          {/* HERO SECTION */}
          <section className="relative px-4 sm:px-12 pt-8 sm:pt-14 lg:pt-20 max-w-7xl mx-auto">
            {/* Subtle Architectural Grid Pattern in Background */}
            <div className="absolute inset-0 bg-[radial-gradient(#382668_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none"></div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-14 items-center relative z-10">
              
              {/* LEFT: HEADLINE + DEPOSIT VAULT */}
              <div className="lg:col-span-6 space-y-6">
                
                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-extrabold tracking-wide">
                    <HardHat className="w-3.5 h-3.5 text-amber-400" />
                    <span>ENGINEERED FOR CONSTRUCTION & JOB SITES</span>
                  </div>
                  <TrustpilotBadge />
                </div>

                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.12]">
                  The secure vault for blueprints, CAD specs & construction teams.
                </h1>

                <p className="text-sm sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                  Transfer architectural drawings, BIM models, change orders, and subcontracts up to 5 MB for free. Automatically purges in 5 days so crews never build from outdated revisions.
                </p>

                {/* SUBLIME DEPOSIT VAULT CARD */}
                <div className="bg-[#180a33] rounded-3xl p-5 sm:p-8 shadow-2xl border border-amber-400/30 space-y-4 relative overflow-hidden backdrop-blur-xl">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-700/60">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse"></div>
                      <span className="font-extrabold text-xs uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                        <Compass className="w-3.5 h-3.5" />
                        <span>Job Site Dispatch Vault</span>
                      </span>
                    </div>
                    <span className="text-xs font-extrabold text-slate-900 bg-[#ffc72c] px-3 py-1 rounded-full shadow-sm">
                      Free 5 MB Submittals
                    </span>
                  </div>

                  {isUploading ? (
                    <div className="py-8 text-center space-y-4">
                      <div className="text-4xl font-extrabold text-[#ffc72c]">
                        {uploadProgress}%
                      </div>
                      <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden border border-slate-700">
                        <div
                          className="bg-gradient-to-r from-amber-400 to-yellow-300 h-full transition-all duration-200 rounded-full"
                          style={{ width: `${uploadProgress}%` }}
                        ></div>
                      </div>
                      <p className="text-xs text-slate-400 font-medium">
                        Encrypting drawings and preparing 5-day contractor dispatch link...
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
                          className="group border-2 border-dashed border-amber-400/40 hover:border-amber-400 p-6 sm:p-8 rounded-2xl text-center cursor-pointer bg-slate-900/60 hover:bg-amber-400/5 transition-all"
                        >
                          <div className="w-12 h-12 rounded-2xl bg-amber-400 text-[#130032] flex items-center justify-center mx-auto mb-3 shadow-lg shadow-amber-400/20 group-hover:scale-110 transition">
                            <Plus className="w-6 h-6 stroke-[3]" />
                          </div>
                          <div className="font-extrabold text-sm sm:text-base text-white">
                            Tap or click to select Blueprints, CAD & Specs
                          </div>
                          <div className="text-xs text-slate-400 mt-1">
                            PDF, DWG, DXF, XLSX, DOCX, BIM packages (up to 5 MB free)
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="font-extrabold text-[#ffc72c] hover:underline flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Replace drawing</span>
                            </button>
                            <span className="text-slate-400 font-medium">
                              {formatSize(totalBytes)} / 5 MB
                            </span>
                          </div>

                          <div className="p-3.5 bg-slate-900/80 rounded-xl border border-slate-700 flex items-center justify-between text-xs">
                            <div className="flex flex-col gap-0.5 truncate pr-2">
                              <div className="flex items-center gap-2 truncate">
                                <FileText className="w-4 h-4 text-[#ffc72c] shrink-0" />
                                <span className="truncate font-bold text-white">
                                  {files[0].name}
                                </span>
                                <span className="text-[10px] text-slate-400 shrink-0">
                                  ({formatSize(files[0].size)})
                                </span>
                              </div>
                              <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 pl-6">
                                ⚡ Stored offline in IndexedDB (Safe from site Wi-Fi drops)
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={handleRemoveFile}
                              className="text-slate-400 hover:text-rose-400 p-1.5 cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}

                      {errorMessage && (
                        <div className="p-3 bg-rose-950/80 border border-rose-600/60 text-rose-200 text-xs rounded-xl">
                          {errorMessage}
                        </div>
                      )}

                      {/* Input fields */}
                      <div className="space-y-2.5">
                        <input
                          type="text"
                          value={senderName}
                          onChange={(e) => setSenderName(e.target.value)}
                          placeholder="Superintendent / General Contractor Name"
                          className="w-full text-base sm:text-xs p-3.5 sm:p-3 bg-slate-900/70 border border-slate-700 rounded-xl text-white outline-none focus:border-amber-400 transition placeholder-slate-500"
                        />
                        <input
                          type="text"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="Project / Sheet Title (e.g. Structural Revision A-102)"
                          className="w-full text-base sm:text-xs p-3.5 sm:p-3 bg-slate-900/70 border border-slate-700 rounded-xl text-white outline-none focus:border-amber-400 transition placeholder-slate-500"
                        />
                        <textarea
                          rows={2}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Job site notes or instructions for subcontractors..."
                          className="w-full text-base sm:text-xs p-3.5 sm:p-3 bg-slate-900/70 border border-slate-700 rounded-xl text-white outline-none focus:border-amber-400 transition resize-none placeholder-slate-500"
                        />
                      </div>

                      {/* Terms */}
                      <div className="pt-1">
                        <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-300 select-none">
                          <input
                            type="checkbox"
                            checked={agreedTerms}
                            onChange={(e) => setAgreedTerms(e.target.checked)}
                            className="mt-0.5 w-4 h-4 rounded border-slate-600 text-[#ffc72c] focus:ring-[#ffc72c] cursor-pointer shrink-0"
                          />
                          <span className="leading-snug">
                            I accept the{" "}
                            <button
                              type="button"
                              onClick={() => setShowTermsModal(true)}
                              className="text-[#ffc72c] underline font-bold cursor-pointer"
                            >
                              Terms of Service
                            </button>{" "}
                            & 5-day revision auto-purge protocol.
                          </span>
                        </label>
                      </div>

                      {/* PRIMARY SUBMITTAL DISPATCH BUTTON */}
                      <button
                        type="button"
                        disabled={files.length === 0 || !agreedTerms || isUploading}
                        onClick={handleTransfer}
                        className={`w-full min-h-[52px] py-4 rounded-full font-extrabold text-sm uppercase tracking-wider text-[#130032] transition shadow-xl flex items-center justify-center gap-2 cursor-pointer ${
                          files.length === 0 || !agreedTerms || isUploading
                            ? "bg-slate-700 text-slate-500 cursor-not-allowed shadow-none"
                            : "bg-[#ffc72c] hover:bg-[#ffb703] active:scale-[0.98] shadow-amber-400/25"
                        }`}
                      >
                        <Compass className="w-4 h-4 text-[#130032]" />
                        <span>Generate 5-Day Job Site Link</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <div className="text-center text-[11px] text-slate-400 font-medium">
                        100% Free &bull; Automatic 5-day expiration &bull; Opens on iPhone & Android job site tablets
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT: HIGH-RES CONSTRUCTION & BLUEPRINT HERO VISUAL */}
              <div className="lg:col-span-6 relative mt-4 lg:mt-0">
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-amber-400/30 bg-slate-900 group">
                  <img
                    src="https://images.unsplash.com/photo-1541888946425-d0fbb186156f?auto=format&fit=crop&w=1200&q=80"
                    alt="Engineers reviewing blueprints on modern construction site"
                    className="w-full h-[360px] sm:h-[500px] lg:h-[560px] object-cover object-center opacity-90 group-hover:scale-105 transition duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0d041e] via-[#130032]/40 to-transparent"></div>

                  {/* FLOATING JOB SITE STATUS BADGES */}
                  <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 space-y-3">
                    <div className="p-3.5 sm:p-4 rounded-2xl bg-[#130032]/95 backdrop-blur-md shadow-xl border border-amber-400/40 text-white flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-400 text-[#130032] flex items-center justify-center font-extrabold text-base">
                          🏗️
                        </div>
                        <div>
                          <h4 className="font-extrabold text-xs sm:text-sm text-white">Active Job Site Blueprint Submittal</h4>
                          <p className="text-[10px] sm:text-xs text-amber-200">Architectural, MEP & Structural Specs</p>
                        </div>
                      </div>
                      <span className="text-[10px] sm:text-xs font-bold text-emerald-400 bg-emerald-950/80 px-2.5 py-1 rounded-full border border-emerald-500/40">
                        Tamper-Proof
                      </span>
                    </div>

                    <div className="p-3 sm:p-3.5 rounded-2xl bg-slate-900/90 backdrop-blur-md shadow-lg border border-slate-700 text-white flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
                          📱
                        </div>
                        <div>
                          <h4 className="font-bold text-[11px] sm:text-xs text-slate-200">Tablet & Phone Streaming</h4>
                          <p className="text-[10px] text-slate-400">iOS Files & Android Downloads Ready</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-[#ffc72c] bg-amber-400/10 px-2 py-0.5 rounded">
                        5-Day Purge
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 2. CLOUD INTEGRATIONS LOGO BAR (GOOGLE, SHAREPOINT, ONEDRIVE, DROPBOX) */}
          <section id="integrations" className="bg-[#14062c] border-y border-amber-400/20 py-12 px-4 sm:px-12">
            <div className="max-w-7xl mx-auto space-y-8">
              <div className="text-center space-y-2">
                <span className="text-[10px] sm:text-xs font-extrabold text-[#ffc72c] uppercase tracking-widest">
                  ENTERPRISE CONSTRUCTION INTEGRATIONS
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                  Seamlessly Dispatches Alongside Your Construction Software
                </h3>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 items-center justify-items-center">
                
                {/* Google Drive */}
                <div className="flex items-center gap-3 bg-white/5 border border-slate-700/60 hover:border-amber-400/60 p-4 rounded-2xl w-full max-w-[240px] justify-center transition">
                  <GoogleDriveLogo />
                  <div className="text-left">
                    <div className="font-extrabold text-xs text-white">Google Drive</div>
                    <div className="text-[10px] text-slate-400">Workspace Files</div>
                  </div>
                </div>

                {/* Microsoft SharePoint */}
                <div className="flex items-center gap-3 bg-white/5 border border-slate-700/60 hover:border-amber-400/60 p-4 rounded-2xl w-full max-w-[240px] justify-center transition">
                  <SharePointLogo />
                  <div className="text-left">
                    <div className="font-extrabold text-xs text-white">SharePoint</div>
                    <div className="text-[10px] text-slate-400">Enterprise BIM Docs</div>
                  </div>
                </div>

                {/* Microsoft OneDrive */}
                <div className="flex items-center gap-3 bg-white/5 border border-slate-700/60 hover:border-amber-400/60 p-4 rounded-2xl w-full max-w-[240px] justify-center transition">
                  <OneDriveLogo />
                  <div className="text-left">
                    <div className="font-extrabold text-xs text-white">OneDrive</div>
                    <div className="text-[10px] text-slate-400">Microsoft 365 Sync</div>
                  </div>
                </div>

                {/* Dropbox */}
                <div className="flex items-center gap-3 bg-white/5 border border-slate-700/60 hover:border-amber-400/60 p-4 rounded-2xl w-full max-w-[240px] justify-center transition">
                  <DropboxLogo />
                  <div className="text-left">
                    <div className="font-extrabold text-xs text-white">Dropbox</div>
                    <div className="text-[10px] text-slate-400">Design Deliverables</div>
                  </div>
                </div>

              </div>
            </div>
          </section>

          {/* 3. CONSTRUCTION WORKFLOWS & BLUEPRINTS BREAKDOWN */}
          <section id="construction" className="px-4 sm:px-12 max-w-7xl mx-auto space-y-12">
            <div className="text-center space-y-3 max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/10 text-amber-300 text-xs font-extrabold">
                <Ruler className="w-3.5 h-3.5" />
                <span>FIELD-PROVEN WORKFLOWS</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
                Built for High-Stakes Construction Projects
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Construction schedules cannot afford email bounce errors, file size limits, or corrupted drawings. DocuVault delivers mission-critical files straight into the hands of field crews.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              {/* Feature 1 */}
              <div className="bg-[#180a33] p-8 rounded-3xl border border-slate-700/80 hover:border-amber-400/50 shadow-xl space-y-4 transition group">
                <div className="w-12 h-12 rounded-2xl bg-amber-400 text-[#130032] flex items-center justify-center font-extrabold text-xl group-hover:scale-110 transition">
                  📐
                </div>
                <h3 className="text-lg font-extrabold text-white">1. Blueprint & CAD Submittals</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Send high-resolution architectural revisions, MEP engineering schematics, and DWG/PDF sheets directly to subcontractors and site managers with zero delay.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="bg-[#180a33] p-8 rounded-3xl border border-slate-700/80 hover:border-amber-400/50 shadow-xl space-y-4 transition group">
                <div className="w-12 h-12 rounded-2xl bg-blue-500 text-white flex items-center justify-center font-extrabold text-xl group-hover:scale-110 transition">
                  📑
                </div>
                <h3 className="text-lg font-extrabold text-white">2. Change Orders & Lien Waivers</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Exchange signed subcontracts, pay applications, and lien releases with tamper-verified proof that files were not modified during transmission.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="bg-[#180a33] p-8 rounded-3xl border border-slate-700/80 hover:border-amber-400/50 shadow-xl space-y-4 transition group">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center font-extrabold text-xl group-hover:scale-110 transition">
                  ⏱️
                </div>
                <h3 className="text-lg font-extrabold text-white">3. 5-Day Version Control</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Avoid costly construction errors caused by outdated drawings. Links expire in 5 days, ensuring trades always build against the latest verified plans.
                </p>
              </div>

            </div>
          </section>

          {/* 4. JOB SITE PRIVACY & ANTI-TAMPER ADVANTAGE */}
          <section id="privacy" className="px-4 sm:px-12 max-w-7xl mx-auto">
            <div className="bg-gradient-to-br from-[#1b0a3a] to-[#250d4f] rounded-3xl p-8 sm:p-14 border border-amber-400/30 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/10 text-amber-300 text-xs font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Job Site Confidentiality</span>
                </div>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                  Why Construction Executives Trust DocuVault
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Proprietary bids, structural engineering specs, and financial subcontracts contain sensitive trade data. DocuVault isolates your files inside browser memory before sending, rendering cloud intermediaries completely blind to your confidential plans.
                </p>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-slate-200">
                <div className="flex items-start gap-3 p-3.5 bg-white/5 rounded-2xl border border-white/10">
                  <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-extrabold text-white">Client-Side Drawing Protection:</span> Files are secured in memory before network dispatch.
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3.5 bg-white/5 rounded-2xl border border-white/10">
                  <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-extrabold text-white">Tamper-Proof Integrity Check:</span> If any bit is corrupted or modified, delivery halts instantly.
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3.5 bg-white/5 rounded-2xl border border-white/10">
                  <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-extrabold text-white">Offline IndexedDB Resilience:</span> Job site Wi-Fi drops won't lose your upload draft.
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 5. TESTIMONIALS FROM GENERAL CONTRACTORS & ARCHITECTS */}
          <section id="testimonials" className="bg-[#14062c] py-16 px-4 sm:px-12 border-y border-amber-400/20">
            <div className="max-w-7xl mx-auto space-y-12">
              <div className="text-center space-y-3 max-w-2xl mx-auto">
                <TrustpilotBadge />
                <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                  Trusted by Over 500+ General Contractors
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                
                <div className="bg-[#180a33] p-7 rounded-3xl border border-slate-700 shadow-lg space-y-5 flex flex-col justify-between">
                  <p className="text-xs sm:text-sm text-slate-300 italic leading-relaxed">
                    "We dispatch over 40 structural drawing sets a week across 5 commercial job sites. DocuVault streams directly to iPads without requiring subcontractors to install any software."
                  </p>
                  <div className="flex items-center gap-3 pt-3 border-t border-slate-800">
                    <img
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
                      alt="Tom Gallagher"
                      className="w-11 h-11 rounded-full object-cover border border-amber-400"
                    />
                    <div>
                      <h4 className="font-extrabold text-xs text-white">Tom Gallagher</h4>
                      <p className="text-[10px] text-amber-300">Senior Project Manager, Apex Commercial Build</p>
                    </div>
                  </div>
                </div>

                <div className="bg-[#180a33] p-7 rounded-3xl border border-slate-700 shadow-lg space-y-5 flex flex-col justify-between">
                  <p className="text-xs sm:text-sm text-slate-300 italic leading-relaxed">
                    "The 5-day expiration prevents our framing trades from accidentally reading superseded architectural revisions. It saves us thousands in rework."
                  </p>
                  <div className="flex items-center gap-3 pt-3 border-t border-slate-800">
                    <img
                      src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80"
                      alt="Elena Rostova"
                      className="w-11 h-11 rounded-full object-cover border border-amber-400"
                    />
                    <div>
                      <h4 className="font-extrabold text-xs text-white">Elena Rostova, AIA</h4>
                      <p className="text-[10px] text-amber-300">Lead Architect, Horizon Design Studio</p>
                    </div>
                  </div>
                </div>

                <div className="bg-[#180a33] p-7 rounded-3xl border border-slate-700 shadow-lg space-y-5 flex flex-col justify-between">
                  <p className="text-xs sm:text-sm text-slate-300 italic leading-relaxed">
                    "Zero spam, zero popups, and 100% free with no surprise charges. Works alongside our Microsoft SharePoint and Google Drive folders flawlessly."
                  </p>
                  <div className="flex items-center gap-3 pt-3 border-t border-slate-800">
                    <img
                      src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80"
                      alt="Carlos Mendez"
                      className="w-11 h-11 rounded-full object-cover border border-amber-400"
                    />
                    <div>
                      <h4 className="font-extrabold text-xs text-white">Carlos Mendez</h4>
                      <p className="text-[10px] text-amber-300">Operations Director, Mendez Civil Engineering</p>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </section>

          {/* 6. NEWSLETTER SUBSCRIPTION */}
          <section id="newsletter" className="px-4 sm:px-12 max-w-7xl mx-auto">
            <div className="bg-gradient-to-br from-[#180a33] to-[#200c42] rounded-3xl p-6 sm:p-12 shadow-2xl border border-amber-400/30 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl text-center md:text-left">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/10 text-amber-300 text-xs font-bold">
                  <Mail className="w-3.5 h-3.5" />
                  <span>Construction Tech Digest</span>
                </div>
                <h3 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Get job site security advisories & BIM transfer updates.
                </h3>
                <p className="text-xs sm:text-sm text-slate-300">
                  Stay updated on new field features, CAD drawing sharing tips, and platform upgrades.
                </p>
              </div>

              <div className="w-full md:w-auto min-w-[280px] sm:min-w-[320px]">
                {newsletterSuccess ? (
                  <div className="p-4 bg-emerald-500/20 border border-emerald-500/40 rounded-2xl flex items-center gap-3 text-emerald-200 text-xs font-semibold">
                    <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
                    <span>Thank you for subscribing!</span>
                  </div>
                ) : (
                  <form onSubmit={handleNewsletterSubmit} className="space-y-2">
                    <div className="flex items-center gap-1.5 bg-slate-900/90 p-1.5 rounded-full border border-slate-700">
                      <input
                        type="email"
                        value={newsletterEmail}
                        onChange={(e) => setNewsletterEmail(e.target.value)}
                        placeholder="Enter work email"
                        className="bg-transparent text-white placeholder-slate-500 text-xs px-3 sm:px-4 py-2 outline-none flex-1 min-w-0"
                      />
                      <button
                        type="submit"
                        className="px-4 sm:px-5 py-2.5 bg-[#ffc72c] hover:bg-[#ffb703] text-[#130032] font-extrabold text-xs rounded-full transition cursor-pointer shrink-0"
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

          {/* 7. AUSTIN, TEXAS HEADQUARTERS */}
          <section id="about" className="px-4 sm:px-12 max-w-7xl mx-auto">
            <div className="bg-[#14062c] rounded-3xl p-6 sm:p-12 border border-amber-400/20 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-bold">
                  <span>LiteFlash Company</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Built in Austin, Texas for Construction & Engineering.
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  We engineered DocuVault so that confidential project blueprints and bids remain completely shielded. 100% free with no surprise charges.
                </p>
              </div>

              <div className="bg-[#180a33] rounded-2xl p-5 space-y-2.5 text-xs border border-slate-700 text-slate-300">
                <div className="flex items-center gap-2 text-white font-bold">
                  <Building2 className="w-4 h-4 text-amber-400" />
                  <span>Headquarters: Austin, Texas, USA</span>
                </div>
                <p>100 Congress Avenue, Suite 2000, Austin, TX 78701</p>
                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-slate-400">
                  <span>Inquiries: contact@liteflash.io</span>
                  <span className="text-[#ffc72c] font-bold">100% Free Forever</span>
                </div>
              </div>
            </div>
          </section>

        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 2: "YOUR FILE IS READY!" SUCCESS SCREEN WITH "BACK TO HOME"         */}
      {/* ========================================================================= */}
      {view === "success" && (
        <main className="max-w-4xl mx-auto px-4 sm:px-12 py-8 sm:py-14 space-y-8 font-sans">
          
          {/* Top Return to Home Button */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handleResetToMain}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition border border-white/15 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>← Back to Main Homepage</span>
            </button>

            <span className="text-xs font-bold text-amber-300 bg-amber-400/10 px-3 py-1 rounded-full border border-amber-400/30">
              ⏱️ 5-Day Auto-Purge Active
            </span>
          </div>

          {/* MAIN READY CONTAINER */}
          <div className="bg-[#180a33] rounded-3xl p-6 sm:p-12 shadow-2xl border border-amber-400/40 space-y-8">
            
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center pb-6 border-b border-slate-700/60">
              <div className="md:col-span-8 space-y-2 text-center md:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/40">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Submittal Package Ready for Job Site</span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                  Your File is Ready!
                </h1>
                <p className="text-xs sm:text-sm text-slate-300">
                  Share this link with your superintendents, subcontractors, or engineers for instant mobile downloading.
                </p>
              </div>

              <div className="md:col-span-4 flex justify-center">
                <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden shadow-lg border-2 border-[#ffc72c]">
                  <img
                    src="https://images.unsplash.com/photo-1541888946425-d0fbb186156f?auto=format&fit=crop&w=400&q=80"
                    alt="Engineers on Site"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-amber-400/20"></div>
                  <div className="absolute bottom-1 right-1 bg-emerald-500 text-white rounded-full p-1 shadow">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                </div>
              </div>
            </div>

            {/* DIRECT DOWNLOAD LINK BOX */}
            <div className="space-y-3 p-5 sm:p-8 bg-slate-900/80 rounded-2xl border border-slate-700">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                <span className="font-extrabold text-[#ffc72c] uppercase tracking-wider flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5" />
                  <span>DIRECT 5-DAY JOB SITE LINK</span>
                </span>
                <span className="text-[10px] sm:text-[11px] font-bold bg-amber-400/20 text-amber-300 px-2.5 py-0.5 rounded-full w-fit">
                  Expires {formatExpiry(expiresAt)}
                </span>
              </div>

              <div className="p-3.5 sm:p-4 bg-black/50 rounded-xl text-xs sm:text-sm font-mono font-bold text-amber-200 break-all select-all border border-slate-700">
                {resultLink}
              </div>

              {/* SINGLE PROMINENT COPY BUTTON */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className={`w-full min-h-[52px] py-4 px-6 rounded-full font-extrabold text-xs sm:text-sm uppercase tracking-wider text-[#130032] transition shadow-xl flex items-center justify-center gap-2 cursor-pointer ${
                    copied
                      ? "bg-emerald-500 text-white shadow-emerald-500/25"
                      : "bg-[#ffc72c] hover:bg-[#ffb703] shadow-amber-400/25 active:scale-[0.98]"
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

            {/* DIRECT SHARE APPS */}
            <div className="space-y-3 text-center pt-2">
              <span className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Share Directly to Job Site Apps:
              </span>
              <div className="flex items-center justify-center gap-4 sm:gap-8 flex-wrap">
                <a href={`mailto:?subject=${encodeURIComponent(resultTitle || "Drawings")}&body=${shareText}`} target="_blank" rel="noopener noreferrer" className="p-2 transform hover:scale-120 transition">
                  <GmailIcon />
                </a>
                <a href={`https://api.whatsapp.com/send?text=${shareText}`} target="_blank" rel="noopener noreferrer" className="p-2 transform hover:scale-120 transition">
                  <WhatsAppIcon />
                </a>
                <a href={`https://t.me/share/url?url=${shareUrl}&text=${shareText}`} target="_blank" rel="noopener noreferrer" className="p-2 transform hover:scale-120 transition">
                  <TelegramIcon />
                </a>
                <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`} target="_blank" rel="noopener noreferrer" className="p-2 transform hover:scale-120 transition">
                  <LinkedinIcon />
                </a>
              </div>
            </div>

            {/* RETURN BUTTON */}
            <div className="pt-4">
              <button
                type="button"
                onClick={handleResetToMain}
                className="w-full min-h-[48px] py-3 bg-white/10 hover:bg-white/20 rounded-full text-xs font-bold text-white transition cursor-pointer flex items-center justify-center gap-2 border border-white/20"
              >
                <Home className="w-4 h-4" />
                <span>Return to Main Homepage & Dispatch Another File</span>
              </button>
            </div>

          </div>
        </main>
      )}

      {/* 4. FOOTER */}
      <footer className="bg-[#0b0319] text-slate-400 text-xs px-4 sm:px-12 py-12 border-t border-amber-400/20">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2 text-white font-extrabold text-lg">
                <span>docuvault</span>
                <span className="text-[10px] text-[#ffc72c] font-bold">BUILD PRO</span>
              </div>
              <p className="text-[11px] text-slate-500">
                100 Congress Ave, Suite 2000, Austin, TX 78701 &bull; contact@liteflash.io
              </p>
            </div>

            <div className="flex flex-wrap gap-4 sm:gap-6 text-slate-300 font-semibold text-xs">
              <button type="button" onClick={handleResetToMain} className="hover:text-[#ffc72c] transition">
                Main Homepage
              </button>
              <button type="button" onClick={() => setShowTermsModal(true)} className="hover:text-[#ffc72c] transition">
                Terms of Service
              </button>
              <button type="button" onClick={() => setShowTermsModal(true)} className="hover:text-[#ffc72c] transition">
                Job Site Privacy
              </button>
              <a href="#newsletter" className="hover:text-[#ffc72c] transition">
                Newsletter
              </a>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
            <div>
              &copy; 2026 LiteFlash Company. Designed for Construction, Architectural & Engineering Teams.
            </div>
            <div className="flex items-center gap-2.5 font-bold text-amber-300">
              <span>Google Drive &bull; SharePoint &bull; OneDrive &bull; Dropbox Compatible</span>
            </div>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-[#180a33] p-6 sm:p-8 rounded-3xl shadow-2xl space-y-5 border border-amber-400/40 text-white">
            <div className="flex items-center justify-between pb-3 border-b border-slate-700">
              <DocuVaultLogo />
              <button type="button" onClick={() => setShowRegisterModal(false)} className="text-slate-400 hover:text-white p-2">
                <X className="w-5 h-5" />
              </button>
            </div>

            {regSuccess ? (
              <div className="py-6 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto text-2xl font-bold border border-emerald-500/40">
                  ✓
                </div>
                <h3 className="text-lg font-bold text-white">
                  Welcome, {registeredUser?.name}!
                </h3>
                <p className="text-xs text-slate-300">
                  Your free Contractor Vault account is active with zero hidden fees.
                </p>
                <button type="button" onClick={() => setShowRegisterModal(false)} className="w-full py-3 bg-[#ffc72c] text-[#130032] font-extrabold text-xs rounded-full">
                  Start Sending Drawings
                </button>
              </div>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold bg-amber-400/20 text-amber-300 px-2.5 py-0.5 rounded-full">
                    100% Free Contractor Account
                  </span>
                  <h3 className="text-xl font-extrabold text-white">Create Free Account</h3>
                </div>

                {regError && <div className="p-2.5 bg-rose-950/80 text-rose-200 text-xs rounded-xl border border-rose-600">{regError}</div>}

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Your Full Name / Company</label>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Marcus Vance Construction"
                    className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Work Email</label>
                  <input
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="superintendent@buildcorp.com"
                    className="w-full text-xs p-3 bg-slate-900 border border-slate-700 rounded-xl text-white outline-none focus:border-amber-400"
                  />
                </div>

                <button type="submit" disabled={regLoading} className="w-full py-3.5 bg-[#ffc72c] hover:bg-[#ffb703] text-[#130032] font-extrabold text-xs uppercase tracking-wider rounded-full shadow-lg">
                  {regLoading ? "Registering..." : "Create Free Account"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* TERMS MODAL */}
      {showTermsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-lg bg-[#180a33] p-6 sm:p-8 rounded-3xl shadow-2xl max-h-[85vh] overflow-y-auto space-y-4 text-white border border-slate-700 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-700">
              <DocuVaultLogo />
              <button type="button" onClick={() => setShowTermsModal(false)} className="text-slate-400 hover:text-white p-2">
                <X className="w-5 h-5" />
              </button>
            </div>
            <h4 className="font-extrabold text-amber-300 text-sm">Construction Drawing Transfer & 5-Day Auto-Purge Protocol</h4>
            <p className="text-slate-300 leading-relaxed">
              DocuVault by LiteFlash provides free, tamper-proof submittal transfers up to 5 MB. All transfer packages automatically expire in five (5) days to enforce project revision discipline on active construction sites.
            </p>
            <div className="pt-3 flex justify-end">
              <button type="button" onClick={() => { setAgreedTerms(true); setShowTermsModal(false); }} className="px-6 py-2.5 bg-[#ffc72c] text-[#130032] font-bold rounded-full">
                I Understand & Accept
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
