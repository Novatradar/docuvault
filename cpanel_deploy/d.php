<?php
$downloadKey = $_GET['key'] ?? '';
$dataDir = __DIR__ . '/data';
$vaultFile = $dataDir . '/vault.json';

$fileRecord = null;
if ($downloadKey && file_exists($vaultFile)) {
    $vault = json_decode(file_get_contents($vaultFile), true) ?: ['files' => []];
    $now = time();
    foreach ($vault['files'] as $f) {
        if ($f['download_key'] === $downloadKey) {
            if (!empty($f['expires_at']) && strtotime($f['expires_at']) < $now) {
                http_response_code(404);
                readfile(__DIR__ . '/expired.html');
                exit;
            }
            $fileRecord = $f;
            break;
        }
    }
}

if (!$fileRecord) {
    http_response_code(404);
    if (file_exists(__DIR__ . '/expired.html')) {
        readfile(__DIR__ . '/expired.html');
    } else {
        echo "<h1>This link has expired.</h1><p>Please contact the sender to request a new link.</p>";
    }
    exit;
}
?>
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
      background: #f8fafc;
      color: #0f172a;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      padding: 1.25rem;
      -webkit-text-size-adjust: 100%;
    }
    .card {
      background: #ffffff;
      padding: 2.25rem 2rem;
      border-radius: 1.75rem;
      max-width: 440px;
      width: 100%;
      text-align: center;
      box-shadow: 0 15px 35px -8px rgba(19, 0, 50, 0.07);
      border: 1px solid #e2e8f0;
    }
    .logo {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 800;
      font-size: 1.2rem;
      color: #130032;
      margin-bottom: 1.25rem;
      text-decoration: none;
    }
    .success-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.75rem;
      font-weight: 800;
      background: #ecfdf5;
      color: #065f46;
      padding: 0.35rem 0.85rem;
      border-radius: 9999px;
      margin-bottom: 1.25rem;
      border: 1px solid #d1fae5;
    }
    h1 {
      font-size: 1.45rem;
      font-weight: 800;
      color: #130032;
      letter-spacing: -0.02em;
      margin-bottom: 0.5rem;
    }
    p.subtitle {
      color: #64748b;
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
      color: #005cb9;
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
      color: #92400e;
      background: #fffbeb;
      border: 1px solid #fef3c7;
      padding: 0.35rem 0.85rem;
      border-radius: 8px;
      margin-top: 1.5rem;
      font-weight: 600;
    }
    .footer-note {
      font-size: 0.75rem;
      color: #94a3b8;
      margin-top: 1rem;
    }
    .error-box {
      display: none;
      background: #fef2f2;
      border: 1px solid #fecaca;
      color: #991b1b;
      padding: 1rem;
      border-radius: 1rem;
      font-size: 0.85rem;
      text-align: left;
      margin-top: 1rem;
    }
    .spinner {
      width: 40px;
      height: 40px;
      border: 3px solid #e2e8f0;
      border-top: 3px solid #005cb9;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      margin: 1.25rem auto;
    }
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
  </style>
</head>
<body>
  <div class="card">
    <a href="/" class="logo">
      <svg width="26" height="26" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#130032"/><circle cx="50" cy="50" r="16" fill="#ffc72c"/></svg>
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
    </div>

    <div id="error-box" class="error-box"></div>

    <div class="footer-note">
      DocuVault by LiteFlash &bull; Austin, Texas
    </div>
  </div>

  <script>
    async function runDownload() {
      const downloadKey = "<?php echo htmlspecialchars($downloadKey, ENT_QUOTES); ?>";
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