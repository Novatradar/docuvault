# Complete Coolify Deployment Guide for DocuVault with Namecheap Domain

**[Coolify](https://coolify.io)** is the #1 open-source, self-hosted PaaS (an open-source alternative to Vercel and Heroku). 

With Coolify, you get **1-click Git deployments, automatic free SSL certificates, and custom domain management** with zero monthly vendor fees.

---

## 🏗️ Architecture Overview

```
+---------------------------------------------------------------------------------------------------+
|  1. NAMECHEAP DNS                                                                                  |
|  • Type: A Record     | Host: @   | Value: <YOUR_SERVER_IP>  | TTL: Automatic                     |
|  • Type: CNAME Record | Host: www | Value: yourdomain.com    | TTL: Automatic                     |
+---------------------------------------------------------------------------------------------------+
                                                 |
                                                 v
+---------------------------------------------------------------------------------------------------+
|  2. COOLIFY PAAS ENGINE (Installed on your Cloud/Oracle Always Free Server)                        |
|  • Web Dashboard on http://YOUR_SERVER_IP:8000                                                    |
|  • Traefik Reverse Proxy with Automated Let's Encrypt SSL                                         |
|  • Docker Multi-Stage Production Container running DocuVault on Port 4000                         |
|  • Automated 5-Day Auto-Purge Protocol active in the background                                   |
+---------------------------------------------------------------------------------------------------+
                                                 |
                                                 v
+---------------------------------------------------------------------------------------------------+
|  3. RECIPIENT & SENDER BROWSERS (iPhone, Android, Desktop)                                        |
|  • https://yourdomain.com -> 100% Free Zero-Knowledge Transfers                                   |
+---------------------------------------------------------------------------------------------------+
```

---

## ⚡ Step 1: Install Coolify on Your Server (1 Command)

You can use any cloud server (e.g. **Oracle Always Free VM $0/mo**, **DigitalOcean Droplet $4/mo**, **Hetzner €4/mo**, or **AWS Lightsail**).

1. SSH into your server:
   ```bash
   ssh root@YOUR_SERVER_IP
   ```

2. Run the official Coolify 1-line installation script:
   ```bash
   curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash
   ```
3. Once the script finishes (approx. 2 minutes), Coolify will output your access URL:
   ```
   http://YOUR_SERVER_IP:8000
   ```

---

## ⚡ Step 2: Set Up Namecheap DNS

1. Log in to [Namecheap.com](https://www.namecheap.com) -> **Domain List** -> click **Manage** next to your domain.
2. Click on the **Advanced DNS** tab.
3. Under **Host Records**, click **Add New Record**:

| Type | Host | Value | TTL |
| :--- | :--- | :--- | :--- |
| **A Record** | `@` | `YOUR_SERVER_IP` *(e.g. 159.65.120.45)* | `Automatic` |
| **CNAME Record** | `www` | `yourdomain.com.` | `Automatic` |

---

## ⚡ Step 3: Access Coolify Dashboard

1. Open `http://YOUR_SERVER_IP:8000` in your web browser.
2. Create your administrator account (Name, Email, Password).
3. On the onboarding screen, choose **Localhost** as your default destination server.

---

## ⚡ Step 4: Deploy DocuVault in Coolify (2 Options)

### **Option A: Deploy via GitHub / GitLab (Recommended for Automatic Updates)**
1. In Coolify, click **Projects** -> click **Default** -> click **+ New Resource**.
2. Select **Public / Private Repository** (or connect your GitHub account).
3. Enter your DocuVault repository URL.
4. Coolify will automatically detect the **`Dockerfile`** we created!
5. In the **Domains** field, enter:
   ```
   https://yourdomain.com, https://www.yourdomain.com
   ```
6. In **Port**, set: `4000`.
7. Click **Deploy**.

---

### **Option B: Deploy via Docker Compose (Directly from Coolify UI)**
1. In Coolify dashboard, click **+ New Resource** -> select **Docker Compose**.
2. Paste the following configuration:
   ```yaml
   services:
     docuvault:
       build:
         context: https://github.com/YOUR_USERNAME/YOUR_REPO.git
         dockerfile: Dockerfile
       ports:
         - "4000"
       environment:
         - PORT=4000
         - NODE_ENV=production
       volumes:
         - docuvault_uploads:/app/server/uploads
         - docuvault_data:/app/server/data

   volumes:
     docuvault_uploads:
     docuvault_data:
   ```
3. Set your domain to `https://yourdomain.com`.
4. Click **Deploy**.

---

## ⚡ Step 5: Automated SSL & Live Verification

* Coolify automatically provisions a **Free Let's Encrypt SSL Certificate** for `https://yourdomain.com` as soon as your Namecheap DNS points to your server!
* Once the build completes (usually ~45 seconds), visit **`https://yourdomain.com`** in your browser.
* Your DocuVault instance is now **100% Live and Operational**!

---

## 📁 Files Included in Repository for Coolify:
* ✅ `Dockerfile` (Optimized multi-stage production container)
* ✅ `docker-compose.yml` (Persistent volume mounts for uploads and SQLite/JSON vault)
* ✅ `.dockerignore` (Excludes unnecessary dev artifacts for ultra-fast build times)
