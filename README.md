# Pehchaan (v1.3.0) — Gmail Sender Logo, Categorization & Label Studio

**Pehchaan** (*पहचान* — recognition and identity) is an interactive studio and Chrome Extension (Manifest V3) generator that enhances Gmail with verified institutional sender logos, an 8-category visual taxonomy, independent existing Gmail label recognition, and a full Custom Rule Builder.

## What's New in v1.3.0

- **5-Tier Gmail-First Logo Priority**:
  1. **Existing Gmail Sender / BIMI Logo**: Preserves genuine sender profile/BIMI images already displayed by Gmail without overwriting or duplicating them, while ignoring generic contact silhouettes and single-letter placeholders.
  2. **User-Configured Custom Rule Logo**: Uploaded image (`PNG`/`JPG`/`WebP`/`SVG`), HTTPS URL, icon glyph, or custom monogram.
  3. **Built-in 17-Organization Institutional Preset**: Offline aspect-ratio-preserved SVG emblems with domain, subdomain, and portal-sender verification for:
     - **Exams & Government**: IBPS, SSC, DSSSB, RSSB, RRB / RRB JE, ISRO, BARC, AAI, Coal India, IndianOil, Intelligence Bureau, SEBI
     - **Banking**: SBI, Federal Bank, Bank of Baroda
     - **Learning & Education**: NPTEL / SWAYAM, GATE
  4. **Cached Domain Favicon Fallback**: Verified favicons (`Google HD Favicon`, `DuckDuckGo Icon`) validated for non-blank dimensions (`>= 16x16`) with bounded local caching.
  5. **Monogram Fallback**: Clean initials badge so broken-image placeholders never appear.
- **Independent Existing Gmail Label Recognition**:
  - Automatically detects pre-existing labels (`Aayush ki Mehnat`, `Nptel`, `Exam Registrations`, and custom labels) directly inside Gmail rows, truncated label chips, `#label/...` folders, and opened threads.
  - Supports multiple labels per email simultaneously while preserving original Gmail label names and keeping sender logos independent (e.g., an SBI recruitment email displays the **SBI** mark alongside **Exam Registrations** under **Exams & Government**).
- **8 Email Categories**:
  - **Exams & Government**, **Banking**, **Learning & Education**, **Website & Projects**, **Transactional**, **Social & Development**, **Promotional**, **Personal** — each with customizable colors, logo rings, row tints, badge tags, and category visibility filtering.
- **Complete Custom Rule Builder & Rule Precedence Tester**:
  - Configure exact sender email, domain, organization name, uploaded PNG/JPG/WebP/SVG logos, custom monograms, SVG icons, HTTPS logo URLs, badge color, priority, Gmail label association, and rule enable/disable state.
  - Live duplicate domain detection, rule precedence overlap warnings, and Gmail-logo-present simulation in Rule Tester.
- **JSON Rules & Labels Backup**:
  - Export and import user-defined rules, Gmail label settings, and category colors as a schema-validated (`schemaVersion: 1`) `.json` backup file from either the Studio Customizer or the Chrome extension popup.

## Local Development

```bash
npm install
npm run lint
npm run build
```

## Installing the Exported Chrome Extension

1. Click **Download Extension** in the top navigation bar to export `pehchaan-gmail-extension.zip`.
2. Unzip the archive into a permanent folder (only clean Manifest V3 runtime files and icons are included—no dev dependencies).
3. Open `chrome://extensions` in Chrome, Brave, Arc, or Edge and enable **Developer mode**.
4. Click **Load unpacked** and select the extracted folder.
5. Open or reload `https://mail.google.com`.

## Privacy & Permissions

- **`storage`**: Persists compact visual toggles in `chrome.storage.sync` and stores custom rules, locally uploaded icons, and domain favicon cache in `chrome.storage.local` to avoid sync quota limits.
- **`https://mail.google.com/*`**: Enhances inbox rows and opened message threads purely locally inside the browser DOM. Email contents and bodies are never transmitted.
- **`https://www.google.com/*`, `https://icons.duckduckgo.com/*`**: Queried by sender domain string only for unrecognized corporate domains.
- **XSS-Safe DOM Construction**: Uses `document.createElementNS` and strict URL/SVG sanitization rather than `innerHTML`.

## Developer

Built by **Aayush Sharma** — [aayush-ki-pehchan.vercel.app](https://aayush-ki-pehchan.vercel.app/)
