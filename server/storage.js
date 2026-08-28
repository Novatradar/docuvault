import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, "data", "vault.json");

class VaultStorage {
  constructor() {
    this.files = [];
    this.init();
  }

  init() {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
        this.files = data.files || [];
      } else {
        this.save();
      }
    } catch (err) {
      console.error("Failed to read vault data file, initializing empty:", err);
      this.files = [];
    }
  }

  save() {
    try {
      fs.writeFileSync(
        DATA_FILE,
        JSON.stringify({ files: this.files }, null, 2),
        "utf8"
      );
    } catch (err) {
      console.error("Failed to save vault data:", err);
    }
  }

  addFile({
    originalName,
    savedName,
    size,
    mimeType,
    ivHex = "",
    checksumSha256 = "",
    isEncrypted = true,
    senderName = "",
    title = "",
    message = "",
    isOfflineQueued = false,
  }) {
    const fileId = "doc_" + crypto.randomBytes(6).toString("hex");
    const downloadKey = crypto.randomBytes(8).toString("hex");

    // 5 days expiration date
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString();

    const fileDoc = {
      id: fileId,
      original_name: originalName,
      saved_name: savedName || null,
      size: Number(size) || 0,
      mime_type: mimeType || "application/octet-stream",
      iv_hex: ivHex,
      checksum_sha256: checksumSha256,
      is_encrypted: isEncrypted,
      sender_name: senderName || "DocuVault User",
      title: title || originalName,
      message: message || "",
      download_key: downloadKey,
      created_at: now.toISOString(),
      expires_at: expiresAt,
      downloads_count: 0,
      last_downloaded_at: null,
    };

    this.files.unshift(fileDoc);
    this.save();
    return fileDoc;
  }

  getFileByDownloadKey(key) {
    const file = this.files.find((f) => f.download_key === key);
    if (!file) return null;

    if (file.expires_at && new Date() > new Date(file.expires_at)) {
      return { ...file, isExpired: true };
    }
    return file;
  }

  incrementDownload(downloadKey) {
    const file = this.getFileByDownloadKey(downloadKey);
    if (!file || file.isExpired) return null;

    file.downloads_count = (file.downloads_count || 0) + 1;
    file.last_downloaded_at = new Date().toISOString();
    this.save();
    return file;
  }
}

export default new VaultStorage();
