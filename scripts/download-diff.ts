import { createHash } from 'node:crypto'
export type Fingerprint = { bytes: number; sha256: string }

export const gunmaFaq = 'https://www.police.pref.gunma.jp/28638.html'
export const gunmaUntagged: ReadonlySet<string> = new Set([
  'https://www.police.pref.gunma.jp/28641.html',
  'https://www.police.pref.gunma.jp/site/police/28639.html',
])
export const unpaidWageFaq =
  'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/faq/faq_miharaichingin.html'

// Exact URLs that delivered the same terminal resource, or no tag.
// These links are not generalized to other pages on the same host.
export const guideFooters: ReadonlySet<string> = new Set([
  gunmaFaq,
  'https://web.pref.hyogo.lg.jp/kk22/qa10.html',
  'https://www.city.shizuoka.lg.jp/s8435/s000658.html',
  'https://www.city.yachimata.lg.jp/soshiki/10/51365.html',
  'https://www.city.akashi.lg.jp/shimin_kenkou/shimin_ka/faq/kurashi/jumin/023.html',
  'https://www.city.sakaide.lg.jp/soshiki/nourinsuisan/chiseki-yougo.html',
  'https://www.city.kagoshima.lg.jp/faq-kankyomachizukuri/dourokanri/q8.html',
  'https://www.city.kami.lg.jp/soshiki/13-1/minzei.html',
  'https://www.city.kisarazu.lg.jp/kurashi/zeikin/shiminkemminzei/6035.html',
  'https://www.city.himeji.lg.jp/sangyo/0000027585.html',
  'https://www.city.himeji.lg.jp/sangyo/0000001423.html',
  'https://www.police.pref.gunma.jp/28667.html',
])
export const insurerDelivery: ReadonlySet<string> = new Set([
  'https://www.kyoukaikenpo.or.jp/faq/voluntary_continuation/001/',
  'https://www.kyoukaikenpo.or.jp/faq/benefit/005/',
  'https://www.kyoukaikenpo.or.jp/application_form/benefit/002/index.html',
  'https://www.kyoukaikenpo.or.jp/faq/voluntary_continuation/009/',
  'https://www.kyoukaikenpo.or.jp/shibu/ishikawa/public_relations/010/index.html',
])
export const payrollContact = 'https://www.city.hiroshima.lg.jp/faq/zei/1002291/1028115/1028118/1006250.html'
export const reportingRules =
  'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/faq/newpage_50800.html'
export const paidExam = 'https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/roudoukijun/faq/2.html'
export const recordProcedure = 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000147331.html'
export const dispatchedWork = 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/roudoushahakennjigyou.html'

// Diagnostic only. Work on bytes so that the rest of the response, including
// whitespace, original character encoding and the closing tags, must match.
export function withoutTrailingScript(bytes: Buffer, url?: string): Fingerprint | undefined {
  const encoded = bytes.toString('latin1')
  const extra =
    /<script type="text\/javascript" src="\/[^"<>\s]+" async><\/script>(?=<\/body>\s*<\/html>\s*$)/i.exec(
      encoded,
    )
  if (!extra) return
  // The untagged official pages are archived. Only the observed
  // delivery resource and its two decimal parameters are an allowed variant.
  if (
    (url === payrollContact ||
      url === gunmaPermit ||
      (url !== undefined && (gunmaUntagged.has(url) || guideFooters.has(url))) ||
      url === 'https://www.city.shizuoka.lg.jp/s8436/s013606.html' ||
      url === 'https://www.police.pref.gunma.jp/28658.html' ||
      url === 'https://www.pref.hiroshima.lg.jp/site/police/055-05505-hokan.html') &&
    !/^<script type="text\/javascript" src="\/_Incapsula_Resource\?SWJIYLWA=719d34d31c8e3a6e6fffd425f7e032f3&ns=\d{1,2}&cb=\d{1,12}" async><\/script>$/.test(
      extra[0],
    )
  )
    return
  const hash = createHash('sha256')
  hash.update(bytes.subarray(0, extra.index))
  hash.update(bytes.subarray(extra.index + extra[0].length))
  return { bytes: bytes.length - extra[0].length, sha256: hash.digest('hex') }
}

