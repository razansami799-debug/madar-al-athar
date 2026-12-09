# مدار الأثر | Madar Al-Athar — Interactive MVP

> من المخلفات الزراعية إلى أثر سياحي مستدام — From Agricultural Waste to Sustainable Tourism Impact.

Arabic-first (RTL) web MVP that connects **farmers** (palm-waste registration and rewards), **companies / tourism sites** (sourcing, verification, product ordering, installations) and **tourists** (QR stories, 3D and AR) around two sculptural palm-waste shade products: **P01 SA'FA Woven Palm-Leaf Canopy** (مظلة السعفة المنسوجة) and **P02 Nakhla Jareed Tree Canopy** (شجرة الجريد). The earlier D01–D05 and R01–R03 models were removed from the site.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/
npm run preview    # serve dist/ on http://localhost:4173
```

Node 20+ is required. `npm audit` reports 0 vulnerabilities.

## Deploy (Vercel)

`vercel.json` is included. It sets the Vite framework, the SPA rewrites, the GLB/USDZ MIME types and the camera/XR permissions policy.

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repo. The framework is detected as Vite: build command `npm run build`, output `dist`.
3. Optionally add the environment variables below, then deploy.

To deploy with the CLI instead: `npx vercel --prod` from this folder.

Camera and AR need **HTTPS**, which Vercel provides.

## Environment variables

| Name | Where | Purpose |
|---|---|---|
| `VITE_CUSTOM_MADINAH_FONT_URL` | build-time (public) | URL of the official Al Madinah font (TTF/OTF/WOFF/WOFF2), e.g. `/fonts/Madinah.woff2` placed in `public/fonts/`. If empty, Tajawal / Readex Pro are used, and the UI says so. |
| `ANTHROPIC_API_KEY` | **server only** (Vercel → Settings → Environment Variables) | Enables real photo classification in `api/classify.js` (Claude vision with JSON-schema output). Never prefix it with `VITE_`; it never reaches the browser. If it is unset, `/api/classify` reports `configured:false` and the app uses a clearly labelled on-device simulation. |

## Features: implemented, simulated, or dependent

The live version of this table is on the `/status` page, which also tests the visitor's device.

| Feature | Status |
|---|---|
| 6-step waste registration (upload / phone camera / live webcam / samples), farmer correction, confirmation before save | Implemented |
| Shared state in `localStorage` (records, wallet, vouchers, requests, installations), cross-tab sync, reset | Implemented |
| Recommendation engine: transparent rules from real model BOMs (coverage 40 + relevance 30 + quality 30) | Implemented (planning score, not a measured accuracy) |
| 3D viewer: 360° rotate, zoom, pan, auto-rotate, reset, fullscreen, screenshot, 7 camera presets (perspective, front, side, back, top, from below, close detail), loading/error/retry, material highlighting | Implemented (`@google/model-viewer`, Three.js) |
| Product pages: images (studio, Madinah setting, visitors, dining, close-ups, exploded), specs and materials, colour palette, technical drawings, BOQ, 8-step manufacturing, fixings, indicative cost (SAR), downloads (PDF, DXF, CSV, GLB, USDZ) | Implemented for P01 and P02 |
| A distinct GLB + USDZ for every product at real metric scale | Implemented (P01, P02) |
| True AR: WebXR hit-test (Android Chrome + ARCore), Scene Viewer (Android), AR Quick Look (iOS USDZ). Fixed real scale, move and rotate in AR | Device-dependent |
| Camera-only preview (live camera behind the model, no tracking, no scale), labelled "not AR", composite capture and share | Implemented; needs a camera and HTTPS |
| Wallet: real deductions, no negative balance, no duplicate active voucher, unique `MDR-XXXX-XXXX` codes (crypto RNG), history, CSV | Implemented |
| Verified-delivery reward (e.g. 250 kg excellent fronds = 200 pts), credited once, only after a weight is confirmed | Implemented |
| Sustainability certificate (PDF + PNG, canvas-rendered Arabic) from verified deliveries only | Implemented |
| QR codes to working routes; tourist story data encoded in the URL, so a story opens on any phone without a backend | Implemented |
| CSV exports: my waste, packages, BOM, wallet history | Implemented |
| Official font upload (stored in IndexedDB) or environment URL | Implemented; the official font file was not supplied |
| AI image classification | Needs `ANTHROPIC_API_KEY`; otherwise a labelled simulation |
| Companies, other farms, rewards providers, opening balance of 450 | Demo / fictional data |
| Accounts, multi-user database, payments, voucher redemption with real providers | Not implemented in this MVP |

## Project structure

```
api/classify.js            Vercel serverless function (optional real AI)
public/models/             *.glb (web/Android AR), *.usdz (iOS AR), *.json (dims)
public/img/                product renders, drawings, samples, material swatches
public/files/              technical PDF, BOM CSVs, client reference PDFs
public/brand/              official logo crops (no redrawing / recolouring)
src/data/generated.json    product data generated from the Blender models
src/data/catalog.js        Arabic product content, waste materials, rules data
src/state/AppState.jsx     shared state + reducer (wallet logic lives here)
src/lib/                   recommend, classify, certificate, story, ar, fonts, files
src/components/            Layout, ModelStage (3D/AR), QR, UI kit, logo
src/pages/                 one file per route
```

Routes:
- Home: `/`
- Farmer portal: `/farmer`, `/farmer/register`, `/farmer/waste`, `/farmer/recommendations/:id`
- Products and AR: `/products`, `/products/:id`, `/ar/:id`
- Company portal and waste registry: `/companies`, `/waste`
- Rewards and certificate: `/wallet`, `/certificate`
- Tourist portal and stories: `/tourist`, `/story/:id`
- Settings and status: `/settings/fonts`, `/status`

## Testing

The tests were automated with Playwright (Chromium) against `npm run preview`:

- **Route smoke test:** 18 routes × 2 viewports (1440×900 desktop, iPhone 13 emulation). No uncaught page errors.
- **End-to-end flow:**
  - Upload a photo; the simulation label is shown; save is blocked until the farmer confirms.
  - The review shows 200 estimated points; saving leads to 3 recommendations.
  - The balance is unchanged until verification. Then: company reserve → farmer delivered → company verifies 250 kg → +200 (450 → 650). A second verification is impossible.
  - Redeem 150 → 500, with a unique code. A duplicate voucher is blocked. Redeem 300 → 200. The 250 reward is blocked because the balance is short by 50.
  - Wallet CSV; certificate PDF (valid `%PDF`, ~200 KB); BOM CSV; every listed product file returns 200.
  - Installation → story URL + QR. The story opens in a fresh browser context with no farmer name.
  - A collaboration request appears in the company portal.
- The 3D renders were verified through `model-viewer.toBlob()`.
- True AR could not be tested in CI: it needs a physical ARCore Android device or an iPhone.

## Honest limitations

- All farms, companies, partnerships, rewards and providers are **fictional demo data**.
- Product designs are **conceptual** and need structural and engineering approval before fabrication.
- Masses in the BOMs are estimates from model volumes and assumed densities.
- Renders come from Blender Cycles. They are **not D5 Render images** and not photos of built products.
- P01 and P02 are modelled from the two supplied reference images. P02 is inspired by the reed "tree" canopies of Lucida Restaurant (Shahira Fahmy Architects); it is credited as a reference and is not a reproduction.
- Costs are indicative estimates (SAR, excluding VAT) from assumed 2026 Madinah rates. They are not quotations.
- People in the renders are stylised, faceless 3D figures, not photographs.
- The environmental "palm-equivalent" figure assumes 20 kg of residue per palm per year and needs local validation.
- The official Al Madinah font file was not supplied. Tajawal, Readex Pro and Amiri are open-source substitutes and are never labelled as the official font.
- Data lives in each visitor's browser (`localStorage`). There is no shared backend.
