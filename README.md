# مدار الأثر | Madar Al-Athar — Presentation MVP

> من حصادٍ مضى، إلى أثرٍ يُرى. — From agricultural waste to sustainable tourism products in Al-Madinah Al-Munawwarah.

One platform, three portals, one connected circular-economy chain:

- **المزارع (Farmer)** registers palm and agricultural waste from one or more farms in Madinah.
- **الشركة المصنّعة (Manufacturer)** buys the raw material, schedules pickup, and manufactures heritage tourism products from it.
- **العميل / الجهة السياحية (Client / tourism venue)** browses the products in 3D, orders and customizes them, talks to the factory, tracks manufacturing and installation, and receives a QR story card.

**Four switchable interactive 3D models** (model-viewer / Three.js), each with GLB + USDZ, renders, technical PDF, DXF drawings and BOM/BOQ:

| Code | Product | Overall size |
|---|---|---|
| P01 | مظلة السعفة المنسوجة — SA'FA Woven Palm-Leaf Canopy | (unchanged) |
| P02 | مظلة شجرة الجريد — NAKHLA Jareed Tree Canopy | (unchanged) |
| P03 | طاولة الواحة السياحية التراثية — Heritage Tourist Table | 1.60 × 0.90 × 0.74 m |
| P04 | كرسي الاستراحة السياحي التراثي — Heritage Tourist Lounge Chair | 0.74 × 0.78 × 0.90 m |

P03 and P04 use a warm solid-wood frame with split *jareed* (midrib) slats, hand-woven *khoos* (frond) bands and *lif* (fibre) lashing and cushion filling. The P01/P02 models and render files are kept unchanged.

Arabic-first (RTL), React 19 + Vite + Tailwind 4 + Lucide + GSAP, model-viewer (Three.js) for 3D/AR.

## Landing page (v6 — light theme, three account types)

`/` (`src/pages/Landing.jsx`) is a single-viewport, minimalist light page:

- **Palette:** background gradient `#F6F2E9 → #EFE8D8`; cards `#FFFFFF` with a 1px `#B5894C` border; text and buttons `#3D4A26` (olive); accents `#B5894C` (gold).
- **Decoration:** faint palm-frond silhouettes in the top corners and soft gold curves at the bottom.
- **Content:** the official logo; the gold tagline «من حصادٍ مضى، إلى أثرٍ يُرى.»; the olive location badge «المدينة المنورة | AL-MADINAH AL-MUNAWWARAH»; the prompt «اختر نوع الحساب للدخول».
- **Three account cards** (RTL order): **المزارع** (right) → `/login/farmer`, **الشركة المصنّعة** (centre) → `/login/company`, **العميل / الجهة السياحية** (left) → `/login/client`.
- **Fonts:** Readex Pro and Tajawal are bundled and load automatically (`@fontsource`). The old «خط المدينة» font uploader was removed.

**Strict role separation:** there are no role switchers in the navigation. Each portal only shows its own pages and has «العودة للرئيسية» and «تسجيل الخروج». The route guard sends a visitor without the matching session to that portal's login page.

## Photo credits

| Image | Author / source | Licence | Changes |
|---|---|---|---|
| `v3-farm-*.webp`: «مزارع النخيل بمنطقة المدينة المنورة غرب السعودية (2026)» | وكالة الأنباء السعودية (Saudi Press Agency), via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:%D9%85%D8%B2%D8%A7%D8%B1%D8%B9_%D8%A7%D9%84%D9%86%D8%AE%D9%8A%D9%84_%D8%A8%D9%85%D9%86%D8%B7%D9%82%D8%A9_%D8%A7%D9%84%D9%85%D8%AF%D9%8A%D9%86%D8%A9_%D8%A7%D9%84%D9%85%D9%86%D9%88%D8%B1%D8%A9_%D8%BA%D8%B1%D8%A8_%D8%A7%D9%84%D8%B3%D8%B9%D9%88%D8%AF%D9%8A%D8%A9_(2026).jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | Cropped, resized, light warm grade and sharpening. The modified files are released under CC BY-SA 4.0. |
| `v3-p01-*`, `v3-p02-*`, `img/products/p03-*`, `p04-*` | Madar Al-Athar project renders (Blender) | Project's own | Cropped and graded. |

