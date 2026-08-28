const API_BASE = "";

export const api = {
  async checkHealth() {
    try {
      const res = await fetch(`${API_BASE}/api/health`, { cache: "no-store" });
      if (!res.ok) throw new Error("Health check failed");
      return await res.json();
    } catch (err) {
      throw err;
    }
  },

  async uploadEncryptedPackage({
    encryptedBlob,
    ivHex,
    originalName,
    originalSize,
    mimeType,
    checksumSha256,
    senderName = "",
    title = "",
    message = "",
  }) {
    const formData = new FormData();
    formData.append("file", encryptedBlob, `${originalName}.enc`);
    formData.append("ivHex", ivHex);
    formData.append("originalName", originalName);
    formData.append("originalSize", originalSize.toString());
    formData.append("mimeType", mimeType);
    formData.append("checksumSha256", checksumSha256);
    formData.append("senderName", senderName);
    formData.append("title", title);
    formData.append("message", message);
    formData.append("isZeroKnowledgeEncrypted", "true");

    const res = await fetch(`${API_BASE}/api/upload-encrypted`, {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to upload encrypted payload");
    }
    return data;
  },

  async getEncryptedPayload(downloadKey) {
    const res = await fetch(`${API_BASE}/api/download-payload/${downloadKey}`, {
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error("File not found or expired.");
    }
    const metadata = {
      originalName: res.headers.get("X-DocuVault-Original-Name") || "document",
      mimeType: res.headers.get("X-DocuVault-Mime-Type") || "application/octet-stream",
      ivHex: res.headers.get("X-DocuVault-IV") || "",
      checksumSha256: res.headers.get("X-DocuVault-Checksum") || "",
      senderName: res.headers.get("X-DocuVault-Sender") || "DocuVault User",
      title: res.headers.get("X-DocuVault-Title") || "",
    
  async registerUser({ name, email }) {
    const res = await fetch(`${API_BASE}/api/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Registration failed");
    return data;
  },

  async subscribeNewsletter(email) {
    const res = await fetch(`${API_BASE}/api/newsletter`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Subscription failed");
    return data;
  },
};
    const ciphertextBuffer = await res.arrayBuffer();
    return {
      metadata,
      ciphertextBuffer,
    
  async registerUser({ name, email }) {
    const res = await fetch(`${API_BASE}/api/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Registration failed");
    return data;
  },

  async subscribeNewsletter(email) {
    const res = await fetch(`${API_BASE}/api/newsletter`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Subscription failed");
    return data;
  },
};
  },

  async registerUser({ name, email }) {
    const res = await fetch(`${API_BASE}/api/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Registration failed");
    return data;
  },

  async subscribeNewsletter(email) {
    const res = await fetch(`${API_BASE}/api/newsletter`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Subscription failed");
    return data;
  },
};
