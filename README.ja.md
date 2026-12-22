# devkitpad-static-qr-svg（日本語 README）

> 依存ゼロの **単一 `<path>` ベクター SVG レンダラー**・**Wi-Fi / vCard 3.0 ペイロードエスケープ**・**印刷コントラスト＆偽 SVG 検査モジュール** — [DevKitPad 無料 QRコード作成ツール](https://devkitpad.com/ja/qr-code-generator?utm_source=github.com) のフロントエンドコアを MIT ライセンスで公開した軽量リポジトリです。

[English README](./README.md) · [ブラウザで今すぐ試す（完全ローカル・登録不要）](https://devkitpad.com/ja/qr-code-generator?utm_source=github.com) · [GitHub Pages リファレンス](https://leon202404.github.io/devkitpad-static-qr-svg/)

## このリポジトリの目的

無料のオンライン QR コード作成サイトの中には、以下の落とし穴が潜んでいるケースが少なくありません。

1. **動的短縮リダイレクトの混入**：URL の前に第三者ドメインを挟み、無料期間終了後にリンク切れになる。
2. **偽 SVG 出力**：拡張子は `.svg` なのに中身が Base64 PNG のラッパーで、名刺や大判ポスター印刷でボケる。
3. **Wi-Fi パスワードの特殊文字未エスケープ**：`;` `:` `,` `\` `"` を含むパスワードで iPhone / Android が自動接続できない。

`qr-svg.mjs` は、ブラウザだけで完結する **期限なし・静的 QR コード生成** のための検証可能なコア関数を提供します。

- **横方向ランレングス結合の単一 `<path>` SVG**（`shape-rendering="crispEdges"`）：Illustrator・Figma・Inkscape で拡大してもモジュール間にサブピクセルの白線（ヘアライン）が出ません。
- **Wi-Fi / vCard 3.0 エスケープ**：`\ ; , : "` を仕様通りにエスケープ。
- **コントラスト比・反転チェック**：印刷時に読み取り失敗しやすい配色（コントラスト比 `4.5:1` 未満・明暗反転）を自動判定。
- **真性ベクター SVG 検査（`auditSvgIsVector`）**：出力 SVG にラスター画像が混入していないか即時確認可能。

## クイックスタート（Node.js 18+ / ブラウザ ESM）

```js
import {
  toSvg,
  wifiPayload,
  checkQrContrast,
  auditSvgIsVector,
} from './qr-svg.mjs'

const wifi = wifiPayload('Office;5G', 'Pass:2026;ok!', 'WPA', false)
// -> WIFI:T:WPA;S:Office\;5G;P:Pass\:2026\;ok!;;

const svg = toSvg(matrix, { margin: 4, fg: '#000000', bg: '#ffffff' }, 1024)
console.log(checkQrContrast('#000000', '#ffffff')) // { ratio: 21, inverted: false, pass: true }
console.log(auditSvgIsVector(svg))                 // { isTrueVector: true, ... }
```

テスト実行：

```bash
node test.mjs
```

## 誤り訂正レベル（ECC）と印刷の目安

| 用途 | 推奨 ECC | クワイエットゾーン（余白） | 推奨形式 | ポイント |
| :--- | :---: | :---: | :--- | :--- |
| 一般 URL・資料・Web 掲載 | `M`（15%） | `4` モジュール | SVG または 512px PNG | セル密度を抑えて高速スキャン |
| 名刺・チラシ・店舗 POP・ポスター | `Q`（25%） | `4` モジュール | ベクター SVG | 拡大縮小しても劣化ゼロ |
| 中央ロゴ挿入（幅 `22%` 以下） | `H`（30%） | `4` モジュール | SVG または 1024px PNG | ロゴ周囲に背景色パディングを確保 |

## オンラインで使う（完全ローカル・登録不要・商用利用可）

- 日本語: [DevKitPad QRコード作成 無料・期限なし](https://devkitpad.com/ja/qr-code-generator?utm_source=github.com)
- English: [DevKitPad Free QR Code Generator](https://devkitpad.com/qr-code-generator?utm_source=github.com)
- 繁體中文: [免費 QR Code 產生器](https://devkitpad.com/zh-TW/qr-code-generator?utm_source=github.com)
- 한국어: [무료 QR코드 만들기](https://devkitpad.com/ko/qr-code-generator?utm_source=github.com)

## ライセンス

MIT © Leon