// Two observed renderings of the ministry's A–D examples. Recreate only the
// known directives and nonbreaking-space spelling. Preserve all other bytes.
export const trainingGuide = 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000160564_00045.html'
export const conversionPage =
  'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/chingin/newpage_43899.html'
export const employmentProcedurePage =
  'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/koyou/koyouhoken/tetsuduki_ichiran01.html'
export const hoursPage =
  'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/roudouzikan/index.html'
export const childcarePage = 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000158500.html'
export const transitionGuide =
  'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/koyou/koureisha/topics/tp120903-1.html'
export const workerGuide =
  'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/keiyaku/index02.html'
export const dismissGuide =
  'https://www.mhlw.go.jp/seisakunitsuite/bunya/koyou_roudou/roudouseisaku/chushoukigyou/keiyakushuryo_rule.html'
export const laborGuide = 'https://www.mhlw.go.jp/general/seido/chihou/kaiketu/soudan.html'
export const pensionGuide =
  'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/koyou/koureisha/topics/newpage_55003.html'
export function restoreWageTemplate(url: string, bytes: Buffer): Fingerprint | undefined {
  const blanks = new Map([
    [conversionPage, 1],
    [trainingGuide, 4],
    [employmentProcedurePage, 1],
    [hoursPage, 0],
    [reportingRules, 0],
    [paidExam, 0],
    [workplaceGuide, 1],
    [childcarePage, 240],
    [transitionGuide, 2],
    [careBenefitPage, 38],
  ]).get(url)
  if (blanks === undefined) return
  const html = bytes.toString('latin1')
  const gap = '<!--\r\n\r\n-->'
  const br = '<!---->'
  const space = '&#160;'
  if (
    !html.startsWith(
      [childcarePage, transitionGuide, careBenefitPage, workplaceGuide].includes(url)
        ? '\r\n\r\n' + gap
        : gap,
    ) ||
    html.split(gap).length !== 7 ||
    html.split(br).length !== 6 ||
    html.split(space).length !== blanks + 1
  )
    return
  const restored = html
    .replace(
      gap,
      '<!--\r\n<?xml version="1.0" encoding="UTF-8"?>\r\n<?ra-page viewport="auto" image-convert="no" g="SP" ?>\r\n-->',
    )
    .replaceAll(gap, '<!--\r\n<?ra g="!MB" line="*"?>\r\n-->')
    .replaceAll(br, '<!--\r\n<?ra break?>\r\n-->')
  const raw = Buffer.from(restored.replaceAll(space, '&nbsp;'), 'latin1')
  return { bytes: raw.length, sha256: createHash('sha256').update(raw).digest('hex') }
}

// Only these pages use this rendering. All other bytes must reproduce the pinned file.
export const careBenefitPage = 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000158665.html'
export const benefitPeriodPage = 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000160564_00030.html'
export const injuryDeniedGuide = 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000154445.html'
export const injuryInsuranceGuide = 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000154453.html'
export const injuryWaitGuide = 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000154475.html'
export const injuryClaimPage = 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000154480.html'
export const injuryPayGuide = 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000154476.html'
export const reportGuide =
  'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/denshishinsei_00002.html'
export const workplaceGuide =
  'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudouseisaku/chushoukigyou/joken_kankyou_rule.html'
export const nhiPage = 'https://www.mhlw.go.jp/stf/newpage_21539.html'
export const seniorPage =
  'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryouhoken/newpage_21060.html'
export const injuryPortal =
  'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/rousaihoken.html'
export const strikePortal = 'https://www.mhlw.go.jp/stf/sougikouinituite.html'
export const slidePortal =
  'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/rousai/topics/rousainenkin-slideinfo.html'
export const breakPage = 'https://www.mhlw.go.jp/bunya/roudoukijun/faq_kijyunhou_11.html'
export const suspensionPage = 'https://www.mhlw.go.jp/bunya/roudoukijun/faq_kijyunhou_26.html'
export const minimumGuide =
  'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/roudoukijun/chingin/newpage_43880.html'
export const hiringChangePage =
  'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/koyou/haken-shoukai/r0604anteisokukaisei1.html'