The original photo was downloaded from Wikimedia Commons; it is not hot-linked, and no images were taken from Pinterest. It is shown on the farmer login page. The photo shows a farm in the Madinah **region**, not necessarily within the city itself.

## Demo login (fictional credentials only)

| Portal | Field 1 | Field 2 |
|---|---|---|
| المزارع | National ID `1234567890` | Mobile `0501234567` |
| الشركة المصنّعة | CR number `1010000000` | Representative mobile `0509876543` |
| العميل / الجهة السياحية | CR number `4650000000` | Mobile `0551234567` |

All forms are prefilled. Any other value is rejected. After the credentials match, a **simulated** verification step is shown.

> **This is demo authentication.** Nothing contacts Nafath, Absher, the Ministry of Commerce or any government database. `src/lib/auth.js` holds a `demoProvider`. A future officially authorized integration should replace it with calls to your own backend, which keeps the secrets in server environment variables.

On first login each user fills in a profile once (farmer, company, or client venue). All sample records are fictional and labelled «تجريبي».

## Portals and pages

**المزارع — Farmer** (`/farmer`): الرئيسية · مزارعي · تسجيل المخلفات · مخلفاتي · طلبات التوريد · المحفظة والمكافآت · ملف المزرعة
- **Madinah location:** districts such as العيون، العوالي، قباء plus a map picker (Leaflet + OpenStreetMap).
- **مزارعي (multi-farm):** farm count, a card per farm (district, size, palms, activity, listings), an «إضافة مزرعة» modal, and deletion of non-primary farms that have no listings.
- **Waste registration (6 steps):** photo with AI scan (real when `ANTHROPIC_API_KEY` is set on the server, otherwise a labelled simulation) → type → quantity → quality → **farm selector** and location → review. Each listing gets `MDR-W-####` and appears in the manufacturer's market immediately.
- **Supply requests:** accept (agreement `MDR-A-####`), reject or ask for a revised offer, then mark delivered. Smart aggregation of available kg is unchanged.
- **Rewards wallet** credits points only for completed, weighed supplies. The **circular-economy certificate** (PDF/PNG) is built from completed supplies.

**الشركة المصنّعة — Manufacturer** (`/company`): الرئيسية · سوق المواد الخام · طلبات التوريد · مكتبة 3D وCAD · طلبات العملاء · رسائل العملاء · ملف المنشأة
- **KPIs:** kg received (weighed supplies), available payments (*simulated*: 50% of orders in manufacturing + 100% of installed orders), confirmed client orders, QR cards printed / scanned.
- **سوق المواد الخام:** farmers' real uploaded images, filters, and a supply request with quantity, offer, transport and an optional **pickup date and time slot**.
- **مكتبة 3D وCAD الهندسية:** one viewer with tabs for all four models, dimensions, lead time, and **DXF / BOM CSV / PDF** downloads; each product page keeps specs, drawings, BOQ, cost, manufacturing steps and AR.
- **طلبات العملاء:** client orders with venue, quantity and total; stage updates; a chat with the client; the product QR once installed.
- **رسائل العملاء:** an inbox of every client conversation with a live chat panel.

**العميل / الجهة السياحية — Client** (`/client`): الرئيسية · الكتالوج · طلباتي · الرسائل · ملف الجهة
- **Catalog:** the four switchable 3D models plus product cards with dimensions, indicative unit price, manufacturer and lead time.
- **Order customization:** quantity, Madinah venue district and site, notes, live total → «تأكيد الطلب».
- **«تواصل مع المصنع / طلب تعديل خاص»:** a chat drawer linked to the product or order.
- **Tracking:** قيد المراجعة ← جاري التصنيع ← تم التركيب.
- **ESG metrics:** palm residue diverted (kg), artisan labour hours, installed units, palms equivalent.
- **QR Story Card** with the tagline «من حصادٍ مضى، إلى أثرٍ يُرى.» once a product is installed; it links to the public story page.

