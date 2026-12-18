# Sora Academy v2 — Local installation and developer handoff

## 1. Install the existing online app on your device

Live URL: https://sora-academy-maths.dependableredwood128.chatgpt.site

- Windows: Open in Chrome or Edge. From the browser menu choose Install Sora Academy / Install app if available.
- Android: Chrome → Install app or Add to Home screen.
- iPhone/iPad: Safari → Share → Add to Home Screen.
- This is a Progressive Web App (PWA), not an EXE, APK or an App Store binary. The online app needs internet for server-backed login, saving and records. No separate ChatGPT login is required by the published app.

## 2. Run a separate local development copy on Windows

1. Download and extract the entire ZIP file to a folder of your choice.
2. Install Node.js 24 (or a compatible later version) from https://nodejs.org/.
3. Double-click START_LOCAL_WINDOWS.bat. A terminal opens, builds the app and starts the local server. If the browser does not open automatically, open http://127.0.0.1:3000.
4. On the first launch, copy the local setup code printed in the terminal. Enter it in Set up your academy, choose the administrator name and username, and create a password of 12+ characters.
5. Use fictional/sample students for testing. Keep the terminal open while using the local version. Press Ctrl+C to stop it. Launch the same BAT file again to resume.
6. Its data and uploaded PDFs are stored in the hidden-by-name .sora-local-data folder, which is created locally alongside the files. They survive server restarts. This data is NOT copied, backed up to, or synchronized with the online Sora Academy.
7. For a local development backup, stop the server and copy the full .sora-local-data folder to a protected backup location. This folder contains confidential account and student records, password hashes, and local setup information. Do not give it to a developer in an ordinary source-code handoff.

## 3. macOS/Linux or developer command-line start

With Node.js 24 installed, open a terminal in this folder and run:
    node build.mjs
    node local.mjs

Visit http://127.0.0.1:3000. The local-only server listens on loopback, not the LAN/internet. Use PORT to select another free port if required. On first start, the terminal displays the separate local setup code. If you need disposable data for automated development tests, use npm run dev instead; that original preview starts with an in-memory database, which resets when the process stops.

Run the automated checks:
    npm run build
    npm test
    node ui-test.mjs

## 4. Hand this ZIP to another developer

Give them this entire ZIP (without any .sora-local-data folder), this guide, and README.md. The package contains the existing app's frontend, Worker backend, SQL migrations, test scripts, PDF storage interface, and production Supabase migration blueprint. It also contains a local-only persistent runner, distinct from the original hosted service. No additional npm dependencies are required by the current source.

Development map:
- src/index.html, src/style.css: interface and styling
- src/app.js: classroom dashboard, attendance, student/resource/fee management
- src/portal.js: account/login screens and online examinations
- src/academy.mjs: authentication, authorization, account and examination server routes
- src/worker.mjs: Worker API, classroom persistence, PDF and notification endpoints
- drizzle/: D1 schema migrations (append only; don't alter applied migrations)
- docs/SUPABASE_SCHEMA.sql: normalized production migration proposal, not an active database
- build.mjs: embeds assets and builds Worker entry
- local.mjs: exported local-only persistent SQLite and PDF file adapter
- test.mjs, ui-test.mjs: automated backend and render checks

Do not put actual admin passwords, provider credentials, student data, or private PDFs into the ZIP, public repository, or an ordinary email. Use a new staging instance and fictional accounts for development. The production Site project ID was intentionally removed from this exported copy; deployment access must be granted separately by the owner using the chosen hosting service. Developer changes in the ZIP do not automatically change the live app.

## 5. Back up existing online records

Sign in as the live academy administrator and open Settings → Export academy backup. Save the downloaded JSON privately and regularly. It includes classroom records, account metadata, exams, and attempts; passwords/session credentials and PDF bytes are intentionally excluded. Download private PDFs separately. A production migration must create fresh passwords/invitations and verify access controls. Import/sync of this backup into the local runner is not implemented.

## 6. Production work still required

The current application remains a trial. Accounts/exams use normalized indexed tables, while existing classroom records have a revision-controlled snapshot with a 1.8 MB serialized size cap. Before real enrollment or substantial expansion, migrate to the normalized PostgreSQL/Supabase plan; enforce subject/batch permissions with tested RLS, add complete backup/restore, hardened identity recovery and rate limits, review minor-data consent/retention, fee/payment ledger and QR camera support. Whole-grade teacher permissions do not isolate subjects. WhatsApp/SMS are queue-only and scheduling/provider setup is pending; Sinhala translation is partial. PWA shell is installable but native app packages have not been built or device-tested. Neither this exported local copy nor the current hosted trial should be treated as an independently audited production system.

## සිංහල සාරාංශය

- Online App එක install කරගන්නේ ඉහත link එක Browser එකෙන් විවෘත කර Install App / Add to Home Screen තෝරා ගැනීමෙන්.
- Windows computer එකේ වෙනම local copy එකක් ධාවනය කරගැනීමට ZIP එක Extract කර Node.js 24 install කර START_LOCAL_WINDOWS.bat double-click කරන්න.
- පළමු වරට terminal එකේ පෙන්වන LOCAL setup code එක භාවිත කර Admin account එක හදාගන්න. Online App එකේ setup code එක මෙයට අදාළ නොවේ.
- Local database එක දුරකථන/online App එකේ database එකට සම්බන්ධ නැත. Local server එක වසා නැවත ආරම්භ කළත් data එක local folder එකේ පවතී.
- Developer කෙනෙකුට ZIP එක පමණක් ලබාදෙන්න. Passwords, සැබෑ සිසුන්ගේ දත්ත සහ local data folder එක ලබා නොදෙන්න.
- Online records සඳහා Settings → Export academy backup වෙනම Download කර ආරක්ෂිතව තබාගන්න.
