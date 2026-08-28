import { webcrypto } from "crypto";
const crypto = webcrypto;

async function runTest() {
  const sampleText = "CONFIDENTIAL AGREEMENT: DO NOT TAMPER. DocuVault Zero-Knowledge Proof.";
  const encoder = new TextEncoder();
  const data = encoder.encode(sampleText);

  // 1. Client-Side AES-GCM-256 Key
  const key = await crypto.subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );

  // 2. Encrypt Client-Side
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, tagLength: 128 },
    key,
    data
  );

  const ivHex = Array.from(iv).map(b => b.toString(16).padStart(2, "0")).join("");
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const checksum = Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, "0")).join("");

  // 3. Upload to server via FormData
  const formData = new FormData();
  const blob = new Blob([ciphertext], { type: "application/octet-stream" });
  formData.append("file", blob, "agreement.pdf.enc");
  formData.append("ivHex", ivHex);
  formData.append("originalName", "agreement.pdf");
  formData.append("originalSize", data.byteLength.toString());
  formData.append("mimeType", "application/pdf");
  formData.append("checksumSha256", checksum);
  formData.append("senderName", "Alice Counsel");
  formData.append("title", "NDA Agreement");

  const res = await fetch("http://localhost:4000/api/upload-encrypted", {
    method: "POST",
    body: formData,
  });

  const uploadJson = await res.json();
  console.log("Upload Success:", uploadJson);

  // 4. Download Payload from Server
  const dlRes = await fetch(`http://localhost:4000/api/download-payload/${uploadJson.download_key}`);
  const downloadedCiphertext = await dlRes.arrayBuffer();
  const dlIv = dlRes.headers.get("X-DocuVault-IV");
  const dlIvBytes = new Uint8Array(dlIv.match(/.{1,2}/g).map(b => parseInt(b, 16)));

  // 5. Decrypt Client-Side with Key
  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: dlIvBytes, tagLength: 128 },
    key,
    downloadedCiphertext
  );

  const decoder = new TextDecoder();
  const resultText = decoder.decode(decrypted);
  console.log("Decrypted text:", resultText);
  if (resultText !== sampleText) throw new Error("Decrypted content mismatch!");

  // 6. Test Host Tamper Rejection (Modify 1 byte in ciphertext)
  const tamperedCiphertext = new Uint8Array(downloadedCiphertext);
  tamperedCiphertext[0] ^= 0xff; // flip bits

  let tamperCaught = false;
  try {
    await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: dlIvBytes, tagLength: 128 },
      key,
      tamperedCiphertext.buffer
    );
  } catch (err) {
    tamperCaught = true;
    console.log("Tamper detection successfully blocked modified file: Auth Tag check failed!");
  }

  if (!tamperCaught) {
    throw new Error("Tampering was not caught!");
  }

  console.log("ALL ZERO-KNOWLEDGE & ANTI-TAMPER TESTS PASSED 100%!");
}

runTest().catch((e) => {
  console.error(e);
  process.exit(1);
});
