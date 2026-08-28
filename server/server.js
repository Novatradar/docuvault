import express from "express";
import cors from "cors";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import mime from "mime-types";
import storage from "./storage.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

// Setup directories
const UPLOADS_DIR = path.join(__dirname, "uploads");
const DATA_DIR = path.join(__dirname, "data");
const DIST_DIR = path.join(__dirname, "..", "dist");

[UPLOADS_DIR, DATA_DIR].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Configure Multer storage for encrypted ciphertext payloads
const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `vault-enc-${uniqueSuffix}.enc`);
  },
});

const upload = multer({
  storage: diskStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB encrypted buffer cap
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Periodic auto-purge of expired files (> 5 days)
const purgeExpiredFiles = () => {
  try {
    const now = new Date();
    const files = storage.files;
    let purgedCount = 0;

    for (let i = files.length - 1; i >= 0; i--) {
      const f = files[i];
      if (f.expires_at && now > new Date(f.expires_at)) {
        if (f.saved_name) {
          const filePath = path.join(UPLOADS_DIR, f.saved_name);
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        }
        files.splice(i, 1);
        purgedCount++;
      }
    }

    if (purgedCount > 0) {
      storage.save();
      console.log(`[Auto-Purge] Cleaned up ${purgedCount} expired files.`);
    }
  } catch (err) {
    console.error("[Auto-Purge Error]:", err);
  }
};

setInterval(purgeExpiredFiles, 60 * 60 * 1000);
purgeExpiredFiles();

// Serve static frontend assets
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
}

// Health Check
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// 1. POST /api/upload-encrypted - Client-Side Encrypted Zero-Knowledge Upload
app.post("/api/upload-encrypted", upload.single("file"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: "No encrypted file payload received." });
    }

    const {
      ivHex = "",
      originalName = "document",
      originalSize = req.file.size,
      mimeType = "application/octet-stream",
      checksumSha256 = "",
      senderName = "",
      title = "",
      message = "",
    } = req.body;

    const host = req.get("host") || `localhost:${PORT}`;
    const protocol = req.protocol;

    const doc = storage.addFile({
      originalName,
      savedName: req.file.filename,
      size: Number(originalSize) || req.file.size,
      mimeType,
      ivHex,
      checksumSha256,
      isEncrypted: true,
      senderName,
      title,
      message,
    });

    const directDownloadUrl = `${protocol}://${host}/d/${doc.download_key}`;

    res.status(201).json({
      success: true,
      download_key: doc.download_key,
      direct_download_url: directDownloadUrl,
      sender_name: doc.sender_name,
      expires_at: doc.expires_at,
    });
  } catch (err) {
    console.error("Encrypted upload error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. GET /api/download-payload/:downloadKey - Serves ciphertext & cryptographic headers
app.get("/api/download-payload/:downloadKey", (req, res) => {
  try {
    const { downloadKey } = req.params;
    const file = storage.getFileByDownloadKey(downloadKey);

    if (!file || file.isExpired) {
      return res.status(404).json({ error: "File expired or not found." });
    }

    const filePath = path.resolve(UPLOADS_DIR, file.saved_name);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: "File missing from vault." });
    }

    storage.incrementDownload(downloadKey);

    res.setHeader("X-DocuVault-Original-Name", encodeURIComponent(file.original_name));
    res.setHeader("X-DocuVault-Mime-Type", file.mime_type);
    res.setHeader("X-DocuVault-IV", file.iv_hex || "");
    res.setHeader("X-DocuVault-Checksum", file.checksum_sha256 || "");
    res.setHeader("X-DocuVault-Sender", encodeURIComponent(file.sender_name));
    res.setHeader("X-DocuVault-Title", encodeURIComponent(file.title));
    res.setHeader("Content-Type", "application/octet-stream");

    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  } catch (err) {
    console.error("Payload retrieval error:", err);
    res.status(500).json({ error: err.message });
  }
});


