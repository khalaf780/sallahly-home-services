# Sallahly (صلّحلي) — On-Demand Home Services Platform

A web prototype for requesting home-maintenance technicians (plumbing, electrical, A/C, carpentry, painting, …) with separate **customer**, **technician** and **admin** portals. Arabic / RTL UI.

**Status:** prototype / student project. The customer-side flow talks to Firebase (or to a built-in offline demo backend); the technician and admin portals currently run on **static mock data**.

**Live demo:** https://khalaf780.github.io/sallahly-home-services/ — runs in *demo mode* (no backend, data stays in your browser's `localStorage`).

## Screenshots

_Screenshots will be added under `docs/screenshots/`._

## Features (verified in the code)

**Customer**
- Register / log in (Firebase Auth e-mail + password), password-reset e-mail, role-based redirect after login.
- Dashboard listing service categories (read from the `categories` collection) with search.
- Request a service: description, optional photo upload, GPS location → creates a `requests` document.
- "Finding a technician" screen that listens to the request in real time and can cancel it.
- Live tracking page with a Leaflet map and status steps (on the way / arrived / in progress).
- Checkout and star rating (writes a `reviews` document), plus request history.
- Technician directory (search, category filter, sort by rating/newest) and a community feed with posts and comments.

**Technician**
- Registration with a specialty, then an identity-verification upload page (ID front/back, criminal record) to Firebase Storage.
- Portal pages — dashboard (Chart.js), active job, wallet, reviews — **use hard-coded mock data**; they are not connected to Firestore.

**Admin**
- Admin recognition by e-mail list (client-side check only), developer menu to jump between portals.
- Pages — dashboard, categories management, identity-verification review, live map (Leaflet) — **use mock data**.

**General:** dark mode, skeleton loaders, toast notifications, bottom navigation.

### Demo mode

If `js/config.js` does not exist (or still contains the `YOUR_*` placeholders), the app swaps the Firebase SDK for [`js/demo-backend.js`](js/demo-backend.js): a small mock of the Firebase calls the app uses (Auth, Firestore documents/collections/queries/snapshots, Storage uploads), persisted in `localStorage` and seeded with fictional data.

- Quick-login buttons on the login page: customer, technician, admin (password `demo1234`).
- Because no technician app writes to Firestore in this repo, the demo **simulates a technician**: a new request moves through *searching → accepted → on the way → arrived → in progress → completed* in about 40 seconds, then shows a fake demo amount on the checkout screen.
- GPS is replaced by a fixed point in Cairo in demo mode.
- A banner on every page links to "reset" to wipe the local demo data.
- `fake-data-generator.html` can inject extra fictional users/posts/requests (into the demo store, or into your own Firebase project if configured).

## Tech stack

| Layer | Technology |
|---|---|
| UI | HTML, Tailwind CSS (CDN), vanilla JavaScript (ES modules) |
| Maps / charts | Leaflet, Chart.js |
| Backend (optional) | Firebase Auth, Cloud Firestore, Cloud Storage (Web SDK 10.8.0 from CDN) |
| Demo backend | `localStorage` mock (`js/demo-backend.js`) |
| Hosting | Any static host; GitHub Pages workflow included |

## Architecture

```mermaid
flowchart LR
    Pages[HTML pages + page scripts] --> SDK[js/firebase-sdk.js]
    SDK -->|config.js present| FB[(Firebase Auth / Firestore / Storage)]
    SDK -->|no config.js| Demo[js/demo-backend.js - localStorage mock + simulated technician]
    Cfg[js/app-config.js] --> SDK
```

Every page script imports Firebase functions from `js/firebase-sdk.js`, which re-exports either the real CDN modules or the demo mock, so page code is identical in both modes.

## Project structure

```
index.html, login.html, register.html     public pages
verify-identity.html                      technician document upload
tech-directory.html, community.html       directory and community feed
fake-data-generator.html                  dev tool to seed fictional data
customer/                                 customer portal (+ js/)
technician/                               technician portal (mock data, + js/)
admin/                                    admin portal (mock data, + js/)
js/                                       shared scripts
  app-config.js, config.example.js        config loading (config.js is git-ignored)
  firebase-sdk.js, firebase-config.js     Firebase facade + initialisation
  demo-backend.js                         offline demo backend
.github/workflows/                        pages.yml (deploy), ci.yml (syntax check)
```

## Getting started

Any static file server works (ES modules need `http://`, not `file://`):

```bash
git clone <this-repo>
cd sallahly-home-services
python -m http.server 8000      # or: npx serve .
# open http://localhost:8000  -> runs in demo mode
```

## Configuration (use your own Firebase project)

1. Create a free project at <https://console.firebase.google.com>, add a **Web app**, enable **Authentication → Email/Password**, **Firestore** and **Storage**.
2. Copy the example config and fill in your values:
   ```bash
   cp js/config.example.js js/config.js
   ```
3. Edit `js/config.js` (git-ignored): the `firebase` block and `adminEmails`.
4. Add a `categories` collection (documents with `name`, `icon`, `description`) or seed data with `fake-data-generator.html`.

The variable names are listed in [`.env.example`](.env.example) for reference only — there is no build step, so values are read from `js/config.js`.

> **Security note:** this prototype ships **no Firestore/Storage security rules**, and admin detection is a client-side e-mail check. Write proper rules before using real data. Never commit `js/config.js`.

## Roadmap

- Connect the technician portal to Firestore (accept / update jobs for real).
- Connect the admin portal (verification approvals, categories) to Firestore.
- Security rules and server-side role checks.
- Payments and notifications.
- Screenshots and automated tests.

## License

[MIT](LICENSE) © 2026 Mahmoud Ahmed Khalaf

## Author

Mahmoud Ahmed Khalaf — [LinkedIn](https://www.linkedin.com/in/mahmoudakhalaf)

