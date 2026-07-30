# Deploying Snapline to Vercel

Everything in the repository is deployment-ready. This document covers the exact steps to import
it into Vercel, plus the pre-deployment verification that was already completed.

- **Repository:** https://github.com/harshi79/SnipRay
- **Branch:** `arena/019fb359-snipray`
- **Commit to deploy:** `4dd5467b537f68c342f7d49e7d38615412d2902b`

---

## Deploy from the Vercel dashboard

1. Go to <https://vercel.com/new>.
2. Under **Import Git Repository**, select `harshi79/SnipRay`. If it is not listed, click
   **Adjust GitHub App Permissions** and grant Vercel access to the repository.
3. On the configure screen, confirm the following. Vercel auto-detects all of it from
   `vercel.json` and `package.json`, so no manual changes should be needed:

   | Setting | Value |
   | --- | --- |
   | Framework Preset | Next.js |
   | Root Directory | `./` |
   | Build Command | `next build` |
   | Install Command | `npm install` |
   | Output Directory | `.next` (default) |
   | Node.js Version | 20.x or 22.x (default) |
   | Environment Variables | **none** |

4. Set the production branch. Because the default branch is `main` but the finished application
   lives on `arena/019fb359-snipray`, do one of the following:
   - **Option A (recommended):** merge `arena/019fb359-snipray` into `main` first, then deploy
     `main` normally; or
   - **Option B:** deploy the branch directly — import the project, then open
     **Settings → Git → Production Branch**, change it to `arena/019fb359-snipray`, and redeploy.
5. Click **Deploy** and wait for the build (roughly 1–2 minutes).

The resulting production URL will look like `https://<project-name>.vercel.app`.

## Deploy from the CLI (alternative)

```bash
npm i -g vercel
vercel login
vercel --prod
```

---

## Vercel configuration

Committed in `vercel.json`:

```json
{
  "framework": "nextjs",
  "buildCommand": "next build",
  "installCommand": "npm install",
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "SAMEORIGIN" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
      ]
    }
  ]
}
```

`.vercelignore` excludes `docs/` (development-only research notes, imported by no application
code) from the deployment bundle.

**No environment variables, secrets, databases, storage or external services are required.** Both
routes are statically prerendered and all functionality is client-side.

---

## Pre-deployment verification

Performed against a **production build** (`npm ci` → `npm run build` → `next start`) of commit
`4dd5467`, driven through a real headless Chromium.

### Build health

| Check | Result |
| --- | --- |
| `npm ci` clean install | Pass |
| `tsc --noEmit` (strict) | Pass — no type errors |
| `npm run build` | Pass — both routes prerendered as static |
| Console / page errors at runtime | **None** |
| Bundle size | 232 kB First Load JS on `/` |

`npm audit` reports advisories only in `sharp`, an **optional transitive dependency of Next.js**.
`next/image` is not used anywhere in this project, so `sharp` is never invoked at runtime.
Remediation would require downgrading Next.js to 9.3.3, which is not appropriate.

### Repository hygiene

| Check | Result |
| --- | --- |
| Secret scan across all tracked files | No matches |
| `.env`, credential, `.pem`, `.key` or token files | None tracked |
| Screenshots, test scripts, temporary browser binaries | None tracked |
| Build artifacts (`.next`, `node_modules`, `tsbuildinfo`) | Git-ignored, not tracked |
| Total tracked files | 54 |

All verification tooling (headless browser, test scripts, captured screenshots) was kept outside
the repository in `/tmp` and never committed.

### Branding and originality

| Check | Result |
| --- | --- |
| Reference-product names/terms in tracked source | **Zero matches** |
| Reference-product terms in the compiled bundle (`.next`) | **Zero matches** |
| Research notes present in build output | No — excluded and not imported |
| Theme names | All original: Aurora, Citrus, Glacier, Moss, Ember, Graphite, Midnight, Sandstone, Bubblegum, Harbor, Orchid, Paper |
| Product identity | Snapline throughout — original wordmark, copy, icon and palettes |
| Attribution / "inspired by" text | None |

No proprietary assets, logos, trademarks or source code from any reference product are present.

### Functional verification — desktop (1440×900), production build

All 15 checks passed with **zero console errors**:

| # | Feature | Evidence |
| --- | --- | --- |
| 1 | Syntax highlighting | 13 tokens across 7 distinct colour roles |
| 2 | Language auto-detection | Python→Python, Rust→Rust, Go→Go, JSON→JSON |
| 3 | Language pinning | Manual selection of Swift holds and disables detection |
| 4 | Themes | 12 themes → 12 distinct rendered gradient + surface combinations |
| 5 | Background toggle | Gradient → `none`; transparency checkerboard shown in preview only |
| 6 | Transparent PNG export | PNG colour type 6 (RGBA), 2688×1028 |
| 7 | Padding | 16px / 32px / 64px / 128px all applied to the frame |
| 8 | Line numbers | Gutter renders `1,2,3…` |
| 9 | Window resize + reset | 588px → drag → 768px → double-click → 588px |
| 10 | URL state | Full composition restored in a fresh tab from the hash |
| 11 | PNG export | 2864×1028, 945 KB, filename from window title |
| 12 | SVG export | Valid `<svg>`, 1131 KB |
| 13 | Copy image | Clipboard contains `image/png` |
| 14 | Copy link | Shareable URL with encoded `code=` on the clipboard |
| 15 | Export resolutions | 2× = 1432×514, 6× = 4296×1542 (exactly 3× linear scaling) |

### Functional verification — mobile and responsive, production build

Tested at 320, 390, 430, 768 and 1440 px wide:

| Viewport | Overflow | Highlighting | Controls | Dropdowns | Export | Errors |
| --- | --- | --- | --- | --- | --- | --- |
| 320 px | None | 16 tokens | All visible | In viewport | 2656×1120 | None |
| 390 px | None | 16 tokens | All visible | In viewport | 2656×1120 | None |
| 430 px | None | 16 tokens | All visible | In viewport | 2656×1120 | None |
| 768 px | None | 16 tokens | All visible | In viewport | 2656×1120 | None |
| 1440 px | None | 16 tokens | All visible | In viewport | 2656×1120 | None |

**Export dimension parity: identical (2656×1120) at every viewport** — confirming that mobile
scaling is purely visual and never alters the exported image.

---

## Post-deployment checklist

After the deployment finishes, confirm on the live URL:

1. The page loads and a sample snippet is highlighted.
2. Typing updates the preview immediately.
3. Export downloads a PNG that matches the preview.
4. The toolbar is fully reachable on a phone.
5. Opening a copied link in a new tab restores the composition.