export const jobFaq = 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000139508.html'
export const tempTreatPage = 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000077386_00001.html'
export const medicalCeilingPage =
  'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryouhoken/juuyou/kougakuiryou/index.html'
export function restoreBreakTemplate(url: string, bytes: Buffer): Fingerprint | undefined {
  const shortTemplate = url === seniorPage || url === tempTreatPage || url === jobFaq
  const care = url === careBenefitPage
  const period = url === benefitPeriodPage
  const spaces = new Map([
    [hiringChangePage, 0],
    [minimumGuide, 0],
    [tempTreatPage, 67],
    [jobFaq, 72],
    [medicalCeilingPage, 1],
    [injuryPortal, 122],
    [strikePortal, 1],
    [slidePortal, 61],
    [breakPage, 0],
    [unpaidWageFaq, 0],
    [reportingRules, 0],
    [recordProcedure, 2],
    [dispatchedWork, 2],
    [suspensionPage, 0],
    [dismissGuide, 0],
    [pensionGuide, 29],
    [workerGuide, 8],
    [laborGuide, 120],
    [careBenefitPage, 38],
    [seniorPage, 11],
    [benefitPeriodPage, 1],
    [nhiPage, 1],
    [injuryDeniedGuide, 0],
    [injuryInsuranceGuide, 1],
    [injuryWaitGuide, 0],
    [injuryPayGuide, 1],
    [injuryClaimPage, 5],
    [reportGuide, 5],
    [workplaceGuide, 1],
  ]).get(url)
  if (spaces === undefined) return
  const text = bytes.toString('latin1')
  const header =
    '<!--\r\n<?xml version="1.0" encoding="UTF-8"?>\r\n<?ra-page viewport="auto" image-convert="no" g="SP" ?>\r\n-->'
  const mobile = '<!--\r\n<?ra g="!MB" line="*"?>\r\n-->'
  const br = '<!--\r\n<?ra break?>\r\n-->'
  if (
    !text.startsWith(
      care ||
        period ||
        url === jobFaq ||
        url === laborGuide ||
        url === workplaceGuide ||
        url === dispatchedWork
        ? '\r\n\r\n' + header
        : header,
    ) ||
    text.split(header).length !== 2 ||
    text.split(mobile).length !== (shortTemplate ? 5 : 6) ||
    text.split(br).length !== (shortTemplate ? 5 : 6) ||
    ((spaces > 0 ||
      url === hiringChangePage ||
      url === minimumGuide ||
      url === reportingRules ||
      url === unpaidWageFaq ||
      url === injuryDeniedGuide ||
      url === injuryWaitGuide) &&
      text.split('&nbsp;').length !== spaces + 1)
  )
    return
  const gap = '<!--\r\n\r\n-->'
  const raw = Buffer.from(
    (spaces ? text.replaceAll('&nbsp;', '&#160;') : text)
      .replace(header, gap)
      .replaceAll(mobile, gap)
      .replaceAll(br, '<!---->'),
    'latin1',
  )
  return { bytes: raw.length, sha256: createHash('sha256').update(raw).digest('hex') }
}

// Only the decimal cache value in these two archived Hiroshima FAQs is
// variable. Reconstruct the pinned bytes before comparing the entire body.
const hiroshima = 'https://www.city.hiroshima.lg.jp/faq/koseki/1001558/'
const cityTokens = new Map([
  [hiroshima + '1001857.html', '1175747977'],
  [hiroshima + '1001860.html', '1123462654'],
])
export function restoreCityToken(url: string, bytes: Buffer): Fingerprint | undefined {
  const token = cityTokens.get(url)
  if (!token) return
  const html = bytes.toString('latin1')
  const trailer =
    /(<script type="text\/javascript" src="\/_Incapsula_Resource\?SWJIYLWA=719d34d31c8e3a6e6fffd425f7e032f3&ns=1&cb=)\d{1,12}(?=" async><\/script><\/body>\s*<\/html>\s*$)/
  if (!trailer.test(html)) return
  const restored = Buffer.from(
    html.replace(trailer, (_, prefix) => prefix + token),
    'latin1',
  )
  return { bytes: restored.length, sha256: createHash('sha256').update(restored).digest('hex') }
}

