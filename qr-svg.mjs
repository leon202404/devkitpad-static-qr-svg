/**
 * devkitpad-static-qr-svg
 * Zero-dependency helpers extracted from DevKitPad Free QR Code Generator:
 *   https://devkitpad.com/qr-code-generator?utm_source=github.com
 *
 * - Single-path horizontal run-length merged SVG renderer (crispEdges)
 * - ZXing / iOS / Android Wi-Fi QR payload escaping
 * - RFC 2426 vCard 3.0 payload escaping
 * - WCAG 2.1 relative luminance & QR contrast checker
 * - Vector-vs-wrapped-raster SVG auditor
 */

/** Max logo width fraction so ECC=H (30% codeword recovery) stays scannable. */
export const LOGO_RATIO = 0.22

/**
 * Merge adjacent horizontal dark modules into one compact SVG <path> d string.
 * Avoids sub-pixel hairline gaps in Illustrator / Figma / Inkscape / browsers.
 *
 * @param {{ size: number, get: (row: number, col: number) => boolean }} matrix
 * @param {number} [margin=4] Quiet zone in modules (ISO/IEC 18004 recommends >= 4)
 * @returns {string}
 */
export function matrixPath(matrix, margin = 4) {
  let d = ''
  for (let r = 0; r < matrix.size; r++) {
    let c = 0
    while (c < matrix.size) {
      if (!matrix.get(r, c)) {
        c++
        continue
      }
      let run = 1
      while (c + run < matrix.size && matrix.get(r, c + run)) run++
      d += `M${c + margin} ${r + margin}h${run}v1h-${run}z`
      c += run
    }
  }
  return d
}

/**
 * Render a QR boolean matrix into a genuine single-path vector SVG string.
 *
 * @param {{ size: number, get: (row: number, col: number) => boolean }} matrix
 * @param {{ margin?: number, fg?: string, bg?: string, logo?: string | null }} [options]
 * @param {number} [pixelSize]
 * @returns {string}
 */
export function toSvg(matrix, options = {}, pixelSize) {
  const margin = options.margin ?? 4
  const fg = options.fg ?? '#000000'
  const bg = options.bg ?? '#ffffff'
  const total = matrix.size + margin * 2
  const sizeAttr = pixelSize ? ` width="${pixelSize}" height="${pixelSize}"` : ''

  let logoMarkup = ''
  if (options.logo) {
    const box = total * LOGO_RATIO
    const pad = box * 0.12
    const x = (total - box) / 2
    logoMarkup =
      `<rect x="${x - pad}" y="${x - pad}" width="${box + pad * 2}" height="${box + pad * 2}" fill="${bg}"/>` +
      `<image href="${options.logo}" x="${x}" y="${x}" width="${box}" height="${box}" preserveAspectRatio="xMidYMid meet"/>`
  }

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}"${sizeAttr} shape-rendering="crispEdges">` +
    `<rect width="${total}" height="${total}" fill="${bg}"/>` +
    `<path d="${matrixPath(matrix, margin)}" fill="${fg}"/>` +
    logoMarkup +
    `</svg>`
  )
}

function escapeWifiField(value) {
  return String(value).replace(/([\\;,:"])/g, '\\$1')
}

/**
 * Build an ISO/ZXing-compliant static Wi-Fi QR string for iOS Camera & Android.
 * Properly escapes \, ;, ,, :, and " inside SSID and password.
 *
 * @param {string} ssid
 * @param {string} password
 * @param {'WPA' | 'WEP' | 'nopass'} [enc='WPA']
 * @param {boolean} [hidden=false]
 * @returns {string}
 */
export function wifiPayload(ssid, password, enc = 'WPA', hidden = false) {
  const p = enc === 'nopass' ? '' : `P:${escapeWifiField(password)};`
  return `WIFI:T:${enc};S:${escapeWifiField(ssid)};${p}${hidden ? 'H:true;' : ''};`
}

function escapeVCardValue(value) {
  return String(value).replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n')
}

/**
 * Build a static vCard 3.0 payload that imports cleanly into iOS Contacts & Android.
 *
 * @param {{ name: string, phone?: string, email?: string, org?: string, url?: string }} v
 * @returns {string}
 */
export function vcardPayload(v) {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${escapeVCardValue(v.name)}`,
    `N:${escapeVCardValue(v.name)};;;;`,
  ]
  if (v.org) lines.push(`ORG:${escapeVCardValue(v.org)}`)
  if (v.phone) lines.push(`TEL;TYPE=CELL:${escapeVCardValue(v.phone)}`)
  if (v.email) lines.push(`EMAIL:${escapeVCardValue(v.email)}`)
  if (v.url) lines.push(`URL:${escapeVCardValue(v.url)}`)
  lines.push('END:VCARD')
  return lines.join('\n')
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '').trim()
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean
  const n = parseInt(full, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/**
 * Check contrast ratio and polarity (scanners expect darker modules on a lighter background).
 *
 * @param {string} fgHex
 * @param {string} bgHex
 * @returns {{ ratio: number, inverted: boolean, pass: boolean }}
 */
export function checkQrContrast(fgHex, bgHex) {
  const lFg = relativeLuminance(fgHex)
  const lBg = relativeLuminance(bgHex)
  const lighter = Math.max(lFg, lBg)
  const darker = Math.min(lFg, lBg)
  const ratio = Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2))
  const inverted = lFg > lBg
  return { ratio, inverted, pass: !inverted && ratio >= 4.5 }
}

/**
 * Audit any exported QR .svg string to confirm it uses true vector <path> geometry
 * instead of wrapping a base64 PNG/JPEG inside an <svg> shell.
 *
 * @param {string} svgText
 * @returns {{ isTrueVector: boolean, hasPath: boolean, hasEmbeddedRaster: boolean, hasCrispEdges: boolean }}
 */
export function auditSvgIsVector(svgText) {
  const hasPath = /<path\b[^>]*\bd="/i.test(svgText)
  const hasEmbeddedRaster = /data:image\/(png|jpeg|jpg|webp);base64,/i.test(svgText)
  const hasCrispEdges = /shape-rendering="crispEdges"/i.test(svgText)
  return {
    isTrueVector: hasPath && !hasEmbeddedRaster,
    hasPath,
    hasEmbeddedRaster,
    hasCrispEdges,
  }
}
