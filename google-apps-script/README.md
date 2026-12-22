# Google Sheets + Google Drive Setup (2 Minutes)

This connects both your **Articleship Application Form** (with Resume/CV upload) and **Book Consultation** modal to a Google Sheet, saves uploaded resumes into Google Drive, and emails `admin@carupeshmehta.com` on every submission — completely free, no SMTP needed.

## Step 1: Create the Google Sheet & Script
1. Go to [sheets.new](https://sheets.new) to create a new Google Sheet (e.g., name it **CA Rupesh Mehta - Website Submissions**).
2. In the top menu, click **Extensions → Apps Script**.
3. Delete any default code in `Code.gs` and paste the entire contents of `google-apps-script/Code.gs`.
4. Click **Save** (Ctrl+S).

## Step 2: Set a Strong Webhook Secret (Required)
1. In Apps Script, click the **gear icon (Project Settings)** on the left sidebar.
2. Scroll to **Script Properties** → click **Add script property**:
   - **Property**: `WEBHOOK_SECRET`
   - **Value**: a long random value, **at least 16 characters** (32+ recommended). Don't reuse your admin password.
3. Click **Save script properties**.

> The script refuses **every** request until `WEBHOOK_SECRET` is set. This is deliberate:
> without it, anyone who found the Web App address could read submissions.
>
> The script also stores a `SESSION_EPOCH` property by itself. Signing out of /admin changes it,
> which ends every admin sign-in. Don't edit or delete it by hand.

## Updating the script later
After pasting a new `Code.gs`, go to **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy**.
The Web App address stays the same, so nothing changes on the website server.

## Step 3: Deploy as Web App
1. Click **Deploy → New deployment** (top right).
2. Click the gear icon next to *Select type* → choose **Web app**.
3. Set:
   - **Execute as**: `Me`
   - **Who has access**: `Anyone` *(safe because our secret `WEBHOOK_SECRET` blocks unauthorized callers)*
4. Click **Deploy**, authorize the Google Drive / Sheets / Mail permissions, and **copy the Web App URL** (ends in `/exec`).

## Step 4: Add to the website server's .env
1. On the hosting (cp.urlsoftware.com → Files), open the `.env` file in the website's deploy folder.
2. Add these 2 lines:
   - `GOOGLE_APPS_SCRIPT_URL=` *(paste your Web App `/exec` URL)*
   - `GOOGLE_APPS_SCRIPT_SECRET=` *(paste the exact same `WEBHOOK_SECRET` value)*
3. Restart the Node.js worker process so it reads the new values.

Done! Every new Articleship application and Consultation request will now automatically appear in your Google Sheet, save uploaded CVs to your Google Drive folder (`CA Rupesh Mehta - Articleship Resumes`), and email `admin@carupeshmehta.com`.