**Public (no login):** `/story/:id` (visitor story, counts a QR scan once per browser session), `/ar/:id` (AR), `/status` (what is implemented and what is simulated).

### Shared data — single-browser demo
All portals read and write one central state: React Context + reducer in `src/state/AppState.jsx`, persisted to `localStorage` key `madar-al-athar:v6`. Data saved under the earlier `v5` key is migrated automatically.

The login session is per tab (`sessionStorage`). You can open the three portals in three tabs of the **same browser**, and orders, supply requests and chat messages appear live in all of them through the `storage` event. **This is not multi-user synchronization:** different browsers or devices do not share data, and there is no backend database or real-time server.

To reset the demo, use the profile page → إعادة ضبط بيانات العرض.

## AR

- GLB for web 3D. USDZ (`ios-src`) for iPhone/iPad AR Quick Look. WebXR and Android Scene Viewer via model-viewer.
- Models are exported at real scale.
- Where AR is unsupported, the AR page says so and offers the 3D viewer. True AR needs a physical device, so it could not be tested headlessly.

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
| `ANTHROPIC_API_KEY` | **server only** | Enables real photo classification in `api/classify.js`. Never prefix it with `VITE_`. If it is unset, the app uses a clearly labelled simulation. |

## Testing

Playwright (Chromium) was run against `npm run preview`: **90 automated checks, all passing**.
- **Landing:** logo, tagline, location badge, prompt, exactly three cards in the specified order and links, no role switchers, light background, bundled Readex Pro/Tajawal, no font uploader.
- **Logins:** farmer, company and client logins with the demo credentials; wrong credentials rejected; `/login/farmer` and `/login/company` still work; «العودة للرئيسية» and «تسجيل الخروج» in every portal.
- **Farmer:** profile setup, «مزارعي» shows the count, adding a farm in قباء raises it, the farm selector appears when registering waste, and the listing is saved against the chosen farm.
- **Manufacturer:** KPI grid, raw-material market with pickup date and slot, the 3D/CAD library switches between all four models, and the P04 DXF/CSV/PDF download links are served (HTTP 200); the P03/P04 GLB files are valid glTF.
- **Client:** profile setup, catalog shows P01–P04, order customization and total, the order appears in the manufacturer's «طلبات العملاء», chat messages travel both ways, the tracker moves قيد المراجعة → جاري التصنيع → تم التركيب, the QR Story Card appears, and printing and scanning update the manufacturer's QR counters.
- **Regression:** AR and status pages, `v5 → v6` storage migration, iPhone 13 bottom navigation with no horizontal overflow, and no runtime errors.

## Honest limitations

- All farms, companies, venues, listings, orders, rewards and messages are **fictional** demo data. The credentials are fictional numbers.
- Login and CR verification are **simulated**. Prices are indicative BOQ estimates, not quotations. **Payments are simulated**: there is no payment gateway, contract or transport provider.
- Chat and order updates sync only between tabs of the same browser (`localStorage`); there is no multi-user backend.
- QR "printed" counts when a QR image is downloaded; "scanned" counts when the public story page is opened (once per browser session). Neither is a real print or scan analytics service.
- The designs are conceptual. The canopies need structural and fire-test approval, and the furniture needs a comfort and load prototype, before fabrication.
- The renders are Blender Cycles images, not photographs. P02 is inspired by the Lucida Restaurant reed canopies (Shahira Fahmy Architects) and is not a reproduction.
- **Fonts:** the official Al Madinah font was not supplied. The app uses **Readex Pro** and **Tajawal** (and Amiri for editorial text). These are substitutes and are not presented as the official font.
