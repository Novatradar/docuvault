# Free External Cloud Storage Setup for DocuVault (Zero Namecheap Disk Usage)

If you want your website on Namecheap, but want all encrypted files stored **externally for FREE** (taking **0 MB** of space on Namecheap), follow this guide.

---

## 🏆 The Best 100% Free Storage Providers

| Provider | Free Tier Storage | Free Bandwidth / Egress | Setup Time | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Cloudflare R2** *(Recommended)* | **10 GB Free Forever** | **$0.00 Unlimited Free** | 2 minutes | Fastest global CDN, zero egress fees |
| **Backblaze B2** | **10 GB Free Forever** | 1 GB / day free | 2 minutes | S3 compatible, instant activation |
| **Supabase Storage** | **1 GB Free Forever** | 2 GB / month | 1 minute | No credit card required, instant REST API |

---

## ⚡ Option 1: Cloudflare R2 (10 GB Free Forever with $0 Bandwidth Fees)

1. Create a free account at **[Cloudflare.com](https://dash.cloudflare.com)**.
2. In the sidebar, click on **R2 Object Storage** -> click **Create Bucket**.
3. Name your bucket: `docuvault-files` and click **Create Bucket**.
4. In R2 sidebar, click **Manage R2 API Tokens** -> click **Create API Token**:
   - Permissions: **Object Read & Write**
   - Click **Create API Token**.
5. Copy your **Account ID**, **Access Key ID**, and **Secret Access Key**.
6. In Namecheap cPanel File Manager, edit `/public_html/data/storage_config.json`:
   ```json
   {
     "storage_type": "cloudflare_r2",
     "providers": {
       "cloudflare_r2": {
         "account_id": "PASTE_YOUR_ACCOUNT_ID",
         "access_key_id": "PASTE_YOUR_ACCESS_KEY_ID",
         "secret_access_key": "PASTE_YOUR_SECRET_ACCESS_KEY",
         "bucket_name": "docuvault-files",
         "public_url_prefix": "https://pub-YOUR_HASH.r2.dev"
       }
     }
   }
   ```
7. Done! All uploaded encrypted files will now stream directly to Cloudflare R2 for free!

---

## ⚡ Option 2: Backblaze B2 (10 GB Free Forever)

1. Create a free account at **[Backblaze.com/b2](https://www.backblaze.com/b2-cloud-storage.html)**.
2. In your dashboard, click **Buckets** -> **Create a Bucket**:
   - Bucket Name: `docuvault-files`
   - Bucket Type: **Public**
3. In the sidebar, click **Application Keys** -> **Add a New Application Key**:
   - Name: `DocuVaultKey`
   - Permissions: `Read and Write`
4. Copy the **keyID** and **applicationKey**.
5. In Namecheap cPanel, edit `/public_html/data/storage_config.json`:
   ```json
   {
     "storage_type": "backblaze_b2",
     "providers": {
       "backblaze_b2": {
         "key_id": "PASTE_YOUR_KEY_ID",
         "application_key": "PASTE_YOUR_APP_KEY",
         "bucket_name": "docuvault-files",
         "endpoint": "https://s3.us-west-004.backblazeb2.com"
       }
     }
   }
   ```

---

## ⚡ Option 3: Supabase Storage (1 GB Free Forever, No Credit Card Required)

1. Create a free project at **[Supabase.com](https://supabase.com)**.
2. In the sidebar, click **Storage** -> **New Bucket**:
   - Name: `docuvault`
   - Check **Public Bucket** -> Click **Save**.
3. In **Project Settings** -> **API**, copy your **Project URL** and **`service_role` Secret Key**.
4. In Namecheap cPanel, edit `/public_html/data/storage_config.json`:
   ```json
   {
     "storage_type": "supabase",
     "providers": {
       "supabase": {
         "supabase_url": "https://YOUR_PROJECT_REF.supabase.co",
         "service_role_key": "YOUR_SERVICE_ROLE_KEY",
         "bucket_name": "docuvault"
       }
     }
   }
   ```

---

## 🔒 Zero-Knowledge Guarantee:
Even though the ciphertext is stored on Cloudflare, Backblaze, or Supabase, **none of these cloud providers can ever inspect your files** because files are encrypted with AES-GCM-256 in the browser memory before upload, and the secret key is in the `#key=...` URL hash!
