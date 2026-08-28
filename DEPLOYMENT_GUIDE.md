# Production Deployment Guide: Connecting Your Namecheap Domain to DocuVault

This guide walks you through deploying **DocuVault** to production and mapping your **Namecheap custom domain** with HTTPS/SSL.

---

## 🏗️ Architecture Overview

```
+---------------------------------------------------------------------------------------------------+
|  1. NAMECHEAP DNS SETTINGS                                                                        |
|  • Type: A Record     | Host: @   | Value: <YOUR_SERVER_PUBLIC_IP> | TTL: Automatic / 1 min       |
|  • Type: CNAME Record | Host: www | Value: yourdomain.com          | TTL: Automatic / 1 min       |
+---------------------------------------------------------------------------------------------------+
                                                 |
                                                 v
+---------------------------------------------------------------------------------------------------+
|  2. CLOUD VPS (Ubuntu 22.04 / 24.04 on DigitalOcean, Hetzner, AWS EC2, Linode, or Vultr)          |
|  • Port 80 / 443 (Nginx Reverse Proxy with Let's Encrypt Free SSL)                                |
|  • Port 4000 (Node.js DocuVault Production Server running via PM2 or Docker)                      |
|  • 5-Day Background Auto-Purge Protocol active 24/7                                               |
+---------------------------------------------------------------------------------------------------+
                                                 |
                                                 v
+---------------------------------------------------------------------------------------------------+
|  3. USER BROWSERS (Desktop, iPhone, Android)                                                      |
|  • Client-Side Memory Encryption (256-bit AES-GCM)                                                |
|  • IndexedDB Temporary Local Staging (Zero Data Loss on Offline / Reload)                          |
|  • Direct 0-Second Tamper-Proof Decryption Streaming                                             |
+---------------------------------------------------------------------------------------------------+
```

---

## 🚀 Step-by-Step Deployment Options

### **Option 1: Deploy on a Cloud VPS (Recommended for Total Privacy & Control)**
*(DigitalOcean Droplet $4-$6/mo, Hetzner €4/mo, AWS Lightsail $3.50/mo, or Linode)*

#### Step 1: Connect to your Server
```bash
ssh root@YOUR_SERVER_IP
```

#### Step 2: Install Node.js, Git, and Nginx
```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs nginx certbot python3-certbot-nginx git
sudo npm install -g pm2
```

#### Step 3: Clone & Build DocuVault
```bash
cd /var/www
git clone <YOUR_GIT_REPO_URL> docuvault
cd docuvault
npm install
npm run build
```

#### Step 4: Start DocuVault with PM2 (Auto-Restart & Auto-Purge)
```bash
pm2 start server/server.js --name "docuvault"
pm2 save
pm2 startup
```

#### Step 5: Configure Nginx Reverse Proxy
Create `/etc/nginx/sites-available/docuvault`:
```nginx
server {
    server_name yourdomain.com www.yourdomain.com;

    client_max_body_size 10M;

    location / {
        proxy_pass http://127.0.0.1:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable the configuration and reload Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/docuvault /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### Step 6: Enable Free HTTPS/SSL Certificate via Certbot
```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```
*(Certbot will automatically install and auto-renew the SSL certificate every 90 days!)*

---

### **Option 2: Deploy on PaaS (Render / Railway / Fly.io)**

1. Push your repository to GitHub.
2. Link your repository in [Render.com](https://render.com) or [Railway.app](https://railway.app):
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `node server/server.js`
   - **Port**: `4000`
3. In your Render/Railway dashboard, go to **Settings -> Custom Domains** and enter `yourdomain.com`.
4. Copy the provided DNS records into Namecheap.

---

## 🌐 Namecheap DNS Setup Instructions

1. Log in to [Namecheap.com](https://www.namecheap.com).
2. Go to **Dashboard -> Domain List** -> click **Manage** next to your domain.
3. Click on the **Advanced DNS** tab at the top.
4. Under **Host Records**, click **Add New Record**:

| Type | Host | Value | TTL |
| :--- | :--- | :--- | :--- |
| **A Record** | `@` | `YOUR_SERVER_IP` *(e.g. 159.65.120.45)* | `Automatic` |
| **CNAME Record** | `www` | `yourdomain.com.` | `Automatic` |

5. Save all changes. *(DNS propagation typically takes between 2 to 15 minutes).*

---

## ⚡ How the Offline IndexedDB Engine Works

When a user selects a file:
1. **Instant Staging**: The file binary is stored as a Blob in browser `IndexedDB` under the database `DocuVaultOfflineDB` -> `temp_drafts`.
2. **Offline Immunity**: If the user's connection drops, the browser is refreshed, or the device sleeps, the draft remains intact.
3. **Restoration**: Upon reopening the page, the draft file and form fields are automatically recovered.
4. **Auto-Clean**: Once the user generates the 5-day transfer link, the temporary IndexedDB draft is automatically purged.
