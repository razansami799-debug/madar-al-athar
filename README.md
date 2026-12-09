# مدار الأثر | Madar Al-Athar — Presentation MVP

> من المخلفات الزراعية إلى أثر سياحي مستدام — From Agricultural Waste to Sustainable Tourism Impact.

One platform, two portals, one connected agricultural-waste marketplace:

- **Farmers** register palm and agricultural waste.
- **Companies and government entities** discover it, request supply and turn it into products.
- Madar Al-Athar connects the two and shows how the waste becomes tourism products. The products are **P01 SA'FA Woven Palm-Leaf Canopy** and **P02 NAKHLA Jareed Tree Canopy**, each with real 3D models, AR, technical PDFs and a BOQ.

Arabic-first (RTL), React 19 + Vite + Tailwind 4 + Lucide, model-viewer (Three.js) for 3D/AR.

## Landing page

`/` is a single-viewport landing page (`src/pages/Landing.jsx`). It contains only:

- the official logo;
- the headline «من أرض المدينة… إلى أثرٍ مستدام» and its supporting line;
- two portal cards: «بوابة المزارعين» → `/login/farmer` and «بوابة الجهات والشركات» → `/login/company`.

No login form appears until a portal is chosen.

**Opening sequence** (GSAP, about 2.6 s, never blocks interaction):
1. The canvas fades in, and the logo's own infinity curve draws as a faint gold hairline.
2. The logo's infinity ribbon is revealed by a mask stroked along its centreline, which was fitted to the ribbon's pixels.
3. The emblem and the name appear.
4. The headline enters word by word, then the two cards rise.

**How the logo is animated:**
- The logo is never redrawn. `public/brand/anim/` holds the official artwork split into ribbon, emblem and wordmark pixel layers, which recombine to the original.
- The untouched `madar-logo-full.webp` settles on top at the end.

**Behaviour and accessibility:**
- Any wheel, touch, key or pointer input completes the intro instantly. Return visits play it about 2.6× faster (localStorage flag `madar:intro-seen`).
- `prefers-reduced-motion` shows everything statically.
- The cards are real links: keyboard focus ring, Enter, middle-click.
- On desktop the cards have hover lift, controlled image parallax and a cursor light. On touch screens they work without hover.
- On mobile the cards stack, and both stay within the first screen down to iPhone SE size.

**Imagery:** the card images are the project's own Blender renders with an olive/gold duotone grade (`public/img/landing/`):
- farmers: date-palm crowns at dusk;
- companies: the P02 woven jareed canopy close-up.

No third-party photography is used.

The login pages (`/login/:role`) use the same imagery in a split layout, with a link back to the portal choice and a link to switch portal. The route guard sends anonymous visitors to the matching login page. Logout returns to `/`.

## Demo login (fictional credentials only)

| Portal | Field 1 | Field 2 |
|---|---|---|
| بوابة المزارعين | National ID `1234567890` | Mobile `0501234567` |
| بوابة الجهات والشركات | CR number `1010000000` | Representative mobile `0509876543` |

Both forms are prefilled. Any other value is rejected. After the credentials match, a **simulated** verification step is shown (an identity-app number, or a CR status).

> **This is demo authentication.** Nothing contacts Nafath, Absher, the Ministry of Commerce or any government database. `src/lib/auth.js` holds a `demoProvider`. A future officially authorized integration should replace it with calls to your own backend, which keeps the secrets in server environment variables. The UI depends only on the `{ ok, reason, simulated }` result shape.

On first login each user fills in a profile once. The farmer profile includes personal data, the farm, the location in Madinah region and a map picker (Leaflet + OpenStreetMap). The company profile includes the organization, the CR (demo), the entity type, the representative and the specialization. Profiles persist.

## Portals and pages

**Farmer:** الرئيسية · تسجيل المخلفات · مخلفاتي · طلبات التوريد · المحفظة والمكافآت · ملف المزرعة
- The dashboard opens on the primary action تسجيل مخلفات المزرعة, followed by the stats, the latest listings, company requests and supply status.
- Registration has 6 steps:
  1. Photo (camera, upload or sample). An honest AI suggestion is shown, or a labelled simulation when no API key is set.
  2. Type.
  3. Quantity (manual entry or quick buttons).
  4. Quality.
  5. Location (defaults to the saved farm).
  6. Review → «تأكيد تسجيل المخلفات».
- Saving generates a unique listing ID `MDR-W-####`, and the listing appears immediately in the company marketplace.
- Supply requests can be accepted (this creates agreement `MDR-A-####`), rejected, or answered with a request for a revised offer. Once accepted, the farmer marks the shipment delivered.
- The wallet credits points **only** for completed supplies confirmed by weight. The sustainability certificate PDF/PNG is built from completed supplies.

**Company:** الرئيسية · المخلفات المتاحة · طلبات التوريد · التصاميم والمنتجات · المشاريع · ملف المنشأة
- The marketplace shows the farmers' actual uploaded images. Filters: type, district, minimum kg, quality, availability.
- «طلب توريد» opens a form with quantity, indicative offer and transport. It is validated against the available kg.
- The company confirms receipt with the real weight → the supply is completed → the farmer's reward is credited.
- التصاميم والمنتجات المستدامة covers only P01 and P02. It includes:
  - the workflow strip (waste → design → 3D → manufacturing request → tourism);
  - the 3D viewer with view presets;
  - specs, drawings, BOQ/BOM, cost, the manufacturing steps and PDF/DXF/CSV downloads;
  - «اعرض التصميم في موقعي» (AR).
