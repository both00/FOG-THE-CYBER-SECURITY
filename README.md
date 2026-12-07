# FOG THE CYBER — Complete Project

A responsive cybersecurity learning academy with a complete registration/login flow, six learning paths, 24 lesson topics, account dashboard, XP, levels, and server-side progress saving.

## What works

- Register with a username, email, and password.
- Log in with either username or email.
- Secure password storage using Node.js `scrypt` with a unique random salt per account.
- HttpOnly session cookies; sessions are stored server-side and expire after 30 days.
- Six learning paths and 24 lesson topics.
- Open and review lessons without an account; log in to save completed lessons.
- Completing a lesson awards 25 XP only once. Every 100 XP increases the displayed level.
- Completed lessons and XP reload after logging out and logging back in.
- PostgreSQL storage for hosted deployments; local JSON storage for offline/local testing.
- Basic login/register rate limiting and security response headers.

## Run on Windows

1. Install Node.js 20 or newer.
2. Extract the ZIP.
3. Open PowerShell in the `fog-the-cyber` folder (the folder containing `package.json`).
4. Run these commands:

   ```powershell
   npm install
   npm start
   ```

5. Open `http://localhost:3000` in Edge.

Without `DATABASE_URL`, the local server creates `data/store.json` automatically. This is for local use only. Do not use local JSON storage for a public multi-instance deployment.

## Publish online with saved accounts and progress

The website needs **both** a Node.js web host and a PostgreSQL database. GitHub stores the code; it does not run this Node.js application by itself.

1. Create a GitHub repository and upload the contents of this project folder (not the outer ZIP folder).
2. Create a PostgreSQL database with a provider that offers a plan suitable for your expected use. Keep its connection string private.
3. In Render, choose **New → Web Service**, connect the GitHub repository, and use:
   - Runtime: Node
   - Build command: `npm install`
   - Start command: `npm start`
4. In the Render service's Environment settings, add:
   - `NODE_ENV` = `production`
   - `DATABASE_URL` = your PostgreSQL connection string
5. Deploy. On startup, the server creates the required database tables automatically.
6. Open `https://YOUR-SERVICE.onrender.com/api/health`. A successful database setup reports `{"ok":true,"database":"postgresql"}`.
7. Open the website URL and create a test account. Complete a lesson, log out, log back in, and verify the lesson and XP remain saved.

The included `render.yaml` can prefill the service configuration, but you still need to provide `DATABASE_URL` yourself. Never commit `.env`, database passwords, or private credentials to GitHub.

## Important hosting note

A web host's temporary filesystem is not a permanent database. For public accounts, configure a PostgreSQL provider with durable storage and backups. Free hosting/database plans can have sleep limits, quotas, or expiry rules; check the provider's current terms before relying on a free tier. This project does not promise that any third-party free plan is permanent.

## Project files

- `index.html` — website structure and account/lesson dialogs
- `styles.css` — responsive visual design
- `app.js` — learning paths, lessons, account UI, progress display
- `server.js` — Node.js API, sessions, authentication, progress persistence
- `schema.sql` — PostgreSQL schema (also created automatically)
- `render.yaml` — Render service configuration
- `.env.example` — environment variable template

## Responsible learning

Use cybersecurity knowledge only on systems you own or have explicit permission to test. The lessons focus on foundations, defensive security, safe web practices, and ethical learning.
