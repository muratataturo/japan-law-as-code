import { createHash } from 'node:crypto'
import { checkPublications } from './check-publications.ts'
import { restorePoliceLinks } from './police-links.ts'
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import {
  reviewedPermit,
  reviewedApplication,
  reviewedCommuting,
  gunmaPermit,
  guideFooters,
  insurerDelivery,
  guideContactBytes,
  gunmaUntagged,
  supportPage,
  publishedPage,
  deliveryDigest,
  workFontPages,
  bellPage,
  bellPageDigest,
  fiscalText,
  fiscalRatePage,
  contactPages,
  contactDigest,
  compareDownload,
  restoreBreakTemplate,
  restoreWageTemplate,
  withoutTrailingScript,
} from './download-diff.ts'
import {
  taxGuidePages,
  taxGuideDigest,
  localTaxFaq,
  localTaxDigest,
  beforeMaintenance,
  restoreMovingAsset,
} from './city-guides.ts'
import locations from '../data/guide-locations.json' with { type: 'json' }
import links from '../data/guide-links.json' with { type: 'json' }

const footerPage = (url: string) => guideFooters.has(url) || url === supportPage
const sickFaq = 'https://www.kyoukaikenpo.or.jp/electronic_application/faq/'
const target = 'data/guide-links.lock.json'
let differences = 0
const online = process.argv.includes('--online')
const update = process.argv.includes('--update')
const extend = process.argv.includes('--extend')
assert.ok(
  [online, update, extend].filter(Boolean).length <= 1,
  '更新・追加・照合はそれぞれ単独で実行してください',
)
const stamp = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date())
type Link = {
  title: string
  url: string
  sha256: string
  bodySha256?: string
  bytes: number
  checked: string
}
const saved: Record<string, Link> = JSON.parse(readFileSync(target, 'utf8'))
function isPublisher(u: URL) {
  return (
    u.protocol === 'https:' &&
    !u.port &&
    (u.hostname.endsWith('.go.jp') ||
      u.hostname === 'www.pref.yamaguchi.lg.jp' ||
      u.hostname === 'www.police.pref.gunma.jp' ||
      u.hostname === 'www.city.kami.lg.jp' ||
      u.hostname === 'www.city.kisarazu.lg.jp' ||
      u.hostname === 'www.pref.osaka.lg.jp' ||
      u.hostname === 'www.pref.miyagi.jp' ||
      u.hostname === 'www.city.bunkyo.lg.jp' ||
      u.hostname === 'www.police.pref.nara.jp' ||
      (u.hostname === 'www.pref.nagano.lg.jp' && u.pathname.startsWith('/police/')) ||
      u.hostname === 'www.police.pref.fukuoka.jp' ||
      u.hostname === 'www.city.kasumigaura.lg.jp' ||
      u.hostname === 'www4.city.kanazawa.lg.jp' ||
      u.hostname === 'www.city.himeji.lg.jp' ||
      u.hostname === 'www.city.ikoma.lg.jp' ||
      u.hostname === 'www.city.utsunomiya.lg.jp' ||
      u.hostname === 'www.city.kagoshima.lg.jp' ||
      u.hostname === 'www.pref.ishikawa.lg.jp' ||
      u.hostname === 'www.city.sakaide.lg.jp' ||
      u.hostname === 'www.shouhiseikatu.metro.tokyo.lg.jp' ||
      u.hostname === 'www.city.setagaya.lg.jp' ||
      u.hostname === 'www.jsdc.or.jp' ||
      u.hostname === 'www.police.pref.osaka.lg.jp' ||
      u.hostname === 'www.police.pref.wakayama.lg.jp' ||
      u.hostname === 'www.city.nagoya.jp' ||
      u.hostname === 'www.kyoukaikenpo.or.jp' ||
      u.hostname === 'www.city.tamano.lg.jp' ||
      u.hostname === 'www.city.iwaki.lg.jp' ||
      u.hostname === 'www.e-tax.nta.go.jp' ||
      u.hostname === 'www.nta.go.jp' ||
      u.hostname === 'www.nenkin.go.jp' ||
      u.hostname === 'www.city.kyoto.lg.jp' ||
      u.hostname === 'www.town.tsubata.lg.jp' ||
      u.hostname === 'www.city.shizuoka.lg.jp' ||
      u.hostname === 'www.city.yachimata.lg.jp' ||
      u.hostname === 'www.city.kawaguchi.lg.jp' ||
      u.hostname === 'www.city.nagaokakyo.lg.jp' ||
      u.hostname === 'www.city.hitachinaka.lg.jp' ||
      u.hostname === 'www.city.toshima.lg.jp' ||
      u.hostname === 'www.city.akashi.lg.jp' ||
      u.hostname === 'www.city.takaishi.lg.jp' ||
      u.hostname === 'www.city.shinjuku.lg.jp' ||
      u.hostname === 'www.city.asaka.lg.jp' ||
      u.hostname === 'web.pref.hyogo.lg.jp' ||
      u.hostname === 'www.city.hiroshima.lg.jp' ||
      u.hostname === 'www.city.koshigaya.saitama.jp' ||
      u.hostname === 'www.police.pref.miyagi.jp' ||
      u.hostname === 'www.city.saitama.lg.jp' ||
      u.hostname === 'www.kaigo-ryouritsu.metro.tokyo.lg.jp' ||
      u.hostname === 'www.pref.tottori.lg.jp' ||
      u.hostname === 'www.police.pref.saitama.lg.jp' ||
      u.hostname === 'www.kokusen.go.jp' ||
      u.hostname === 'www.city.osaka.lg.jp' ||
      u.hostname === 'www.police.pref.kanagawa.jp' ||
      u.href === 'https://www.driveplaza.com/safetydrive/base/2seconds_distance.html' ||
      u.hostname === 'www.city.minokamo.lg.jp' ||
      u.hostname === 'www.city.itabashi.tokyo.jp' ||
      u.hostname === 'www.city.ogaki.lg.jp' ||
      u.hostname === 'faq.city.kobe.lg.jp' ||
      u.hostname === 'www.cht.kokusen.go.jp' ||
      u.hostname === 'www.j-credit.or.jp' ||
      u.hostname === 'www.city.koto.lg.jp' ||
      u.hostname === 'www.city.nara.lg.jp' ||
      u.hostname === 'www.city.taito.lg.jp' ||
      (u.hostname === 'www1.g-reiki.net' && u.pathname === '/taito/reiki_honbun/g107RG00000561.html') ||
      u.hostname === 'www.city.yokohama.lg.jp' ||
      u.hostname === 'www.pref.kanagawa.jp' ||
      u.hostname === 'www.pref.saitama.lg.jp' ||
      u.hostname === 'www.police.pref.chiba.jp' ||
      u.hostname === 'www.keishicho.metro.tokyo.lg.jp')
  )
}
const urls = new Set<string>()
// Location-only sources are intentionally kept out of the hash comparison.
for (const [key, source] of Object.entries(locations)) {
  const u = new URL(source.url)
  assert.ok(!Object.hasOwn(links, key) && source.verification === 'location')
  assert.ok(isPublisher(u) && !u.username && !u.password && !u.search)
  assert.ok(['www.jpo.go.jp', 'laws.e-gov.go.jp'].includes(u.hostname))
  assert.ok(source.title.trim() && source.locator.trim() && !urls.has(u.href))
  assert.deepEqual(Object.keys(source).sort(), ['checked', 'locator', 'title', 'url', 'verification'])
  assert.match(source.checked, /^\d{4}-\d\d-\d\d$/)
  urls.add(u.href)
}
for (const [k, l] of Object.entries(links)) {
  const u = new URL(l.url)
  const lawText =
    u.href === 'https://www.mhlw.go.jp/web/t_doc?dataId=00tb5424&dataType=1&pageNo=1' ||
    u.href === 'https://www.mhlw.go.jp/web/t_doc?dataId=08ab4095&dataType=0&pageNo=1' ||
    u.href === 'https://www.mhlw.go.jp/web/t_doc?dataId=00tc5754&dataType=1&pageNo=1'
  assert.ok(isPublisher(u) && !u.username && !u.password && (!u.search || lawText))
  assert.ok(l.title.trim() && !urls.has(u.href), k)
  urls.add(u.href)
  if (!update && (!extend || Object.hasOwn(saved, k))) {
    const row = saved[k]
    assert.equal(l.url, row.url)
    assert.equal(l.title, row.title)
    assert.match(row.sha256, /^[0-9a-f]{64}$/)
    if (
      l.url === sickFaq ||
      insurerDelivery.has(l.url) ||
      footerPage(l.url) ||
      l.url === bellPage ||
      l.url === localTaxFaq ||
      workFontPages.has(l.url) ||
      l.url === fiscalRatePage ||
      taxGuidePages.has(l.url) ||
      contactPages.has(l.url)
    )
      assert.match(row.bodySha256 ?? '', /^[0-9a-f]{64}$/)
    else assert.equal(row.bodySha256, undefined)
    assert.ok(row.bytes > 1000)
    assert.match(row.checked, /^\d{4}-\d\d-\d\d$/)
  }
}
async function download(key: string, url: string, retry = true): Promise<Buffer> {
  try {
    const req = await fetch(new URL(url), {
      signal: AbortSignal.timeout(30000),
      headers: { 'accept-language': 'ja' },
    })
    assert.ok(req.ok, 'HTTP ' + req.status)
    assert.ok(isPublisher(new URL(req.url)))
    const bytes = Buffer.from(await req.arrayBuffer())
    assert.ok(bytes.length > 1000 && /html|pdf/i.test(req.headers.get('content-type') || ''))
    return bytes
  } catch (cause) {
    if (
      retry &&
      cause instanceof Error &&
      (cause.name === 'TimeoutError' || cause.message === 'fetch failed')
    ) {
      console.warn(key + ' の取得に失敗したため、もう一度接続します。')
      return download(key, url, false)
    }
    const reason = cause instanceof Error ? cause.message : String(cause)
    throw new Error(key + ' の配信元を確認できません。 ' + url + '　' + reason, { cause })
  }
}

