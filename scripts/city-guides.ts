import { createHash } from 'node:crypto'

// Only the reviewed pages. Do not inherit future additions to the catalog.
export const taxGuidePages: ReadonlySet<string> = new Set(
  [
    'life/1001688/1028218/1002935',
    'life/1001688/1028218/1002936',
    'life/1001688/1028218/1002950',
    'life/1001689/1002958',
    'zei/1002291/1028110/1006248',
    'zei/1002291/1028110/1006253',
    'zei/1002291/1028111/1006244',
    'zei/1002291/1028112/1028113/1006241',
    'zei/1002291/1028112/1028113/1006251',
    'zei/1002291/1028112/1028113/1006252',
    'zei/1002291/1028112/1028114/1006231',
    'zei/1002291/1028112/1028114/1006242',
    'zei/1002291/1028115/1028117/1003138',
    'zei/1002291/1028115/1028118/1006270',
    'zei/1002291/1028115/1028119/1006265',
    'zei/1002291/1028115/1028119/1006266',
    'zei/1002291/1028115/1028119/1006274',
    'zei/1002291/1028120/1028121/1006236',
    'zei/1002291/1028120/1028121/1006239',
    'zei/1002291/1028120/1028121/1006246',
    'zei/1002291/1028120/1028121/1006247',
    'zei/1002291/1028120/1028121/1006258',
    'zei/1002291/1028120/1028121/1015362',
    'zei/1002291/1028120/1028122/1006249',
    'zei/1002291/1028123/1028124/1006233',
    'zei/1002291/1028123/1028124/1006234',
    'zei/1002291/1028123/1028124/1006243',
    'zei/1002291/1028123/1028124/1015363',
    'zei/1002291/1028123/1036097/1006238',
    'zei/1002291/1028125/1028126/1003134',
    'zei/1002291/1028128/1002283',
    'zei/1002291/1028128/1006255',
  ].map((id) => `https://www.city.hiroshima.lg.jp/faq/${id}.html`),
)

// Keep the wire hash as well. Treat an absent tag and exactly one observed
// terminal tag alike, preserving the preceding newline and the closing HTML.
export function taxGuideDigest(url: string, bytes: Buffer): string | undefined {
  if (!taxGuidePages.has(url)) return
  const html = bytes.toString('latin1')
  const tail =
    /\n<script type="text\/javascript" src="\/_Incapsula_Resource\?SWJIYLWA=719d34d31c8e3a6e6fffd425f7e032f3&ns=[1-4]&cb=\d{1,12}" async><\/script>(?=<\/body>\s*<\/html>\s*$)/
  const stable = html.split('/_Incapsula_Resource?').length === 2 ? html.replace(tail, '\n') : html
  return createHash('sha256').update(stable, 'latin1').digest('hex')
}

export const localTaxFaq = 'https://faq.city.kobe.lg.jp/faq/show/3498'

// The server adds three per-request fields to this public FAQ. Require the
// exact field structure and length. Never store or log the form values.
export function localTaxDigest(url: string, bytes: Buffer): string | undefined {
  if (url !== localTaxFaq) return
  let html = bytes.toString('latin1')
  for (const [prefix, suffix] of [
    ['<meta name="csrf-token" content="', '" />'],
    ['<link href="/stylesheets/style.css?', '" media="all" rel="stylesheet" type="text/css" />'],
    ['<input type="hidden" name="authenticity_token" value="', '" autocomplete="off" />'],
  ]) {
    const start = html.indexOf(prefix)
    if (start < 0 || start !== html.lastIndexOf(prefix)) return
    const offset = start + prefix.length
    if (!/^[0-9A-Za-z_-]{86}$/.test(html.slice(offset, offset + 86)) || !html.startsWith(suffix, offset + 86))
      return
    html = html.slice(0, offset) + '*'.repeat(86) + html.slice(offset + 86)
  }
  return createHash('sha256').update(html, 'latin1').digest('hex')
}

// Restore one saved query parameter. The hash of the entire earlier HTML,
// including every other attribute on the same line, must still match.
export function restoreMovingAsset(url: string, bytes: Buffer) {
  if (url !== 'https://www.digital.go.jp/policies/moving_onestop_service/faq-01') return
  const tag = '<script src="/themes/custom/gov_theme_base_2023/build/assets/js/common.js?'
  const text = bytes.toString('latin1')
  if (text.split(tag).length !== 2) return
  const at = text.indexOf(tag) + tag.length
  if (!/^[a-z0-9]{6}" type="module"><\/script>/.test(text.slice(at))) return
  return {
    bytes: bytes.length,
    sha256: createHash('sha256')
      .update(text.slice(0, at) + 'tqf6pm' + text.slice(at + 6), 'latin1')
      .digest('hex'),
  }
}

// This exact notice was inserted before the first item on two roads pages.
// Reconstruct the previous response only for that pair. Verify the full
// byte count and digest after removal, including all other announcements.
const roads = new Set([
  'https://www.city.nagoya.jp/kurashi/douro/1014724/1014725.html',
  'https://www.city.nagoya.jp/kurashi/douro/1015622/1015646/1015648.html',
])
export function beforeMaintenance(url: string, bytes: Buffer) {
  if (!roads.has(url)) return
  const mark = Buffer.from('<h2>重要なお知らせ</h2>\n<ul>\n')
  const item = Buffer.from(
    '<li><a href="/kurashi/todokede/1007833/1007834/1007837.html">マイナポータルの緊急メンテナンスによるオンライン転出届・転入届（転居届）の停止について</a></li>\n',
  )
  const at = bytes.indexOf(item)
  if (
    at < mark.length ||
    bytes.lastIndexOf(item) !== at ||
    !bytes.subarray(at - mark.length, at).equals(mark)
  )
    return
  return {
    bytes: bytes.length - item.length,
    sha256: createHash('sha256')
      .update(bytes.subarray(0, at))
      .update(bytes.subarray(at + item.length))
      .digest('hex'),
  }
}