export function compareDownload(
  stored: Fingerprint,
  live: Fingerprint,
  stripped?: Fingerprint,
  restored?: Fingerprint,
  restoredFAQ?: Fingerprint,
  restoredCity?: Fingerprint,
  restoredPolice?: Fingerprint,
) {
  const same = (candidate: Fingerprint) =>
    candidate.sha256 === stored.sha256 && candidate.bytes === stored.bytes
  if (same(live)) return 'identical'
  if (stripped && same(stripped)) return 'trailing-script'
  if (restored && same(restored)) return 'wage-template'
  if (restoredFAQ && same(restoredFAQ)) return 'break-template'
  if (restoredCity && same(restoredCity)) return 'city-token'
  if (restoredPolice && same(restoredPolice)) return 'police-links'
  return 'changed'
}

export const exitFaq = 'https://www.city.hiroshima.lg.jp/faq/life/1001690/1002962.html'

export const contactPages: ReadonlySet<string> = new Set([
  exitFaq,
  'https://www.city.hiroshima.lg.jp/faq/zei/1002291/1028115/1028118/1006250.html',
  'https://www.city.hiroshima.lg.jp/faq/life/1001690/1002967.html',
  'https://www.city.hiroshima.lg.jp/faq/zei/1002291/1028123/1036101/1006237.html',
  'https://www.city.hiroshima.lg.jp/faq/zei/1002291/1028120/1028121/1003139.html',
])
// These five archived pages contain a separate per-delivery decimal cache
// value. Only the last, exact script URL was observed to vary. Two pages also
// switched between ns=1 and ns=2. Restore the archived values before the
// secondary comparison, leaving the wire fingerprint and byte count intact.
const cacheByPage = new Map([
  [exitFaq, '1&cb=1084753417'],
  ['https://www.city.hiroshima.lg.jp/faq/zei/1002291/1028115/1028118/1006250.html', '1&cb=773832327'],
  ['https://www.city.hiroshima.lg.jp/faq/life/1001690/1002967.html', '2&cb=1304103832'],
  ['https://www.city.hiroshima.lg.jp/faq/zei/1002291/1028123/1036101/1006237.html', '1&cb=912468849'],
  ['https://www.city.hiroshima.lg.jp/faq/zei/1002291/1028120/1028121/1003139.html', '1&cb=1677036289'],
])
const variableNamespace = new Set([
  'https://www.city.hiroshima.lg.jp/faq/life/1001690/1002967.html',
  'https://www.city.hiroshima.lg.jp/faq/zei/1002291/1028120/1028121/1003139.html',
])
export function restoreContactCache(url: string, bytes: Buffer) {
  const saved = cacheByPage.get(url)
  if (!saved) return bytes
  const html = bytes.toString('latin1')
  const tail =
    /(<script type="text\/javascript" src="\/_Incapsula_Resource\?SWJIYLWA=719d34d31c8e3a6e6fffd425f7e032f3&ns=)([12])&cb=\d{1,12}(?=" async><\/script><\/body>\s*<\/html>\s*$)/
  const token = tail.exec(html)
  if (!token || (token[2] !== saved[0] && !variableNamespace.has(url))) return bytes
  if (html.split('/_Incapsula_Resource?').length !== 2) return bytes
  return Buffer.from(
    html.replace(tail, (_, prefix) => prefix + saved),
    'latin1',
  )
}
// On this one guide we also have a response without the footer. Restore
// the previously reviewed literal only if there is no such resource at all.
// Checked together with the stored length and contact digest, not on its own.
export function guideContactBytes(url: string, bytes: Buffer) {
  if (url !== payrollContact) return restoreContactCache(url, bytes)
  const text = bytes.toString('latin1')
  const closing = /<\/body>\s*<\/html>\s*$/
  if (text.includes('/_Incapsula_Resource?') || !closing.test(text)) return restoreContactCache(url, bytes)
  const old =
    '<script type="text/javascript" src="/_Incapsula_Resource?SWJIYLWA=719d34d31c8e3a6e6fffd425f7e032f3&ns=1&cb=773832327" async></script>'
  return Buffer.from(
    text.replace(closing, (tail) => old + tail),
    'latin1',
  )
}
// Compare the public explanation, including the exact surrounding markup.
// The two contact-link attributes are opaque, variable delivery data.
// No link is followed and no address is read. Always retain the raw digest.
export function contactDigest(url: string, bytes: Buffer) {
  if (!contactPages.has(url)) return
  const html = bytes.toString('latin1')
  const contact =
    /<a href="\/cdn-cgi\/l\/email-protection#[0-9a-f]{62}" class="mail"><span class="__cf_email__" data-cfemail="[0-9a-f]{62}">\[email&#160;protected\]<\/span><\/a>/g
  const hits = [...html.matchAll(contact)]
  if (
    hits.length !== 1 ||
    html.split('data-cfemail=').length !== 2 ||
    html.split('/cdn-cgi/l/email-protection#').length !== 2
  )
    return
  const stable = html.replace(contact, (tag) => tag.replace(/[0-9a-f]{62}/g, '#'.repeat(62)))
  return createHash('sha256').update(stable, 'latin1').digest('hex')
}

// These pages serve the same 484 font declarations in a different order on
// each request. Keep every byte of each declaration, including its URL and
// range. Refuse other stylesheets, duplicates and markup inside the block.
export const workFontPages = new Set([
  'https://www.no-harassment.mhlw.go.jp/inquiry-counter/',
  'https://www.no-harassment.mhlw.go.jp/worry/',
  'https://www.no-harassment.mhlw.go.jp/foreign_workers/foreign_workers_jp/1power/',
  'https://www.no-harassment.mhlw.go.jp/foundation/harassment_list/customer-hara/',
  'https://www.no-harassment.mhlw.go.jp/foundation/harassment_list/power-hara/',
])
function workFontDigest(bytes: Buffer) {
  const raw = bytes.toString('latin1')
  const tag = '<style type="text/css">'
  const start = raw.indexOf(tag + '@font-face')
  if (start < 0 || start !== raw.lastIndexOf(tag + '@font-face')) return
  const offset = start + tag.length
  const end = raw.indexOf('</style>', offset)
  if (end < offset) return
  const block = raw.slice(offset, end)
  const faces = block.match(
    /@font-face \{font-family:'Zen Kaku Gothic New';font-style:normal;font-weight:(?:400|500|700|900);src:url\(\/cf-fonts\/s\/zen-kaku-gothic-new\/5\.2\.7\/(?:\d{1,3}|cyrillic|latin|latin-ext)\/(?:400|500|700|900)\/normal\.woff2\);unicode-range:[U+0-9a-fA-F,?-]+;font-display:swap;\}/g,
  )
  if (faces?.length !== 484 || new Set(faces).size !== 484 || faces.join('') !== block) return
  return createHash('sha256')
    .update(raw.slice(0, offset) + faces.sort().join('') + raw.slice(end), 'latin1')
    .digest('hex')
}

// 協会けんぽの配信ごとに変わる2値だけを同じ長さの印で置換する。
// 配信スクリプトの他の箇所、改行、本文を含む全バイトを比較する。実行や外部アクセスはしない。
export function deliveryDigest(url: string, bytes: Buffer) {
  if (workFontPages.has(url)) return workFontDigest(bytes)
  if (url === exitFaq) return contactDigest(url, bytes)
  if (new URL(url).origin !== 'https://www.kyoukaikenpo.or.jp') return
  const s = bytes.toString('latin1')
  const pattern = /window\.__CF\$cv\$params=\{r:'([0-9a-f]{16})',t:'[a-zA-Z0-9+/=]{16}'\}/g
  const hits = [...s.matchAll(pattern)]
  if (hits.length !== 1) return
  const i = hits[0].index!
  const start = s.lastIndexOf('<script>', i)
  if (start < 0 || i - start > 300 || !s.startsWith('<script>(function(){function c(){', start)) return
  if (!/^[^<>]*<\/script><\/body>\s*<\/html>\s*$/i.test(s.slice(i))) return
  const ray = 'main.js?ray=' + hits[0][1] + "'"
  if (s.split(ray).length !== 2 || s.indexOf(ray) < i || s.indexOf(ray) > i + 500) return
  const normalized = s
    .replace(pattern, "window.__CF$cv$params={r:'################',t:'################'}")
    .replace(ray, "main.js?ray=################'")
  return createHash('sha256').update(normalized, 'latin1').digest('hex')
}
export function deliveryOnly(
  a: Fingerprint & { deliverySha256?: string },
  b: Fingerprint & { deliverySha256?: string },
) {
  return a.bytes === b.bytes && a.deliverySha256 !== undefined && a.deliverySha256 === b.deliverySha256
}

export const fiscalRatePage = 'https://www.mof.go.jp/faq/filp/05ac.htm'
// The fiscal loan FAQ also arrives with a delivery script immediately
// before the closing body. Retain the raw digest alongside this comparison.
export function fiscalText(bytes: Buffer) {
  const trailer =
    /<script type="text\/javascript" src="\/_Incapsula_Resource\?SWJIYLWA=719d34d31c8e3a6e6fffd425f7e032f3&ns=\d{1,12}&cb=\d{1,12}" async><\/script>(?=<\/body>\s*<\/html>\s*$)/
  const s = bytes.toString('latin1')
  return createHash('sha256').update(s.replace(trailer, ''), 'latin1').digest('hex')
}

// The prefecture's ASP.NET form changes two opaque values on every GET.
// Only the unmodified form layout and exact lengths observed here qualify.
export const bellPage = 'https://www.pref.tottori.lg.jp/item/259702.htm'
export function bellPageDigest(url: string, data: Buffer) {
  if (url !== bellPage) return
  let html = data.toString('latin1')
  for (const [name, length] of [
    ['__VIEWSTATE', 348],
    ['__EVENTVALIDATION', 240],
  ] as const) {
    const field = `name="${name}"`
    if (html.split(field).length !== 2) return
    const prefix = `<input type="hidden" ${field} id="${name}" value="`
    const pos = html.indexOf(prefix)
    if (pos < 0) return
    const at = pos + prefix.length
    const blob = html.slice(at, at + length)
    if (!/^[0-9a-zA-Z+/]+={0,2}$/.test(blob) || !html.startsWith('" />', at + length)) return
    html = html.slice(0, at) + '*'.repeat(length) + html.slice(at + length)
  }
  return createHash('sha256').update(html, 'latin1').digest('hex')
}

// Reviewed public pages vary outside their published answers. Preserve
// the hash of the wire response on every fetch. This second digest is for
// diagnostics on the exact URL, layout, and delivery fields observed here.
export const accidentFaq = 'https://www.jsdc.or.jp/library/research/tabid/126/Default.aspx'
export const supportPage = 'https://www.city.shizuoka.lg.jp/s2873/s009123.html'
export function publishedPage(url: string, bytes: Buffer) {
  if (guideFooters.has(url)) {
    // Historical responses can contain the changing footer.
    // Compare a second digest, preserving the full response digest too.
    const html = bytes.toString('latin1')
    if (!/<\/body>\s*<\/html>\s*$/.test(html)) return
    const count = html.split('/_Incapsula_Resource?').length - 1
    if (!count) return createHash('sha256').update(bytes).digest('hex')
    if (count !== 1) return
    return withoutTrailingScript(bytes, url)?.sha256
  }
  if (url !== accidentFaq && url !== supportPage) return
  const source = bytes.toString('latin1')
  let body: string
  if (url === accidentFaq) {
    const key = 'name="__VIEWSTATE"'
    const field = '<input type="hidden" ' + key + ' id="__VIEWSTATE" value="'
    const i = source.indexOf(field)
    if (i < 0 || source.split(key).length !== 2) return
    const start = i + field.length
    const end = source.indexOf('" />', start)
    if (end < 0 || ![127392, 128452].includes(end - start)) return
    if (!/^[a-zA-Z0-9+/]+={0,2}$/.test(source.slice(start, end))) return
    body = source.slice(0, start) + '*' + source.slice(end)
  } else {
    const tag =
      /<script type="text\/javascript" src="\/_Incapsula_Resource\?SWJIYLWA=719d34d31c8e3a6e6fffd425f7e032f3&ns=[12]&cb=\d{1,12}" async><\/script>(?=<\/body>\s*<\/html>\s*$)/
    if (source.split('/_Incapsula_Resource?').length > 2 || !/<\/body>\s*<\/html>\s*$/.test(source)) return
    body = source.replace(tag, '')
    if (body.includes('/_Incapsula_Resource?')) return
  }
  return createHash('sha256').update(body, 'latin1').digest('hex')
}

function confirmedVersions(url: string, first: string, second: string, ...additional: string[]) {
  const versions = new Set([first, second, ...additional])
  return (a: Fingerprint & { url: string }, b: Fingerprint & { url: string }) =>
    a.sha256 !== b.sha256 && [a, b].every((x) => x.url === url && versions.has(x.bytes + '/' + x.sha256))
}

// Two complete pages compared on 2026-12-28 JST. The only difference
// was one hidden __VIEWSTATE value. Never accept a third value implicitly.
export const accidentApplication = 'https://www.jsdc.or.jp/certificate/tabid/113/Default.aspx'
export const reviewedApplication = confirmedVersions(
  accidentApplication,
  '122591/fcf852fd58448c166e33c6780669dd0b47737793a3bfebe5e076c19c78e317c9',
  '123651/b3a2c1c68d07d8e446f76859da7787aa620db1c4b595fc999fe253caa5cc827d',
)

// Only the three suggested FAQ links changed. Check both complete files.
export const pensionCollection =
  'https://www.city.nishitokyo.lg.jp/kurasi/zeikin/kozinsiminzei/nenkintokucyo.html'
export const reviewedPension = confirmedVersions(
  pensionCollection,
  '38006/30fd5a78f6f4362b28526f663e7b548c0d3dd66fda08d2402b832fe23c1fc48b',
  '38080/13af2254c822d19d55f6f96b376eb37fe75e17a3ef8ec70203a08ec952d77798',
)

// The final delivery tag used ns=5, cb=887050092. Keep the ordinary ns=1..4
// check unchanged on all 32 pages, including this one.
export const commutingGuide = 'https://www.city.hiroshima.lg.jp/faq/zei/1002291/1028112/1028113/1006241.html'
export const reviewedCommuting = confirmedVersions(
  commutingGuide,
  '46573/fc8af71a6bc392a0f248efa0f2d9bf761a83abc54d18b348beaf576e6621ec18',
  '46573/cc1173c931c3fc8c4d2dd7de79fecaa7f3b67332edb8b69ddc7389dd140deada',
)

// The Nakano NHI page served three exact responses. Both longer versions
// add only a four-link suggestion after line 285. Last checked 2026-12-28 JST.
// Do not skip any markup when an unseen version appears.
export const nakanoEnrollment = 'https://www.city.tokyo-nakano.lg.jp/kurashi/hoken/tetsuduki/kanyu.html'
export const reviewedEnrollment = confirmedVersions(
  nakanoEnrollment,
  '30836/fc2205416cbdf4497ef7d46222dd589db56cf47c8e558b9ce389827d1a64d9b9',
  '31691/071388d0fdf5cae21a5d1db57be220867644e5282feb452616f9861c0db861a3',
  '31814/178a1ee930cc2f3d0e9f75f4a5504fdff6ee3c131a01329929cb0e549ad5143e',
)

// Full and compact HTML served for this exact announcement. Reviewed on
// 2026-12-27. The DOM text and links match, one terminal delivery script
// may be absent. Accept a known complete representation, or one of the
// same byte sequences after removing only the allowlisted terminal delivery tag.
export const gunmaPermit = 'https://www.police.pref.gunma.jp/692944.html'
const permitVersions = new Set([
  '26449/75d611850e1b6ddc556c0094b8f91d703dded5fee2fb5a1681472e37a577f07b',
  '22499/50476f30751bc643f29f4f2e22aca36254bebebdde6842f0b73108e2edcaf780',
])
export function reviewedPermit(
  a: Fingerprint & { url: string },
  b: Fingerprint & { url: string },
  untagged?: Fingerprint,
) {
  const pinned = (x: Fingerprint) => permitVersions.has(x.bytes + '/' + x.sha256)
  if (a.url !== gunmaPermit || b.url !== gunmaPermit || !pinned(a) || a.sha256 === b.sha256) return false
  return pinned(b) || (!!untagged && untagged.bytes < b.bytes && pinned(untagged))
}
