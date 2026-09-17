# Firebase Hosting deployment

This is a **React + Vite + TypeScript** single-page application. Production traffic is served as static files on **Firebase Hosting**, with **Firebase Authentication** and **Cloud Firestore** in the existing project **campaign-client-tracker-ac39c**.

Do not create a new Firebase project. Do not point Hosting, Auth, or Firestore at a different project.

## Hosting strategy

Use **standard Firebase Hosting (static SPA)**.

The production command is `vite build`, which writes a client-side bundle to `dist/`. Navigation is handled in the React app (not Next.js / SSR). Firebase Hosting therefore:

- Serves `dist/` as the public directory
- Rewrites unmatched paths to `/index.html` so deep links such as `/campaigns/<id>` do not 404 on refresh

## 1. Prerequisites

- Node.js 20 or later (Node 22 is used in GitHub Actions)
- npm 10 or later (comes with current Node installers)
- A Firebase account with access to **campaign-client-tracker-ac39c**
- Local `.env.local` copied from `.env.example` and filled with this project's web app values

## 2. Node / npm

```bash
node -v   # >= 20
npm -v
```

The `package.json` `build` / `dev` / `lint` scripts invoke Vite and TypeScript through `node ./node_modules/...` so they still work on Windows when the checkout path contains `&` (this repository’s local folder name includes “Campaign & Client Tracker”). GitHub Actions on Linux is unaffected.

```bash
npm ci
```

Use `npm install` only when you intend to change `package-lock.json`.

## 3. Firebase CLI

```bash
npm install -g firebase-tools
firebase --version
```

## 4. Firebase login

```bash
firebase login
```

This opens a browser for Google authentication. CI uses a service account instead (see GitHub Actions below).

## 5. Firebase project selection

Confirm the CLI is using the application project:

```bash
firebase use
firebase projects:list
```

The active project must be:

```text
campaign-client-tracker-ac39c
```

`.firebaserc` already pins `default` to that ID. If the CLI ever points elsewhere:

```bash
firebase use campaign-client-tracker-ac39c
```

## 6. Firebase Hosting initialization

Hosting is already initialized in this repository (`firebase.json` + `.firebaserc`). You do **not** need to run `firebase init hosting` again unless you are recovering a machine and the files are missing.

If you did re-run init, keep:

- Project: `campaign-client-tracker-ac39c`
- Public directory: `dist`
- Single-page app: **Yes** (rewrite `**` → `/index.html`)
- Do not overwrite `firestore.rules`

## 7. Environment variables

Vite inlines `VITE_*` values at **build** time. Copy `.env.example` to `.env.local` for local development and local production builds:

