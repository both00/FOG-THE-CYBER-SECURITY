website link> https://both00.github.io/FOG-THE-CYBER-SECURITY/#home

# FOG THE CYBER

A futuristic black-and-white cybersecurity learning website with a lime accent, registration/login, account sessions, learning paths, lessons, XP, and levels.

## Run locally

1. Install Node.js 18 or newer.
2. Extract this ZIP.
3. Open a terminal in the extracted `fog-the-cyber` folder.
4. Run:

   ```bash
   npm start
   ```

5. Open `http://localhost:3000`.

No third-party npm packages are required. Account data is stored in `data/store.json`, which is created automatically.

## Included

- Responsive futuristic landing page and academy dashboard
- Register and login with username/email
- Passwords hashed with Node.js `scrypt` and per-user random salts
- HttpOnly session cookie and logout
- Six learning paths and 24 lesson topics
- Lesson completion tracking
- +25 XP per lesson, levels increase every 100 XP
- Progress saved on the server between sessions

## Important deployment note

This is a self-contained starter project intended to run locally. Before exposing it to the public internet, deploy behind HTTPS and add production protections such as rate limiting, persistent database backups, account recovery, email verification, security headers/CSP, and a robust database. The included JSON-file store is suitable for a small local demo, not a multi-instance production service. Use only authorized cybersecurity training environments.
