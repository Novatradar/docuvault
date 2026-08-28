# Namecheap Shared Hosting (cPanel) Deployment Guide for DocuVault

This guide shows you how to install **DocuVault** on **Namecheap Shared Hosting (Stellar / Stellar Plus / cPanel)** in less than 3 minutes.

We have pre-packaged a complete deployment archive: **`docuvault-namecheap-cpanel.zip`**.

---

## ⚡ Method 1: 3-Minute Upload via cPanel File Manager (Easiest)

### Step 1: Log in to Namecheap cPanel
1. Go to [Namecheap.com](https://www.namecheap.com) -> **Dashboard** -> find your Shared Hosting plan.
2. Click **Go to cPanel**.

### Step 2: Open File Manager
1. In cPanel, click on **File Manager**.
2. Double-click to open the **`public_html`** folder.
*(Note: If you have old default files like `index.php.default` or placeholder files in `public_html`, you can delete them).*

### Step 3: Upload and Extract `docuvault-namecheap-cpanel.zip`
1. Click the **Upload** button at the top toolbar.
2. Select the file from your computer:
   ```
   /Users/admin/.gemini/antigravity/scratch/drive-docuvault/docuvault-namecheap-cpanel.zip
   ```
3. Once upload reaches 100%, go back to File Manager.
4. Right-click on **`docuvault-namecheap-cpanel.zip`** and select **Extract** -> Extract to `/public_html`.
5. You can delete the `.zip` file after extraction.

### Step 4: Ensure Proper Folder Permissions
In `public_html`, ensure these two folders have write permissions (`0755`):
- `public_html/uploads/` (755)
- `public_html/data/` (755)
*(File Manager usually sets 755 automatically).*

### Step 5: Enable Free Namecheap SSL (HTTPS)
1. In cPanel, search for **SSL/TLS Status** or **Namecheap SSL**.
2. Check the box next to your domain name (`yourdomain.com` and `www.yourdomain.com`).
3. Click **Run AutoSSL**.
4. In 1–2 minutes, your domain will have a green padlock (HTTPS enabled).

### Step 6 (Optional): Set 5-Day Auto-Purge Cron Job
1. In cPanel, search for **Cron Jobs**.
2. Under **Add New Cron Job**, select **Once Per Day (0 0 * * *)**.
3. In the command box, paste:
   ```bash
   php /home/YOUR_CPANEL_USERNAME/public_html/cron_purge.php
   ```
   *(Replace `YOUR_CPANEL_USERNAME` with your cPanel username shown in the top right).*
4. Click **Add New Cron Job**.

---

## ⚡ Method 2: Using Namecheap cPanel "Setup Node.js App"

If you prefer running the Node.js server directly in Namecheap Shared Hosting:

1. In cPanel, search for **Setup Node.js App** (under the Software section).
2. Click **Create Application**.
3. Set:
   - **Node.js version**: `20.x` or `18.x`
   - **Application mode**: `Production`
   - **Application root**: `docuvault`
   - **Application URL**: `yourdomain.com`
   - **Application startup file**: `server/server.js`
4. Click **Create**.
5. Upload the project files into the `docuvault` directory.
6. Click **Run NPM Install** in the cPanel Node.js App page.
7. Click **Restart Application**.

---

## 🔍 How to Download the ZIP File to Your Mac

The ready-to-upload ZIP file is located at:
```bash
/Users/admin/.gemini/antigravity/scratch/drive-docuvault/docuvault-namecheap-cpanel.zip
```
You can upload this `.zip` directly to your cPanel File Manager!
