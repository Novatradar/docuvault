// Web Crypto API Engine for Zero-Knowledge End-to-End Encryption & Anti-Tamper Verification

export const cryptoEngine = {
  // 1. Generate a 256-bit AES-GCM CryptoKey
  async generateKey() {
    return await window.crypto.subtle.generateKey(
      {
        name: "AES-GCM",
        length: 256,
      },
      true, // extractable
      ["encrypt", "decrypt"]
    );
  },

  // 2. Export CryptoKey to URL-safe Base64 string for URL hash (#key=...)
  async exportKeyToBase64(key) {
    const rawKey = await window.crypto.subtle.exportKey("raw", key);
    const byteArray = new Uint8Array(rawKey);
    let binary = "";
    for (let i = 0; i < byteArray.byteLength; i++) {
      binary += String.fromCharCode(byteArray[i]);
    }
    // URL-safe Base64 (replace + with -, / with _, remove =)
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  },

  // 3. Import CryptoKey from URL-safe Base64 string
  async importKeyFromBase64(base64Key) {
    let base64 = base64Key.replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4 !== 0) {
      base64 += "=";
    }
    const binary = atob(base64);
    const byteArray = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      byteArray[i] = binary.charCodeAt(i);
    }
    return await window.crypto.subtle.importKey(
      "raw",
      byteArray.buffer,
      {
        name: "AES-GCM",
        length: 256,
      },
      false, // non-extractable after import
      ["decrypt"]
    );
  },

  // 4. Compute SHA-256 Checksum for anti-tamper verification
  async computeSha256(arrayBuffer) {
    const hashBuffer = await window.crypto.subtle.digest("SHA-256", arrayBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  },

  // 5. Encrypt a File or Blob client-side
  async encryptFile(file, key) {
    const fileBuffer = await file.arrayBuffer();

    // 12-byte (96-bit) cryptographically random IV for AES-GCM
    const iv = window.crypto.getRandomValues(new Uint8Array(12));

    // AES-GCM encryption with 128-bit authentication tag (anti-tamper)
    const encryptedBuffer = await window.crypto.subtle.encrypt(
      {
        name: "AES-GCM",
        iv: iv,
        tagLength: 128,
      },
      key,
      fileBuffer
    );

    const checksumSha256 = await this.computeSha256(fileBuffer);
    const ivHex = Array.from(iv).map((b) => b.toString(16).padStart(2, "0")).join("");

    return {
      encryptedBlob: new Blob([encryptedBuffer], { type: "application/octet-stream" }),
      ivHex,
      originalName: file.name,
      originalSize: file.size,
      mimeType: file.type || "application/octet-stream",
      checksumSha256,
    };
  },

  // 6. Decrypt ciphertext client-side & verify anti-tamper integrity
  async decryptFile(ciphertextBuffer, ivHex, key, expectedChecksum = null) {
    const ivBytes = new Uint8Array(ivHex.match(/.{1,2}/g).map((byte) => parseInt(byte, 16)));

    let decryptedBuffer;
    try {
      decryptedBuffer = await window.crypto.subtle.decrypt(
        {
          name: "AES-GCM",
          iv: ivBytes,
          tagLength: 128,
        },
        key,
        ciphertextBuffer
      );
    } catch (err) {
      throw new Error(
        "CRYPTOGRAPHIC INTEGRITY FAILURE: The file has been modified or tampered with on the host. Decryption rejected."
      );
    }

    if (expectedChecksum) {
      const actualChecksum = await this.computeSha256(decryptedBuffer);
      if (actualChecksum !== expectedChecksum) {
        throw new Error(
          "TAMPER DETECTED: SHA-256 checksum mismatch. File integrity verification failed."
        );
      }
    }

    return decryptedBuffer;
  },
};
