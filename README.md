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
- two portals: «بوابة المزارعين» → `/login/farmer` and «بوابة الجهات والشركات» → `/login/company`;
- a one-line photo credit.

No login form appears until a portal is chosen.

**Art direction:**
- **Background:** warm ivory with a paper grain and faint concentric arch lines.
- **Portals:** two tall arches, the rounded Hejazi arch with the inner double line of Madinah arcades, not rectangular cards. The arch shape uses container query units, so it stays a true semicircle at every width.
- **Infinity motif:** one infinity (a lemniscate) ties the two portals together. Its loops sit in the crowns of the two arches and cross in the gap between them, with a gold node at the crossing. Two points of light travel along it continuously, faster while a portal is hovered. It is computed from the arches' real layout boxes, so it follows any screen size.
- **Typography:** Alexandria (light and semibold) for display and IBM Plex Sans Arabic for body text. Both are substitutes; see *Honest limitations*.

**Imagery** (`public/img/landing/v3-*.webp`):
- **Farmers:** a real photograph of a date-palm farm in the Madinah region (منطقة المدينة المنورة) by the Saudi Press Agency, licensed CC BY-SA 4.0. The photo was cropped and lightly colour-graded, and the credit is shown on the landing page and the farmer login page. See *Photo credits*.
- **Companies:** the project's own P02 «مظلة شجرة الجريد» and P01 «مظلة السعفة المنسوجة» renders in a hospitality dining scene (`01_FINAL_RENDERS/*_F_Dining_Under_Shade.png`). The two cross-fade, and a label names the product shown.

**Motion:**
- **Opening sequence** (GSAP, about 2.6 s, never blocks interaction):
  1. The logo ribbon is revealed by a mask along its centreline.
  2. The arches rise while their photographs settle from a slight zoom.
  3. The infinity draws.
  4. The headline enters word by word.
- **While the page is open:** a slow Ken Burns drift on both photographs.
- **On desktop hover:**
  - the arch lifts, and its image zooms with cursor parallax;
  - a soft cursor light follows the pointer, and the inner arch line tightens and turns gold;
  - the button fills with ivory from the right and its arrow slides;
  - the other portal dims.
- **On touch:** a press-scale on the arch and the button.

**How the logo is animated:**
- The logo is never redrawn. `public/brand/anim/` holds the official artwork split into ribbon, emblem and wordmark pixel layers, which recombine to the original.
- The untouched `madar-logo-full.webp` settles on top at the end.

**Behaviour and accessibility:**
- Any wheel, touch, key or pointer input completes the intro instantly. Return visits play it about 2.6× faster (localStorage flag `madar:intro-seen`).
- `prefers-reduced-motion` turns off the intro, the Ken Burns drift, the cross-fade and the moving light.
- The portals are real links: keyboard focus ring on the arch, Enter, middle-click.
- On mobile the two arches stand side by side under a compact header. Both arches and the credit fit in the first screen down to iPhone SE size (375×667).

The login pages (`/login/:role`) use the same imagery in a split layout, with a link back to the portal choice and a link to switch portal. The route guard sends anonymous visitors to the matching login page. Logout returns to `/`.

## Photo credits

| Image | Author / source | Licence | Changes |
|---|---|---|---|
| `v3-farm-*.webp`: «مزارع النخيل بمنطقة المدينة المنورة غرب السعودية (2026)» | وكالة الأنباء السعودية (Saudi Press Agency), via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:%D9%85%D8%B2%D8%A7%D8%B1%D8%B9_%D8%A7%D9%84%D9%86%D8%AE%D9%8A%D9%84_%D8%A8%D9%85%D9%86%D8%B7%D9%82%D8%A9_%D8%A7%D9%84%D9%85%D8%AF%D9%8A%D9%86%D8%A9_%D8%A7%D9%84%D9%85%D9%86%D9%88%D8%B1%D8%A9_%D8%BA%D8%B1%D8%A8_%D8%A7%D9%84%D8%B3%D8%B9%D9%88%D8%AF%D9%8A%D8%A9_(2026).jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | Cropped, resized, light warm grade and sharpening. The modified files are released under CC BY-SA 4.0. |
| `v3-p01-*`, `v3-p02-*` | Madar Al-Athar project renders (Blender) | Project's own | Cropped and graded. |

The original photo was downloaded from Wikimedia Commons; it is not hot-linked, and no images were taken from Pinterest. The photo shows a farm in the Madinah **region**, not necessarily within the city itself.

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

Playwright (Chromium) was run against `npm run preview`: 83 automated checks, all passing.
- **Landing:** no form on `/`, the exact headline, the official logo, exactly two portal cards with the specified copy and CTAs, no extra sections, the intro animates and completes, a key press finishes it, it fits one desktop viewport, the farmer arch uses the licensed farm photo and the company arch the P01/P02 renders, all images load, and the headline uses Alexandria.
- **Mobile landing:** both arches stand side by side and are visible in the first screen; the infinity is drawn with its crossing in the gap between them; the photo credit, with both links, is visible; no horizontal overflow.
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
- The official Al Madinah font file was not supplied, and none exists in the project. The landing page uses **Alexandria** for display text and **IBM Plex Sans Arabic** for body text; the rest of the app, including the login pages, uses Readex Pro and Tajawal. All of these are substitutes and are not presented as the official font. The font stack already lists `MadinahOfficial` first: set `VITE_CUSTOM_MADINAH_FONT_URL` to the licensed file and it is loaded and used automatically.