if (extend) for (const k of Object.keys(saved)) assert.ok(Object.hasOwn(links, k), k + ' は削除されています')
if (online || update || extend) {
  const result: Record<string, Link> = extend ? { ...saved } : {}
  const all = Object.entries(links)
  const rows = all.filter(([k]) => !extend || !Object.hasOwn(saved, k))
  await checkPublications(
    rows,
    async ([k, l]) => {
      const data = await download(k, l.url)
      const comparison = guideContactBytes(l.url, data)
      const contact = contactDigest(l.url, comparison)
      const font = workFontPages.has(l.url)
      const delivery =
        l.url === sickFaq || insurerDelivery.has(l.url) || font ? deliveryDigest(l.url, data) : undefined
      if (font) assert.ok(delivery, '厚労省のフォント定義を確認してください。')
      const footer = footerPage(l.url) ? publishedPage(l.url, data) : undefined
      if (footerPage(l.url)) assert.ok(footer, k + ' の末尾タグを確認してください。')
      const kobe = localTaxDigest(l.url, data)
      if (l.url === localTaxFaq) assert.ok(kobe, '神戸市の案内のフォーム形式を確認してください。')
      if (l.url === sickFaq || insurerDelivery.has(l.url))
        assert.ok(delivery, '協会けんぽの配信タグの形式を確認してください。')
      const bell = bellPageDigest(l.url, data)
      if (l.url === bellPage) assert.ok(bell, '鳥取県のフォームの形式を確認してください。')
      const city = taxGuideDigest(l.url, data)
      if (contactPages.has(l.url)) assert.ok(contact, '広島市FAQの連絡先の形式を確認してください。')
      result[k] = {
        ...(delivery ? { bodySha256: delivery } : {}),
        ...(footer ? { bodySha256: footer } : {}),
        ...(kobe ? { bodySha256: kobe } : {}),
        ...(bell ? { bodySha256: bell } : {}),
        ...(contact ? { bodySha256: contact } : {}),
        ...(city ? { bodySha256: city } : {}),
        ...l,
        sha256: createHash('sha256').update(data).digest('hex'),
        ...(l.url === fiscalRatePage ? { bodySha256: fiscalText(data) } : {}),
        bytes: data.length,
        checked: stamp,
      }
      const previous = saved[k]
      const raw = previous?.sha256 === result[k].sha256 && previous.bytes === data.length
      const sameBody =
        (footerPage(l.url) ||
          l.url === fiscalRatePage ||
          taxGuidePages.has(l.url) ||
          ((font || l.url === localTaxFaq || l.url === sickFaq || insurerDelivery.has(l.url)) &&
            previous?.bytes === data.length) ||
          (l.url === bellPage && previous?.bytes === data.length) ||
          (contactPages.has(l.url) && previous?.bytes === comparison.length)) &&
        !!previous?.bodySha256 &&
        previous.bodySha256 === result[k].bodySha256
      if (sameBody && !raw)
        console.log(
          l.title +
            (footer
              ? '　末尾の指定配信タグ以外は全バイトが一致しました。'
              : font
                ? '　フォント定義484個の順序を揃えると全バイトが一致しました。'
                : l.url === localTaxFaq
                  ? '　定型の配信値3個を除く全バイトが一致しました。'
                  : l.url === sickFaq || insurerDelivery.has(l.url)
                    ? '　配信ID・時刻以外は全バイトが一致しました。'
                    : l.url === bellPage
                      ? '　非表示フォームの指定した2つの値以外は全バイトが一致しました。'
                      : contactPages.has(l.url)
                        ? '　連絡先の2属性と配信タグの既知の値を除く全バイトが一致。リンク先自体は未照合です。'
                        : '　配信時の末尾タグだけが異なり、除外後の全バイトが一致しました。'),
        )
      const variant =
        previous &&
        !raw &&
        !sameBody &&
        compareDownload(
          previous,
          result[k],
          k === 'personalBonds' || gunmaUntagged.has(l.url) ? withoutTrailingScript(data, l.url) : undefined,
          restoreWageTemplate(l.url, data),
          restoreBreakTemplate(l.url, data),
          undefined,
          restorePoliceLinks(l.url, data),
        )
      const asset = restoreMovingAsset(l.url, data)
      const restoredAsset =
        !!asset && !!previous && asset.sha256 === previous.sha256 && asset.bytes === previous.bytes && !raw
      const maintenance = beforeMaintenance(l.url, data)
      const onlyNotice =
        !!maintenance &&
        !!previous &&
        !raw &&
        maintenance.sha256 === previous.sha256 &&
        maintenance.bytes === previous.bytes
      const alternate =
        !!previous &&
        l.url === gunmaPermit &&
        reviewedPermit(previous, result[k], withoutTrailingScript(data, l.url))
      const knownCache = !!previous && reviewedCommuting(previous, result[k])
      const knownForm = !!previous && reviewedApplication(previous, result[k])
      const restored =
        knownCache ||
        knownForm ||
        alternate ||
        onlyNotice ||
        restoredAsset ||
        variant === 'police-links' ||
        variant === 'trailing-script' ||
        variant === 'wage-template' ||
        variant === 'break-template'
      if (knownCache)
        console.log(
          l.title + '　配信タグ末尾の指定パラメーター2個だけが異なる確認済みの別版です。',
          result[k].bytes,
          result[k].sha256,
        )
      else if (knownForm)
        console.log(
          l.title + '　非表示フォーム値だけが異なる確認済みの別版です。',
          result[k].bytes,
          result[k].sha256,
        )
      else if (alternate)
        console.log(l.title + '　本文・リンクを確認済みの別のHTMLです。配信の書式等に差分があります。')
      else if (onlyNotice)
        console.log(l.title + '　転出入届の緊急メンテナンス告知1件を除く全バイトが一致しました。')
      else if (restoredAsset)
        console.log(l.title + '　スクリプト1件の配信パラメータを戻すと全バイトが一致しました。')
      else if (variant === 'police-links')
        console.log(l.title + '　警視庁の関連リンク3件を戻すと全バイトが一致しました。')
      else if (restored)
        console.log(l.title + '　配信時の書式差を復元すると保存した全バイトと一致します。', variant)
      const same =
        (raw && previous?.bodySha256 === result[k].bodySha256) ||
        (!raw && (sameBody || restored) && !process.argv.includes('--strict'))
      if (same && previous.url === l.url && previous.title === l.title) result[k] = previous
      if (!update && !extend && !same) {
        differences++
        console.error(
          l.title + '　配信内容の差分を確認してください。',
          l.url,
          result[k].bytes,
          result[k].sha256,
        )
        process.exitCode = 1
      }
    },
    ([, link]) => link.title,
  )
  if (update || extend)
    writeFileSync(
      target,
      JSON.stringify(Object.fromEntries(all.map(([k]) => [k, result[k]])), null, 2) + '\n',
    )
} else assert.deepEqual(Object.keys(saved), Object.keys(links))
console.log(
  Object.keys(links).length +
    '件の手続案内の資料' +
    (update || extend
      ? 'のファイル指紋を記録しました。'
      : online
        ? differences
          ? 'のうち、' + differences + '件は配信元との差分の確認が必要です。'
          : 'を配信元と照合しました。'
        : 'とファイル指紋の対応を確認しました。'),
)
console.log(
  '掲載箇所の記録 ' +
    Object.keys(locations).length +
    '件はURL・位置・記録日を検査し、配信ファイルの照合件数には含めません。',
)