- A manufacturing request creates a project `MDR-P-####`. Its stage changes are simulated. After installation it gets a public QR product story.

**Public (no login):** `/ar/:id` (AR from a QR code), `/story/:id` (visitor story), `/status` (what is implemented and what is simulated).

### Statuses
- **Listing:** جديد → متاح للتوريد → يوجد طلب من جهة / بانتظار موافقة المزارع → تم الاتفاق → تم التوريد → مكتمل.
- **Available kg** = registered − agreed (accepted or delivered) − weighed (completed).
- Requests and acceptances above the available kg are blocked.
- A rejection keeps the listing available.
- Registering waste never counts as recycled or delivered.

### Shared data — single-browser demo
Both portals read and write one central state: React Context + reducer in `src/state/AppState.jsx`, persisted to `localStorage` key `madar-al-athar:v5`.

The login session is per tab (`sessionStorage`). You can therefore open the farmer portal in one tab and the company portal in another, and changes appear live in both through the `storage` event. **This is not multi-user synchronization.** Different browsers or devices do not share data, and there is no backend database.

To reset the demo, use ملف المزرعة / ملف المنشأة → إعادة ضبط بيانات العرض.

## AR

- GLB for web 3D. USDZ (`ios-src`) for iPhone/iPad AR Quick Look. WebXR and Android Scene Viewer via model-viewer.
- Models are exported at real scale.
- Where AR is unsupported, the AR page says so and offers the 3D viewer. It never presents 3D as AR.
- True AR needs a physical ARCore Android phone or an iPhone, so it could not be tested headlessly.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/
npm run preview    # http://localhost:4173
```

## Deploy (Vercel)

`vercel.json` sets the Vite framework, the SPA rewrites, the GLB/USDZ MIME types and the camera/XR permissions policy. The project auto-deploys from the GitHub `main` branch.

## Environment variables

| Name | Where | Purpose |
|---|---|---|
| `VITE_CUSTOM_MADINAH_FONT_URL` | build-time (public) | URL of the official Al Madinah font file. If it is empty, Tajawal is used as a substitute; it is never labelled as the official font. |
| `ANTHROPIC_API_KEY` | **server only** | Enables real photo classification in `api/classify.js`. Never prefix it with `VITE_`. If it is unset, the app uses a clearly labelled simulation. |

## Testing

Playwright (Chromium) was run against `npm run preview`: 78 automated checks, all passing.
- **Landing:** no form on `/`, the exact headline, the official logo, exactly two portal cards with the specified copy and CTAs, no extra sections, the intro animates and completes, a key press finishes it, it fits one desktop viewport, and both cards are visible in the first mobile screen.
- **Reduced motion:** everything is static and visible.
- **Login:** each card opens its own login with prefilled demo credentials and a single form; wrong credentials are rejected; the back and switch-portal links work; keyboard Enter on a card works; the guard redirects to the role login.
- **Farmer journey:** login → profile setup (validation) → dashboard → upload a photo → type, quantity, quality, location → review → listing ID → visible in مخلفاتي with status جديد and 250 kg. No points are awarded on registration.
- **Company journey (second tab, same browser):** login → company setup → the marketplace shows the farmer's listing with the actual uploaded image → filters → a 300 kg request is blocked → a 200 kg request is sent.
- **Transaction:**
  1. The farmer sees the request and accepts it; agreement `MDR-A-…` is created.
  2. The available quantity drops to **50 kg** in both portals.
  3. The farmer marks the shipment delivered, and the company confirms receipt.
  4. The supply is **completed**; the wallet shows **323 + 136 = 459** points and the certificate shows **580 kg from 2 supplies**.
  5. A second request is rejected and the listing stays available.
- **Product journey:** only P01 and P02 are listed → the real GLB loads → the specs tab works → the PDF is valid (`%PDF`) → the AR button is present → a manufacturing request becomes a project, which becomes installed with a QR story → the story and AR pages open without login.
- **Responsive and errors:** iPhone 13 (6-item bottom nav, no horizontal overflow on any farmer page); desktop widths 1024–1920 with no header overflow; no runtime errors.

## Honest limitations

- All demo farms, companies, listings marked «تجريبي», rewards and providers are **fictional**. The credentials are fictional numbers.
- Login and CR verification are **simulated**. Prices and offers are indicative; there are no contracts, payments or transport providers.
- The data is single-browser (`localStorage`), with no multi-user backend.
- The designs are conceptual and need structural and fire-test approval before fabrication. Costs are indicative estimates, not quotations.
- The renders are Blender Cycles images, not photographs. P02 is inspired by the Lucida Restaurant reed canopies (Shahira Fahmy Architects) and is not a reproduction.
- The official Al Madinah font file was not supplied, and none exists in the project. The landing page and headings use **Readex Pro** as a clearly labelled substitute, and the UI text uses Tajawal. The font stack already lists `MadinahOfficial` first: set `VITE_CUSTOM_MADINAH_FONT_URL` to the licensed file and it is loaded and used automatically.
