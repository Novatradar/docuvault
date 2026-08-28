import { offlineDb } from "./offlineDb";
import { api } from "./api";

class SyncManager {
  constructor() {
    this.isOnline = navigator.onLine;
    this.isSimulatedOffline = false;
    this.isSyncing = false;
    this.subscribers = new Set();
    this.pendingQueue = [];
    this.init();
  }

  async init() {
    window.addEventListener("online", () => this.handleNetworkChange(true));
    window.addEventListener("offline", () => this.handleNetworkChange(false));

    // Load initial pending items
    await this.refreshPendingQueue();
  }

  subscribe(callback) {
    this.subscribers.add(callback);
    callback(this.getState());
    return () => this.subscribers.delete(callback);
  }

  notify() {
    const state = this.getState();
    this.subscribers.forEach((cb) => {
      try {
        cb(state);
      } catch (err) {
        console.error("SyncManager subscriber error:", err);
      }
    });
  }

  getState() {
    const effectiveOnline = this.isOnline && !this.isSimulatedOffline;
    return {
      isOnline: effectiveOnline,
      isRealOnline: this.isOnline,
      isSimulatedOffline: this.isSimulatedOffline,
      isSyncing: this.isSyncing,
      pendingCount: this.pendingQueue.length,
      pendingQueue: this.pendingQueue,
    };
  }

  setSimulatedOffline(value) {
    this.isSimulatedOffline = !!value;
    this.notify();
    if (!this.isSimulatedOffline && this.isOnline) {
      this.syncAll();
    }
  }

  async handleNetworkChange(online) {
    this.isOnline = online;
    this.notify();
    if (online && !this.isSimulatedOffline) {
      console.log("Network restored! Triggering DocuVault auto-sync...");
      await this.syncAll();
    }
  }

  async refreshPendingQueue() {
    try {
      this.pendingQueue = await offlineDb.getPendingUploads();
      this.notify();
    } catch (err) {
      console.error("Failed to refresh offline queue:", err);
    }
  }

  // Queue a file for upload (offline or staging)
  async queueUpload(file, { tags = [], customNotes = "" } = {}) {
    const pendingItem = await offlineDb.addPendingUpload(file, { tags, customNotes });
    await this.refreshPendingQueue();

    // If we are currently effectively online, immediately trigger sync
    const effectiveOnline = this.isOnline && !this.isSimulatedOffline;
    if (effectiveOnline) {
      this.syncAll();
    }

    return pendingItem;
  }

  // Cancel / remove a pending upload
  async cancelPending(id) {
    await offlineDb.removePendingUpload(id);
    await this.refreshPendingQueue();
  }

  // Synchronize all pending files to the backend
  async syncAll() {
    const effectiveOnline = this.isOnline && !this.isSimulatedOffline;
    if (!effectiveOnline || this.isSyncing) return;

    await this.refreshPendingQueue();
    if (this.pendingQueue.length === 0) return;

    this.isSyncing = true;
    this.notify();

    const syncedResults = [];
    const errors = [];

    for (const item of [...this.pendingQueue]) {
      try {
        await offlineDb.updatePendingStatus(item.id, "syncing");
        this.notify();

        // Convert stored Blob back to File instance
        const fileObj = new File([item.fileBlob], item.name, {
          type: item.type,
          lastModified: Date.now(),
        });

        // Upload to server
        const result = await api.uploadFiles([fileObj], {
          tags: item.tags || [],
          isOfflineQueued: true,
        });

        await offlineDb.removePendingUpload(item.id);
        syncedResults.push(...(result.files || []));
      } catch (err) {
        console.error(`Failed to sync offline file ${item.name}:`, err);
        await offlineDb.updatePendingStatus(item.id, "failed", err.message);
        errors.push({ id: item.id, name: item.name, error: err.message });
      }
    }

    this.isSyncing = false;
    await this.refreshPendingQueue();

    // Trigger custom event for UI refresh
    window.dispatchEvent(
      new CustomEvent("docuvault-sync-completed", {
        detail: { synced: syncedResults, errors },
      })
    );

    return { synced: syncedResults, errors };
  }
}

export const syncManager = new SyncManager();