// 4. POST /api/register - Free Registration (Name + Email only, No Credit Card, Zero Charges)
app.post("/api/register", (req, res) => {
  try {
    const { name, email } = req.body;
    if (!name || !name.trim() || !email || !email.trim()) {
      return res.status(400).json({ success: false, error: "Please provide both your name and email." });
    }

    const usersFile = path.join(DATA_DIR, "users.json");
    let users = [];
    if (fs.existsSync(usersFile)) {
      users = JSON.parse(fs.readFileSync(usersFile, "utf8"));
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = users.find(u => u.email === cleanEmail);
    if (existing) {
      return res.status(200).json({
        success: true,
        isExisting: true,
        message: "Welcome back! Your free account is active.",
        user: { name: existing.name, email: existing.email }
      });
    }

    const newUser = {
      id: "usr_" + Math.random().toString(36).substr(2, 9),
      name: name.trim(),
      email: cleanEmail,
      plan: "100% Free - No Hidden Charges",
      created_at: new Date().toISOString()
    };

    users.push(newUser);
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2), "utf8");

    res.status(201).json({
      success: true,
      message: "Account registered successfully! 100% free with no hidden fees.",
      user: newUser
    });
  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 5. POST /api/newsletter - Newsletter Subscription
app.post("/api/newsletter", (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !email.trim() || !email.includes("@")) {
      return res.status(400).json({ success: false, error: "Please provide a valid email address." });
    }

    const subsFile = path.join(DATA_DIR, "subscribers.json");
    let subscribers = [];
    if (fs.existsSync(subsFile)) {
      subscribers = JSON.parse(fs.readFileSync(subsFile, "utf8"));
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!subscribers.includes(cleanEmail)) {
      subscribers.push(cleanEmail);
      fs.writeFileSync(subsFile, JSON.stringify(subscribers, null, 2), "utf8");
    }

    res.status(200).json({
      success: true,
      message: "Thank you for subscribing to DocuVault updates!"
    });
  } catch (err) {
    console.error("Newsletter error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Dedicated Expired Page Route
app.get("/expired", (req, res) => {
  const publicDir = path.join(__dirname, "..", "public");
  res.sendFile("expired.html", { root: publicDir });
});

// 3. GET /d/:downloadKey - 0-Second Client-Side Zero-Knowledge Decryption & Download Page
app.get("/d/:downloadKey", (req, res) => {
  const { downloadKey } = req.params;
  const file = storage.getFileByDownloadKey(downloadKey);

  if (!file || file.isExpired) {
    const publicDir = path.join(__dirname, "..", "public");
    return res.status(404).sendFile("expired.html", { root: publicDir });
  }

  res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Download Document — DocuVault</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes, viewport-fit=cover">
  <meta name="theme-color" content="#130032">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #0d041e;
      color: #f8fafc;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      padding: 1.25rem;
      -webkit-text-size-adjust: 100%;
    }
    .back-home-top {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      color: #cbd5e1;
      text-decoration: none;
      font-size: 0.825rem;
      font-weight: 700;
      margin-bottom: 1.25rem;
      padding: 0.4rem 0.9rem;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 9999px;
      transition: all 0.2s;
    }
    .back-home-top:hover {
      background: rgba(255, 255, 255, 0.15);
      color: #ffc72c;
    }
    .card {
      background: #180a33;
      padding: 2.25rem 1.75rem;
      border-radius: 1.75rem;
      max-width: 440px;
      width: 100%;
      text-align: center;
      box-shadow: 0 20px 50px -10px rgba(0, 0, 0, 0.5);
      border: 1px solid rgba(255, 199, 44, 0.35);
    }
    .logo {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 800;
      font-size: 1.2rem;
      color: #ffffff;
      margin-bottom: 1.25rem;
      text-decoration: none;
    }
    .success-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.75rem;
      font-weight: 800;
      background: rgba(16, 185, 129, 0.2);
      color: #6ee7b7;
      padding: 0.35rem 0.85rem;
      border-radius: 9999px;
      margin-bottom: 1.25rem;
      border: 1px solid rgba(16, 185, 129, 0.4);
    }
    h1 {
      font-size: 1.45rem;
      font-weight: 800;
      color: #ffffff;
      letter-spacing: -0.02em;
      margin-bottom: 0.5rem;
    }
    p.subtitle {
      color: #cbd5e1;
      font-size: 0.925rem;
      line-height: 1.5;
      margin-bottom: 1.5rem;
    }
    .btn-download {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      width: 100%;
      min-height: 50px;
      background: #ffc72c;
      color: #130032;
      text-decoration: none;
      padding: 0.85rem 1.25rem;
      border-radius: 9999px;
      font-weight: 800;
      font-size: 0.95rem;
      border: none;
      cursor: pointer;
      box-shadow: 0 8px 18px -4px rgba(255, 199, 44, 0.4);
      -webkit-tap-highlight-color: transparent;
      transition: all 0.15s ease;
    }
    .btn-download:hover { background: #ffb703; }
    .btn-download:active { transform: scale(0.98); }
    .btn-preview {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      min-height: 40px;
      background: transparent;
      color: #ffc72c;
      text-decoration: none;
      padding: 0.6rem;
      border-radius: 9999px;
      font-weight: 700;
      font-size: 0.85rem;
      margin-top: 0.5rem;
      cursor: pointer;
    }
    .btn-preview:hover { text-decoration: underline; }
    .expiry-tag {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-size: 0.75rem;
      color: #fef08a;
      background: rgba(254, 240, 138, 0.1);
      border: 1px solid rgba(254, 240, 138, 0.25);
      padding: 0.35rem 0.85rem;
      border-radius: 8px;
      margin-top: 1.5rem;
      font-weight: 600;
    }
    .btn-back-main {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      min-height: 44px;
      background: rgba(255, 255, 255, 0.08);
      color: #ffffff;
      text-decoration: none;
      padding: 0.75rem;
      border-radius: 9999px;
      font-weight: 700;
      font-size: 0.85rem;
      margin-top: 1.25rem;
      border: 1px solid rgba(255, 255, 255, 0.15);
      transition: all 0.2s;
    }
    .btn-back-main:hover {
      background: rgba(255, 255, 255, 0.15);
      color: #ffc72c;
    }
    .footer-note {
      font-size: 0.75rem;
      color: #64748b;
      margin-top: 1.25rem;
    }
    .error-box {
      display: none;
      background: #450a0a;
      border: 1px solid #dc2626;
      color: #fecaca;
      padding: 1rem;
      border-radius: 1rem;
      font-size: 0.85rem;
      text-align: left;
      margin-top: 1rem;
    }
    .spinner {
      width: 40px;
      height: 40px;
      border: 3px solid rgba(255, 255, 255, 0.2);
      border-top: 3px solid #ffc72c;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      margin: 1.25rem auto;
    }
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
  </style>
</head>
<body>
  
  <a href="/" class="back-home-top">
    <span>← Back to Main Homepage</span>
  </a>

  <div class="card">
    <a href="/" class="logo">
      <svg width="26" height="26" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#ffc72c"/><circle cx="50" cy="50" r="16" fill="#130032"/></svg>
      docuvault <span style="font-size: 0.65rem; background: #ffc72c; color: #130032; padding: 2px 6px; border-radius: 4px; font-weight: 800;">PRO</span>
    </a>

    <div>
      <div class="success-badge">
        ✓ Verified Protected Stream
      </div>
    </div>

    <h1 id="status-title">Preparing Your Download...</h1>
    <p id="status-desc" class="subtitle">Checking transfer integrity and starting your download...</p>

    <div id="loader" class="spinner"></div>

    <div id="action-area" style="display: none;">
      <a id="btn-manual" class="btn-download" href="#" target="_blank">
        <span>Tap to Open / Save File</span>
      </a>
      <a id="btn-preview" class="btn-preview" href="#" target="_blank" style="display: none;">
        Preview in Browser
      </a>

      <div>
        <div class="expiry-tag">
          ⏱️ This transfer link will expire in 5 days
        </div>
      </div>

      <a href="/" class="btn-back-main">
        Go to DocuVault Main Website
      </a>
    </div>

    <div id="error-box" class="error-box"></div>

    <div class="footer-note">
      DocuVault by LiteFlash &bull; Austin, Texas
    </div>
  </div>

  <script>
    async function runDownload() {
      const downloadKey = "${downloadKey}";
      const errorBox = document.getElementById("error-box");
      const loader = document.getElementById("loader");
      const title = document.getElementById("status-title");
      const desc = document.getElementById("status-desc");
      const actionArea = document.getElementById("action-area");
      const btnManual = document.getElementById("btn-manual");
      const btnPreview = document.getElementById("btn-preview");

      try {
        const hash = window.location.hash.substring(1);
        const params = new URLSearchParams(hash);
        const keyBase64 = params.get("key");

        if (!keyBase64) {
          throw new Error("Missing transfer security key in link. Please click the full link sent by your sender.");
        }

        let base64 = keyBase64.replace(/-/g, "+").replace(/_/g, "/");
        while (base64.length % 4 !== 0) base64 += "=";
        const binary = atob(base64);
        const keyBytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          keyBytes[i] = binary.charCodeAt(i);
        }

        const cryptoKey = await window.crypto.subtle.importKey(
          "raw",
          keyBytes.buffer,
          { name: "AES-GCM", length: 256 },
          false,
          ["decrypt"]
        );

        const res = await fetch("/api/download-payload/" + downloadKey);
        if (!res.ok) throw new Error("File expired or no longer available.");

        const rawOriginalName = res.headers.get("X-DocuVault-Original-Name");
        const originalName = rawOriginalName ? decodeURIComponent(rawOriginalName) : "document";
        const mimeType = res.headers.get("X-DocuVault-Mime-Type") || "application/octet-stream";
        const ivHex = res.headers.get("X-DocuVault-IV") || "";
        const expectedChecksum = res.headers.get("X-DocuVault-Checksum") || "";

        const ciphertextBuffer = await res.arrayBuffer();

        const ivBytes = new Uint8Array(ivHex.match(/.{1,2}/g).map(b => parseInt(b, 16)));
        let decryptedBuffer;
        try {
          decryptedBuffer = await window.crypto.subtle.decrypt(
            { name: "AES-GCM", iv: ivBytes, tagLength: 128 },
            cryptoKey,
            ciphertextBuffer
          );
        } catch (decErr) {
          throw new Error("⚠️ Verification failed: file was altered or corrupted on server. Aborted for safety.");
        }

        if (expectedChecksum) {
          const hashBuffer = await window.crypto.subtle.digest("SHA-256", decryptedBuffer);
          const actualChecksum = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, "0")).join("");
          if (actualChecksum !== expectedChecksum) {
            throw new Error("⚠️ Integrity mismatch: file rejected.");
          }
        }

        const blob = new Blob([decryptedBuffer], { type: mimeType });
        const blobUrl = URL.createObjectURL(blob);

        btnManual.href = blobUrl;
        btnManual.download = originalName;

        if (mimeType.startsWith("image/") || mimeType.includes("pdf") || mimeType.includes("text")) {
          btnPreview.href = blobUrl;
          btnPreview.style.display = "inline-flex";
        }

        const downloadDirectly = () => {
          const a = document.createElement("a");
          a.href = blobUrl;
          a.download = originalName;
          document.body.appendChild(a);
          a.click();
          setTimeout(() => {
            try { document.body.removeChild(a); } catch(e) {}
          }, 100);
        };

        try {
          downloadDirectly();
        } catch (e) {
          console.warn("Auto-download waiting for user gesture:", e);
        }

        loader.style.display = "none";
        title.textContent = "Your document has been downloaded.";
        desc.textContent = "Preview in downloads.";
        actionArea.style.display = "block";

      } catch (err) {
        loader.style.display = "none";
        title.textContent = "Unable to Download";
        desc.textContent = "Security verification could not be completed.";
        errorBox.style.display = "block";
        errorBox.textContent = err.message;
      }
    }

    window.addEventListener("DOMContentLoaded", runDownload);
  </script>
</body>
</html>
  `);
});

// Fallback to index.html for SPA routes
app.use((req, res) => {
  if (fs.existsSync(path.join(DIST_DIR, "index.html"))) {
    res.sendFile("index.html", { root: DIST_DIR });
  } else {
    res.status(200).send("DocuVault Server Running.");
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`DocuVault Zero-Knowledge Server running on http://0.0.0.0:${PORT}`);
});
