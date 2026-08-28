const DB_NAME = "DocuVaultOfflineDB";
const DB_VERSION = 2;

class OfflineDB {
  constructor() {
    this.db = null;
  }

  async getDB() {
    if (this.db) return this.db;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        
        // 1. Temporary Draft & Offline Deposit Store
        if (!db.objectStoreNames.contains("temp_drafts")) {
          db.createObjectStore("temp_drafts", { keyPath: "id" });
        }

        // 2. Pending offline uploads queue
        if (!db.objectStoreNames.contains("pending_uploads")) {
          const store = db.createObjectStore("pending_uploads", { keyPath: "id" });
          store.createIndex("status", "status", { unique: false });
          store.createIndex("queuedAt", "queuedAt", { unique: false });
        }

        // 3. Cached vault files for offline browsing
        if (!db.objectStoreNames.contains("cached_vault")) {
          db.createObjectStore("cached_vault", { keyPath: "id" });
        }
      };

      request.onsuccess = (event) => {
        this.db = event.target.result;
        resolve(this.db);
      };

      request.onerror = (event) => {
        console.error("IndexedDB open error:", event.target.error);
        reject(event.target.error);
      };
    });
  }

  // Save temporary offline draft immediately when file is chosen
  async saveDraft({ file, senderName = "", title = "", message = "" }) {
    const db = await this.getDB();
    const draftRecord = {
      id: "active_draft",
      name: file.name,
      size: file.size,
      type: file.type || "application/octet-stream",
      fileBlob: file, // Store binary blob offline in IndexedDB
      senderName,
      title,
      message,
      savedAt: new Date().toISOString()
    };

    return new Promise((resolve, reject) => {
      const tx = db.transaction("temp_drafts", "readwrite");
      const store = tx.objectStore("temp_drafts");
      const req = store.put(draftRecord);
      req.onsuccess = () => resolve(draftRecord);
      req.onerror = (e) => reject(e.target.error);
    });
  }

  // Retrieve active offline draft
  async getDraft() {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("temp_drafts", "readonly");
      const store = tx.objectStore("temp_drafts");
      const req = store.get("active_draft");
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = (e) => reject(e.target.error);
    });
  }

  // Clear active draft after successful upload
  async clearDraft() {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("temp_drafts", "readwrite");
      const store = tx.objectStore("temp_drafts");
      const req = store.delete("active_draft");
      req.onsuccess = () => resolve(true);
      req.onerror = (e) => reject(e.target.error);
    });
  }

  // Add a file to pending upload queue
  async addPendingUpload(file, { tags = [], customNotes = "" } = {}) {
    const db = await this.getDB();
    const id = "offline_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
    
    const record = {
      id,
      name: file.name,
      size: file.size,
      type: file.type || "application/octet-stream",
      fileBlob: file,
      tags,
      customNotes,
      queuedAt: new Date().toISOString(),
      status: "pending",
      error: null
    };

    return new Promise((resolve, reject) => {
      const tx = db.transaction("pending_uploads", "readwrite");
      const store = tx.objectStore("pending_uploads");
      const req = store.add(record);

      req.onsuccess = () => resolve(record);
      req.onerror = (e) => reject(e.target.error);
    });
  }

  // Get all pending uploads
  async getPendingUploads() {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("pending_uploads", "readonly");
      const store = tx.objectStore("pending_uploads");
      const req = store.getAll();

      req.onsuccess = () => resolve(req.result || []);
      req.onerror = (e) => reject(e.target.error);
    });
  }

  // Remove pending upload after successful sync
  async removePendingUpload(id) {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("pending_uploads", "readwrite");
      const store = tx.objectStore("pending_uploads");
      const req = store.delete(id);

      req.onsuccess = () => resolve(true);
      req.onerror = (e) => reject(e.target.error);
    });
  }
}

export const offlineDb = new OfflineDB();
