import assert from 'node:assert/strict'
import {
  matrixPath,
  toSvg,
  wifiPayload,
  vcardPayload,
  checkQrContrast,
  auditSvgIsVector,
} from './qr-svg.mjs'

// 1. Single-path horizontal run-length merging
const sample = [
  [1, 1, 1, 0],
  [1, 0, 1, 1],
  [0, 0, 0, 1],
  [1, 1, 0, 0],
]
const matrix = { size: 4, get: (r, c) => sample[r][c] === 1 }
const path = matrixPath(matrix, 4)
assert.equal(path, 'M4 4h3v1h-3zM4 5h1v1h-1zM6 5h2v1h-2zM7 6h1v1h-1zM4 7h2v1h-2z')

// 2. True vector SVG export & audit
const svg = toSvg(matrix, { margin: 4, fg: '#111111', bg: '#ffffff' }, 512)
const audit = auditSvgIsVector(svg)
assert.equal(audit.isTrueVector, true)
assert.equal(audit.hasPath, true)
assert.equal(audit.hasEmbeddedRaster, false)
assert.equal(audit.hasCrispEdges, true)

// 3. Wi-Fi escaping for ; , : \ "
const wifi = wifiPayload('Cafe;Guest:5G', 'p@ss;w\\o"rd,1', 'WPA', true)
assert.equal(wifi, 'WIFI:T:WPA;S:Cafe\\;Guest\\:5G;P:p@ss\\;w\\\\o\\"rd\\,1;H:true;;')

// 4. vCard 3.0 escaping
const vc = vcardPayload({
  name: 'Alex Chen',
  org: 'DevKitPad, Inc.',
  phone: '+1-555-0100',
  email: 'support@devkitpad.com',
  url: 'https://devkitpad.com',
})
assert.match(vc, /BEGIN:VCARD\nVERSION:3\.0/)
assert.match(vc, /ORG:DevKitPad\\, Inc\./)
assert.match(vc, /END:VCARD$/)

// 5. Contrast & polarity validation
assert.deepEqual(checkQrContrast('#000000', '#ffffff'), { ratio: 21, inverted: false, pass: true })
assert.equal(checkQrContrast('#ffffff', '#000000').inverted, true)
assert.equal(checkQrContrast('#aaaaaa', '#ffffff').pass, false)

console.log('All devkitpad-static-qr-svg tests passed!')