| Variable | Purpose |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | Firebase web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | `campaign-client-tracker-ac39c.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Must be `campaign-client-tracker-ac39c` |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket for this project |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Cloud Messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase web app ID |

`GEMINI_API_KEY` and `APP_URL` exist in `.env.example` for AI Studio compatibility. The current application source does not call Gemini; they are not required for Hosting.

Never commit `.env.local`, service account JSON, or Admin SDK keys. The Firebase **web** config is a public client identifier (it is not an Admin SDK secret), but it is still kept out of git for hygiene.

## 8. Local production build

```bash
npm run build
```

Expected output:

- `dist/`
- `dist/index.html`
- hashed files under `dist/assets/`

Typecheck without emitting:

```bash
npm run lint
```

## 9. Local hosting test

After a successful build:

```bash
npm test
npm run test:hosting
```

`npm run test:hosting` starts `firebase emulators:start --only hosting` (port **5005**), then checks:

- `/`
- `/dashboard`, `/clients`, `/campaigns`, `/deliverables`, `/approvals`
- `/campaigns/demo-campaign-id` and `/some/nested/path` (SPA rewrite to the same `index.html`)
- hashed `/assets/*.js` served as JavaScript

The Hosting emulator (firebase-tools 15) serves files and SPA rewrites but **does not apply** `firebase.json` `headers` (Cache-Control, CSP, HSTS, etc.). Those headers are asserted from `firebase.json` in `npm test` and must be re-checked on the live Hosting URL after deploy.

Stop a manually started emulator with Ctrl+C:

```bash
npm run hosting:emulator
```

Optional Vite-only preview (does not apply Firebase headers/rewrites):

```bash
npm run preview
```

## 10. Preview deployment

Deploy a named preview channel without touching production:

```bash
npm run build
firebase hosting:channel:deploy preview --project campaign-client-tracker-ac39c
```

The CLI prints a preview URL. Example from this project:

```text
https://campaign-client-tracker-ac39c--preview-<channel-id>.web.app
```

Open that URL to review the build. Pull requests also deploy an automatic preview channel via GitHub Actions (workflow `firebase-hosting-preview.yml`). The preview URL is posted on the pull request by the Firebase Hosting deploy action.

List or delete channels:

```bash
firebase hosting:channel:list --project campaign-client-tracker-ac39c
firebase hosting:channel:delete CHANNEL_ID --project campaign-client-tracker-ac39c
```

## 11. Production deployment

Final check before deploying:

```bash
firebase use
# must print: campaign-client-tracker-ac39c
```

Then:

```bash
npm run build
firebase deploy --only hosting --project campaign-client-tracker-ac39c
```

Live Hosting URLs for this project:

- https://campaign-client-tracker-ac39c.web.app
- https://campaign-client-tracker-ac39c.firebaseapp.com

This command deploys **Hosting only**. It does not change Firestore rules or indexes. To deploy rules separately (only when you intend to):

```bash
firebase deploy --only firestore --project campaign-client-tracker-ac39c
```

## 12. GitHub Actions

| Workflow | File | Trigger | Target |
| --- | --- | --- | --- |
| Production | `.github/workflows/firebase-hosting.yml` | Push to `main` (and manual `workflow_dispatch`) | Hosting live channel |
| Pull request preview | `.github/workflows/firebase-hosting-preview.yml` | PR opened / updated | Temporary Hosting preview channel |

Each workflow:

1. Checks out the repository
2. Verifies `firebase.json` and `.firebaserc`
3. Installs dependencies with `npm ci`
4. Runs hosting configuration tests
5. Builds with `npm run build`
6. Confirms `dist/index.html`
7. Runs the Hosting emulator deep-link/header tests
8. Authenticates with `FIREBASE_SERVICE_ACCOUNT`
9. Deploys (live **or** preview, never both from a PR)

A failed build, missing output, or failed test **fails the job**. Preview workflow does not deploy to production.

Fork pull requests are skipped because they cannot use this repository's secrets.

## 13. GitHub secret configuration

In GitHub: **Settings → Secrets and variables → Actions**.

Required:

| Secret | Value |
| --- | --- |
| `FIREBASE_SERVICE_ACCOUNT` | Entire JSON of a Firebase / GCP service account that can deploy Hosting to `campaign-client-tracker-ac39c` |
| `VITE_FIREBASE_API_KEY` | Same as local `.env.local` |
| `VITE_FIREBASE_AUTH_DOMAIN` | `campaign-client-tracker-ac39c.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | `campaign-client-tracker-ac39c` |
| `VITE_FIREBASE_STORAGE_BUCKET` | Same as local `.env.local` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Same as local `.env.local` |
| `VITE_FIREBASE_APP_ID` | Same as local `.env.local` |

Create the service account JSON from Google Cloud Console (IAM) or Firebase Console → Project settings → Service accounts. Grant Hosting Admin (and related Firebase Hosting deploy) on this project only. **Do not commit the JSON file.**

Repository secrets (not committed files) are enough. You may optionally attach the same secrets to a GitHub Environment later if you want approval gates.

## 14. Custom domain

No custom domain is configured in this repository. When you have a domain:

1. Open [Firebase Console](https://console.firebase.google.com/) → project **campaign-client-tracker-ac39c** → **Hosting**.
2. Click **Add custom domain**.
3. Enter the domain you own.
4. Copy the **exact** DNS records Firebase displays (typically a TXT verification record, then A/AAAA or CNAME). Do not invent record values.
5. Add those records at your domain registrar / DNS host.
6. Wait for DNS propagation.
7. Click verify in Firebase Console. Firebase then provisions the managed SSL certificate.

Until a custom domain is added, use the default `web.app` / `firebaseapp.com` URLs.

## 15. SSL

Firebase Hosting provides HTTPS and a managed certificate on `*.web.app`, `*.firebaseapp.com`, and verified custom domains. No separate certificate upload is required. After a custom domain is verified, wait until the console shows the certificate as active before forcing HTTPS-only clients onto that hostname.

## 16. Troubleshooting

**Build fails with missing Firebase configuration**  
`src/firebase/config.ts` throws if `VITE_FIREBASE_API_KEY` or `VITE_FIREBASE_PROJECT_ID` is empty. Fill `.env.local` locally, or GitHub Actions secrets in CI.

**Deep link returns 404**  
Confirm `firebase.json` still rewrites `**` to `/index.html`, rebuild, and redeploy Hosting only.

**Login works locally but not on the Hosting URL**  
Add the Hosting domain (and any custom domain) under Firebase Console → Authentication → Settings → **Authorized domains**. Required defaults are usually `localhost`, `campaign-client-tracker-ac39c.firebaseapp.com`, and `campaign-client-tracker-ac39c.web.app`.

**Firestore permission denied**  
Existing `firestore.rules` require a signed-in user. Do not relax rules to `allow read, write: if true`. Confirm the signed-in user has a `users/{uid}` document with a role used by the rules.

**CI deploy fails with authentication errors**  
The `FIREBASE_SERVICE_ACCOUNT` secret is missing, malformed, or the account cannot deploy Hosting on `campaign-client-tracker-ac39c`.

**Users keep an old UI after deploy**  
`index.html` is `no-cache`. Hashed assets under `/assets/` are immutable. Hard-refresh once; if a CDN/browser still shows the old `index.html`, confirm the new release appears under Hosting → Release history.

**Content-Security-Policy blocks a resource**  
The CSP allows Google Fonts (Montserrat), Firebase Auth/Firestore Google APIs, and `https:` images (Unsplash avatars and custom profile URLs). If you add a new third-party origin, update `firebase.json` and the hosting tests.

## 17. Rollback

Firebase Hosting keeps prior releases.

Console:

1. Firebase Console → Hosting → **Release history**
2. Open the last known-good release
3. **Rollback**

CLI (list versions, then clone a previous version to live):

```bash
firebase hosting:releases:list --project campaign-client-tracker-ac39c
firebase hosting:clone SOURCE_SITE_ID:SOURCE_CHANNEL_ID campaign-client-tracker-ac39c:live --project campaign-client-tracker-ac39c
```

For a typical rollback of the default site, use the console Release history action. Do not `firebase deploy` an untested local tree as a substitute for rollback unless you intentionally want that local build live.

## Tests

```bash
npm test              # firebase.json / .firebaserc / headers / SPA rewrite
npm run test:smoke    # runs npm run build and asserts dist/index.html
npm run test:hosting  # Hosting emulator: deep links + cache/security headers
npm run test:release  # all of the above (build + emulator)
```

## Content-Security-Policy assumptions

Inspected usage:

- Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`) for Montserrat
- Firebase JS SDK → `*.googleapis.com`, `*.firebaseapp.com`, `*.firebaseio.com`
- Avatar images on `images.unsplash.com` and arbitrary `https:` URLs in profile settings
- No runtime Gemini / `@google/genai` usage in `src/`
- Production scripts are self-hosted hashed Vite assets (`script-src 'self'`)
- `'unsafe-inline'` is allowed for **styles** so the Google Fonts stylesheet and any inline style attributes keep working

## Firebase Authentication (production)

Email/password is used (`signInWithEmailAndPassword`, password reset email). After the first Hosting deploy, confirm these domains are authorized:

- `localhost`
- `campaign-client-tracker-ac39c.firebaseapp.com`
- `campaign-client-tracker-ac39c.web.app`
- any custom domain you add later

## Firestore

`firestore.rules` stay as signed-in role-based access. Hosting deploy does not weaken or replace them.
