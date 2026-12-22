# devkitpad-static-qr-svg

> Zero-dependency **single-path vector SVG renderer**, **Wi-Fi / vCard 3.0 payload encoder**, and **print-contrast / vector-SVG auditor** — extracted from [DevKitPad Free QR Code Generator](https://devkitpad.com/qr-code-generator?utm_source=github.com).

[日本語版 README (README.ja.md)](./README.ja.md) · [Live Browser Tool (Zero Upload)](https://devkitpad.com/qr-code-generator?utm_source=github.com) · [GitHub Pages Reference](https://leon202404.github.io/devkitpad-static-qr-svg/)

## Why this exists

Many online QR generators either wrap your URL in a **dynamic short-link redirect** that breaks after a free trial, or export a **"fake SVG"** that actually embeds a base64 PNG inside `<svg>` (which pixelates on signage and posters).

This zero-dependency ESM module provides the exact client-side core used in DevKitPad to build **permanent static QR codes** with:

- **Single merged `<path>` vector SVG** (`shape-rendering="crispEdges"`): merges adjacent horizontal dark modules into one path so Adobe Illustrator, Figma, Inkscape, and print RIPs never show sub-pixel hairline cracks between squares.
- **Compliant Wi-Fi & vCard 3.0 escaping**: properly escapes `\`, `;`, `,`, `:`, and `"` in Wi-Fi SSID/passwords so iOS Camera and Android connect on the first scan.
- **WCAG luminance & polarity check**: warns when foreground/background contrast drops below `4.5:1` or when colors are inverted (light modules on dark background).
- **Vector SVG auditor (`auditSvgIsVector`)**: verifies in 3 lines that any exported `.svg` file is true mathematical `<path>` geometry rather than a wrapped raster image.

## Quick Start (Node.js 18+ / Browser ESM)

```js
import {
  toSvg,
  wifiPayload,
  vcardPayload,
  checkQrContrast,
  auditSvgIsVector,
} from './qr-svg.mjs'

// 1. Build an escaped Wi-Fi QR string (handles ; : , \ " in passwords)
const payload = wifiPayload('Studio;Guest', 'My:Pass;2026!', 'WPA', false)
// -> WIFI:T:WPA;S:Studio\;Guest;P:My\:Pass\;2026!;;

// 2. Render any boolean QR matrix (e.g. from `qrcode`, `nayuki`, etc.) to true single-path SVG
const svg = toSvg(matrix, { margin: 4, fg: '#111111', bg: '#ffffff' }, 1024)

// 3. Verify contrast & vector integrity before printing
console.log(checkQrContrast('#111111', '#ffffff')) // { ratio: 18.88, inverted: false, pass: true }
console.log(auditSvgIsVector(svg))                  // { isTrueVector: true, hasPath: true, hasEmbeddedRaster: false, hasCrispEdges: true }
```

Run built-in assertions:

```bash
node test.mjs
```

## Print & ECC Quick Reference

| Use case | Recommended ECC | Quiet zone (`margin`) | Recommended export | Notes |
| :--- | :---: | :---: | :--- | :--- |
| Standard URL / Flyer / Slide | `M` (15%) | `4` modules | SVG or 512px PNG | Cleanest density for fast smartphone focus |
| Print packaging / Menu / Poster | `Q` (25%) | `4` modules | Vector SVG (`crispEdges`) | Scales from 2 cm business cards to billboards |
| Center Logo overlay (`<= 22%` width) | `H` (30%) | `4` modules | Vector SVG or 1024px PNG | Keep logo cutout `<= 22%` width with background padding |
| Long vCard 3.0 / complex Wi-Fi | `M` (15%) | `4` modules | 1024px PNG or SVG | Avoid `H` on dense payloads unless physical print is large |

## Wi-Fi & vCard Escaping Pitfalls

| Format | Special characters that break unescaped scans | Escaped form |
| :--- | :--- | :--- |
| **Wi-Fi (`WIFI:T:...`)** | `\` `;` `,` `:` `"` | `\\` `\;` `\,` `\:` `\"` |
| **vCard 3.0 (`BEGIN:VCARD`)** | `\` `;` `,` and newline | `\\` `\;` `\,` `\n` |

## Verify Zero-Upload Static QR Generation

1. Open DevTools (`F12`) -> **Network** -> enable **Preserve log**.
2. Optionally switch to **Airplane Mode / Offline** once the page loads.
3. Generate URL, Wi-Fi, vCard, or Logo QR codes and download PNG/SVG — outbound payload requests remain **`0`**.
4. Scan the exported code with a raw QR reader: the decoded string is your **exact raw URL / `WIFI:` / `BEGIN:VCARD`**, never a third-party redirect domain.

## Try Online (100% Browser-Local, Zero Upload, 8 Languages)

- English: [Free QR Code Generator](https://devkitpad.com/qr-code-generator?utm_source=github.com)
- 日本語: [無料 QRコード作成ツール](https://devkitpad.com/ja/qr-code-generator?utm_source=github.com)
- Deutsch: [Kostenloser QR Code Generator](https://devkitpad.com/de/qr-code-generator?utm_source=github.com)
- Português (BR): [Gerador de QR Code Grátis](https://devkitpad.com/pt-BR/qr-code-generator?utm_source=github.com)
- Español: [Crear Código QR Gratis](https://devkitpad.com/es/qr-code-generator?utm_source=github.com)
- 한국어: [무료 QR코드 만들기](https://devkitpad.com/ko/qr-code-generator?utm_source=github.com)
- Français: [Créer un QR Code Gratuit](https://devkitpad.com/fr/qr-code-generator?utm_source=github.com)
- 繁體中文: [免費 QR Code 產生器](https://devkitpad.com/zh-TW/qr-code-generator?utm_source=github.com)

## License

MIT © Leon
