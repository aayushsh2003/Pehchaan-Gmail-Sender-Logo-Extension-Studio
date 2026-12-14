# Pehchaan — Gmail Sender Logo Extension Studio

**Pehchaan** (*पहचान* — recognition and identity) is an interactive studio and Chrome Extension (Manifest V3) generator that displays crisp sender brand logos and source-type color themes directly inside Gmail inbox rows.

## Features

- **Sender Brand Logos in Gmail**: Automatically resolves company logos for incoming emails using built-in vector brand marks, domain favicon lookup, and color-coded monogram fallbacks.
- **Visual Source Categorization & Color Themes**: Classifies emails into **Transactional**, **Social & Dev**, **Promotional**, and **Personal** groups, applying distinct color themes to logo rings, verified indicators, grouped section cards, and opened message headers.
- **Interactive Gmail Inbox Simulator**:
  - Toggle between **With Pehchaan** and **Standard Gmail** views.
  - Switch between **Grouped Cards** and **Chronological** inbox layouts.
  - Preview both **Light** and **Dark** Gmail themes.
  - Simulate incoming emails from any domain using **Test Any Domain** with automatic or manual source classification.
- **Live Appearance Customizer**:
  - Configure logo container shape (`circle`, `rounded`, `square`) and size (`20px`, `24px`, `28px`).
  - Customize category theme colors and personal webmail (`@gmail.com`, `@outlook.com`) monogram behavior.
  - Add custom domain rules with brand labels, accent colors, custom logo URLs, and source category overrides.
- **Chrome Extension Source Inspector & `.zip` Export**:
  - Inspect and copy generated Manifest V3 files (`manifest.json`, `content.js`, `content.css`, `popup.html`, `popup.css`, `popup.js`, `background.js`).
  - Preview the Chrome toolbar popup in the **Popup Simulator**.
  - Export `pehchaan-gmail-extension.zip` with pre-rendered PNG extension icons (`16x16`, `48x48`, `128x128`), ready to load into Chrome.

## Project Structure

```text
├── index.html
├── metadata.json
├── package.json
└── src/
    ├── App.tsx                             # Main workspace layout and state persistence
    ├── index.css                           # Typography and Tailwind CSS v4 styles
    ├── types/extension.ts                  # Config, source category, and email interfaces
    ├── data/brands.ts                      # Vector brand registry, source classifier, mock inbox
    ├── utils/
    │   ├── extensionGenerator.ts           # Manifest V3 extension code generator
    │   └── zipExporter.ts                  # Client-side ZIP packager with Canvas PNG icons
    └── components/
        ├── GmailPreview.tsx                # Interactive Gmail inbox and reader simulator
        ├── SenderLogo.tsx                  # Brand logo, fallback monogram, and theme ring renderer
        ├── ExtensionCustomizer.tsx         # Appearance, category palette, and domain rule editor
        ├── ExtensionCodeInspector.tsx      # Generated file browser and copy utility
        ├── PopupSimulator.tsx              # Interactive Chrome toolbar popup preview
        └── InstallGuide.tsx                # Unpacked Chrome extension installation steps
```

## Local Development

```bash
npm install
npm run dev
```

Build and type-check:

```bash
npm run lint
npm run build
```

## Installing the Exported Chrome Extension

1. Click **Download Extension** in the top bar to export `pehchaan-gmail-extension.zip`.
2. Unzip the archive into a permanent folder (for example, `Documents/pehchaan-extension`).
3. Open `chrome://extensions` in Chrome, Brave, Arc, or Edge and enable **Developer mode**.
4. Click **Load unpacked** and select the extracted folder.
5. Open or refresh `https://mail.google.com` to see sender logos and source category themes in your inbox.

## Privacy & Permissions

The generated extension only runs on `https://mail.google.com/*` and uses `chrome.storage.sync` to persist your visual preferences. It never reads email body contents or sends inbox data to external servers.

## Developer

Built by **Aayush Sharma** — [aayush-ki-pehchan.vercel.app](https://aayush-ki-pehchan.vercel.app/)

